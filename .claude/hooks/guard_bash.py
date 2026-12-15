"""PreToolUse (Bash|PowerShell): block known-bad commands, ask before risky ones.

Block: exit 2 with a reason. Ask: print a permissionDecision "ask" JSON, which
shows the user a confirmation prompt with the reason.
Standard library only: runs under whatever Python settings.json names.
Fails closed: a crash asks the user (blocks, in auto mode) instead of letting
the command through.

Git is checked against a whitelist of read-only forms, so anything new or
unusual asks. It sees through `&&` chains, newlines, backticks, `if`/`while`,
PowerShell (`& "...\\git.exe"`), git's global options (`-C "a b"`,
`--git-dir x`), wrappers (`cmd /c`, `env -i`, `timeout 10`), `bash -c "..."`,
`$(...)` inside quotes, text piped into a shell, variables run as commands
and encoded scripts (`-EncodedCommand`, `base64 -d | sh`), which
settings.json permission rules (`Bash(git commit *)`) do not. When in doubt
(a wrapper, unbalanced quotes) any `git` word counts. A heredoc body written
to a file or a commit message (`cat > notes.md <<'EOF'`) is data, but only
in a few plain shapes with nothing else in the command that could run it;
otherwise it is checked like any other line (heredocs()). INSTALL_SCRIPTS
and, with NODE_INSTALLS_ASK, npm-family installs are found the same way
(segments()).

In a mode that runs commands without showing prompts (auto,
bypassPermissions), an "ask" may never reach the user, so there every ASK
match and git write is blocked instead, unless its ASK entry ends with
"auto-ask". Claude then asks in the conversation and writes the command out
for the user to run with `!`.

What Claude may do with git is each person's choice, so it is read from their
own ~/.claude/collab-profile.json (written by /collab:start), not from this
file, which every collaborator shares:
- "read-only" (default): every git command that changes the repo asks.
- "commit": add, commit, stash, fetch, switch and creating branches run;
  push, history rewrites, discarding changes and deletes still ask.

A side project says so in its own .claude/collab.json (`{"strictness":
"side"}`), which overrides the above for that project: nearly everything in git
runs (add, commit, merge, rebase, reset without --hard, branches, tags,
pull), and only deleting or discarding work asks (`reset --hard`, `clean`,
`restore`, `rm`, `branch -d`, `stash drop`...). Pushes: side_pushes().
Deleting what is on GitHub (`gh repo delete`, `gh release delete`,
`gh api -X DELETE`) is blocked (SIDE_BLOCK). Any other value or a missing or
broken file is the strict rules above.
"""

import base64
import json
import os
import re
import shlex
import subprocess
import sys
from collections.abc import Iterator
from pathlib import Path
from typing import NamedTuple

INSTALL_REASON = "This installs software; the user confirms installs."

# (regex, reason). Commands that must never run in this repo; the reason should
# say what to do instead.
BLOCK: list[tuple[str, str]] = []
# (regex, reason) or (regex, reason, "auto-ask"). Commands the user confirms
# first. Without "auto-ask" they are blocked in auto mode (see the docstring).
# Cover every spelling: bash, cmd and PowerShell names, aliases and full paths.
ASK: list[tuple[str, ...]] = [
    (
        r"(^|[\s;&|(`/\\\"'{])(rm|del|erase|rmdir|rd|ri|unlink)(\.exe)?\s"
        r"|\bRemove-Item\b|\bfind\b[^;&|]*\s-delete\b"
        r"|\bshutil\.rmtree\b|\bos\.(remove|unlink|rmdir)\b|\.unlink\("
        r"|\[(System\.)?IO\.(File|Directory)\]::Delete",
        "This deletes files; the user confirms every deletion.",
    ),
    (
        r"\b(taskkill|Stop-Process|pkill|killall)\b|\.Kill\("
        r"|(^|[\s;&|(`/\\\"'{])(kill|spps)(\.exe)?\s",
        "This stops a running program.",
    ),
    (
        r"\bpip[\w.]*\s+(-\S+\s+)*install\b"
        r"|\buv\s+(add|sync|pip\s+(install|sync)|tool\s+install)\b"
        r"|\b(winget|choco|scoop)\s+install\b",
        INSTALL_REASON,  # npm and the like: NODE_INSTALLS_ASK.
        "auto-ask",
    ),
]
# Set True when the project uses npm, pnpm, yarn or bun: they, npx and
# corepack then ask before they install or download (any spelling:
# `npm --prefix web ci`, `cmd /c "...npm.cmd" i`), like an "auto-ask" ASK
# entry with INSTALL_REASON. Not a regex: their subcommands, aliases and
# options are too many for one.
NODE_INSTALLS_ASK = True
# The project's own scripts that install when run (e.g. {"setup.ps1"}); they
# ask like NODE_INSTALLS_ASK, whether or not it is on. Compared by file name
# where a command starts, so reading one (`cat setup.ps1`) does not ask.
INSTALL_SCRIPTS: set[str] = set()
# Side projects only: the only branches the remote may have (e.g. {"main",
# "develop"}), filled in by /collab:setup. A push of any other branch is
# blocked; feature and release branches stay local. Strict projects ignore it.
PUSH_BRANCHES: set[str] = set()

# Kit-owned from here on.
# Run on every whitelisted push under side (side_push_problem()):
# `push_audit.py <remote> <ref>...`, exit 0 lets the push through.
PUSH_AUDIT = Path(__file__).resolve().parents[1] / "scripts" / "push_audit.py"
AUDIT_TIMEOUT = 90  # Seconds; it only compares, it runs no checks.

SEPARATORS = {";", "&&", "||", "|", "&", "(", ")", "|&", ";;", "`", "{", "}"}
PUNCTUATION = set(";&|()`{}")
# Shell words after which the next word starts a command.
KEYWORDS = {"if", "then", "elif", "else", "while", "until", "do", "time", "!"}
# Shells and interpreters: they run strings, piped text and heredocs as code.
SHELLS = {"bash", "sh", "zsh", "dash", "ksh", "cmd", "powershell", "pwsh",
          "invoke-expression", "iex", "py", "python", "python3", "pythonw",
          "node", "perl", "ruby", "php", "deno"}  # fmt: skip
# Programs that run their arguments as a command. Their options are not
# parsed, so after one any word up to the next separator may start a command,
# and a quoted argument (`bash -c "git push"`) is checked as a command line of
# its own. Elsewhere a quoted string is data (`grep "git push" docs`).
# Compared without ".exe" / ".cmd" / ".ps1".
WRAPPERS = SHELLS | {
    "sudo", "command", "exec", "eval", "env", "nohup", "xargs", "nice",
    "timeout", "watch", "stdbuf", "winpty", "wsl", "uv", "start", "call",
    "runas", "start-process", "saps", "invoke-item", "ii", ".", "source", "ssh",
}  # fmt: skip
# Subcommands that download or change installed packages, aliases and npm's
# typo spellings included. npm exec / x and npx: see downloads().
NODE_INSTALLS = {
    "npm": {"install", "i", "in", "ins", "inst", "insta", "instal", "isnt",
            "isnta", "isntal", "isntall", "add", "ci", "clean-install", "ic",
            "install-clean", "isntall-clean", "it", "cit", "install-test",
            "install-ci-test", "clean-install-test", "sit", "update", "up",
            "upgrade", "udpate", "init", "innit", "create", "dedupe", "ddp",
            "link", "ln", "uninstall", "remove", "rm", "r", "un", "unlink"},
    "pnpm": {"install", "i", "add", "update", "up", "upgrade", "dlx", "create",
             "import", "fetch", "install-test", "it", "link", "ln", "dedupe",
             "remove", "rm", "uninstall", "un", "unlink"},
    "yarn": {"install", "add", "upgrade", "up", "upgrade-interactive", "dlx",
             "create", "remove", "link", "import"},
    "bun": {"install", "i", "add", "a", "update", "upgrade", "create", "c", "x",
            "link", "remove", "rm"},
}  # fmt: skip
# Subcommands that do not install; the first known word decides, so an
# option's value before it (`npm --prefix frontend ci`) is skipped.
NODE_OTHER = {
    "run", "run-script", "rum", "urn", "test", "t", "tst", "start", "stop",
    "restart", "ls", "list", "ll", "la", "view", "info", "show", "v", "config",
    "get", "set", "help", "version", "outdated", "pack", "publish", "cache",
    "prefix", "root", "bin", "explain", "why", "search", "doctor", "fund",
    "pkg", "query", "sbom", "diff", "edit", "explore", "docs", "repo", "bugs",
    "whoami", "login", "logout", "owner", "token", "access", "profile",
    "completion", "dist-tag", "ping", "shrinkwrap", "prune", "rebuild", "exec",
}  # fmt: skip
# Permission modes that show the user a prompt for an "ask".
ATTENDED_MODES = {"default", "plan", "acceptEdits"}
# Global options that take the next token as their value.
GLOBAL_WITH_VALUE = {
    "-c",
    "-C",
    "--git-dir",
    "--work-tree",
    "--namespace",
    "--exec-path",
    "--config-env",
    "--super-prefix",
}
READ_ONLY = {
    "status", "diff", "log", "show", "rev-parse", "ls-files", "ls-tree",
    "ls-remote", "blame", "grep", "describe", "shortlog", "cat-file",
    "merge-base", "rev-list", "name-rev", "for-each-ref", "show-ref",
    "check-ignore", "check-attr", "count-objects", "var", "help", "version",
    "whatchanged", "range-diff", "diff-tree", "diff-files", "diff-index",
}  # fmt: skip
BRANCH_WRITE = {
    "-d", "-D", "-m", "-M", "-c", "-C", "-f", "--delete", "--move", "--copy",
    "--force", "--set-upstream-to", "-u", "--unset-upstream", "--edit-description",
    "--track", "-t", "--no-track",
}  # fmt: skip
LISTING = {"--list", "-l", "--contains", "--no-contains", "--merged",
           "--no-merged", "--points-at", "--show-current"}  # fmt: skip
CONFIG_WRITE = {"--unset", "--unset-all", "--add", "--replace-all", "--edit", "-e",
                "--rename-section", "--remove-section"}  # fmt: skip
TAG_WRITE = {"-d", "--delete", "-a", "--annotate", "-s", "--sign", "-f", "--force",
             "-m", "--message", "-F", "--file", "-u"}  # fmt: skip
# (regex, reason). Blocked under "side" only (kit-owned, not a project setting):
# deleting what is on GitHub.
SIDE_BLOCK: list[tuple[str, str]] = [
    (
        r"\bgh\s+repo\s+delete\b",
        "Deleting the GitHub repository: never. The user does it on GitHub if ever.",
    ),
    (
        r"\bgh\s+api\b[^\n;&|]*(-X|--method)[\s=]*[\"']?DELETE\b",
        "A DELETE through the GitHub API: never. Tell the user what it would delete.",
    ),
    (
        r"\bgh\s+release\s+delete\b",
        "Deleting a GitHub release: never. The user does it on GitHub if ever.",
    ),
]


def git_policy() -> str:
    home = os.environ.get("CLAUDE_CONFIG_DIR") or Path.home() / ".claude"
    try:
        profile = json.loads((Path(home) / "collab-profile.json").read_text("utf-8"))
    except (OSError, ValueError):
        return "read-only"
    return "commit" if profile.get("git_policy") == "commit" else "read-only"


def project_root() -> Path:
    return Path(os.environ.get("CLAUDE_PROJECT_DIR") or Path.cwd())


def strictness() -> str:
    """"side" when the project's .claude/collab.json says exactly so."""
    try:
        path = project_root() / ".claude" / "collab.json"
        config = json.loads(path.read_text("utf-8"))
    except (OSError, ValueError):
        return "strict"
    if isinstance(config, dict) and config.get("strictness") == "side":
        return "side"
    return "strict"


def read_only(sub: str, args: list[str]) -> bool:
    flags = {a.split("=", 1)[0] for a in args if a.startswith("-")}
    positional = [a for a in args if not a.startswith("-")]
    first = args[0] if args else ""
    if sub in READ_ONLY:
        return True
    if sub == "branch":
        return not flags & BRANCH_WRITE and (not positional or bool(flags & LISTING))
    if sub == "tag":
        return not flags & TAG_WRITE and (not positional or bool(flags & LISTING))
    if sub == "config":
        if first in ("get", "list"):
            return True
        if flags & CONFIG_WRITE or first in ("set", "unset", "edit"):
            return False
        # `git config user.name` reads; `git config user.name x` writes.
        return len(positional) <= 1
    if sub == "stash":
        return first in ("list", "show")
    if sub == "remote":
        # `-v` is remote's own option: `git remote -v add x` still adds.
        return not positional or positional[0] in ("show", "get-url")
    if sub in ("worktree", "notes"):
        return first in ("list", "show")
    if sub == "reflog":
        return first not in ("expire", "delete", "drop")
    if sub == "submodule":
        return not args or first == "status"
    return False


def allowed_by_commit_policy(sub: str, args: list[str]) -> bool:
    flags = {a.split("=", 1)[0] for a in args if a.startswith("-")}
    first = args[0] if args else ""
    if sub in ("add", "commit", "fetch"):
        return "--amend" not in flags and not flags & {"-f", "--force"}
    if sub == "stash":
        return first not in ("drop", "clear", "pop")
    if sub == "switch":
        return not flags & {"-f", "--force", "--discard-changes", "-C"}
    if sub == "checkout":
        # `checkout <file>` throws away changes and looks like `checkout <branch>`:
        # only creating a branch is safe to tell apart.
        return flags in ({"-b"},) and len(args) == 2
    if sub == "branch":
        return not flags & BRANCH_WRITE  # Creating a branch.
    return False


def side_flags(args: list[str]) -> set[str]:
    """Options in `args`, bundled short ones split (`-Df` -> `-D`, `-f`)."""
    flags: set[str] = set()
    for arg in args:
        if arg.startswith("--"):
            flags.add(arg.split("=", 1)[0])
        elif arg.startswith("-") and len(arg) > 1:
            flags.update(f"-{c}" for c in arg[1:])
    return flags


def has_flag(
    flags: set[str], forbidden: set[str], exact: frozenset[str] = frozenset()
) -> bool:
    """Whether `flags` hold a forbidden option, long ones also abbreviated:
    git takes any unambiguous prefix, down to one letter (`--d` for
    `--delete`). `exact`: allowed options that are whole names of their own
    although a forbidden one starts with them (`--prune`, `--prune-tags`)."""
    return any(
        f in forbidden
        or f.startswith("--") and len(f) > 2 and f not in exact
        and any(o.startswith(f) for o in forbidden)
        for f in flags
    )  # fmt: skip


def allowed_by_side_policy(sub: str, args: list[str]) -> bool:
    """Side project: everything but deleting or discarding work."""
    flags = side_flags(args)
    first = args[0] if args else ""
    if sub in ("add", "commit"):
        return True
    if sub in ("fetch", "pull"):
        # `+src:dst` forces like --force; --prune-tags deletes local tags;
        # --set-upstream changes where a later push goes.
        forbidden = {"-f", "--force", "-P", "--prune-tags", "--set-upstream"}
        forced = any(a.startswith("+") for a in args)
        return not forced and not has_flag(flags, forbidden, frozenset({"--prune"}))
    if sub == "stash":
        return first not in ("drop", "clear")
    if sub == "switch":
        return not has_flag(flags, {"-f", "--force", "--discard-changes", "-C"})
    if sub == "checkout":
        return flags == {"-b"} and len(args) == 2
    if sub == "branch":
        return not has_flag(flags, BRANCH_WRITE)
    if sub == "tag":
        return not has_flag(flags, {"-d", "--delete", "-f", "--force"})
    if sub in ("merge", "rebase", "cherry-pick", "revert"):
        return not has_flag(flags, {"--abort", "--skip"})  # --skip drops a commit.
    if sub == "reset":
        return not has_flag(flags, {"--hard", "--merge", "--keep"})
    return False


def tokens(command: str) -> tuple[list[str], bool]:
    """Words of `command`, and whether quoting parsed cleanly."""
    # Newlines separate commands like ";". Inside quotes they become part of
    # the quoted token, which is harmless.
    text = command.replace("\r", "").replace("\n", " ; ")
    lexer = shlex.shlex(text, posix=True, punctuation_chars=";&|()`{}")
    lexer.whitespace_split = True
    lexer.escape = ""  # Backslash is a Windows path separator, not an escape.
    lexer.commenters = ""
    try:
        return list(lexer), True
    except ValueError:
        # Unbalanced quotes (an apostrophe in a heredoc or here-string): keep
        # the separators, so a later `git push` is still its own command.
        words = re.findall(r"[;&|()`{}]+|[^\s;&|()`{}]+", text)
        return [w.strip("'\"") for w in words], False


def separator(word: str) -> bool:
    # shlex glues neighbouring punctuation into one word: `&&(`, `;(`.
    return word in SEPARATORS or (bool(word) and set(word) <= PUNCTUATION)


def basename(word: str) -> str:
    return re.split(r"[\\/]", word.strip("\"'"))[-1].lower()


def program(word: str) -> str:
    return re.sub(r"\.(exe|cmd|ps1)$", "", basename(word))


def substitutions(word: str) -> list[str]:
    """Command lines inside `$(...)` and backticks, which run even in quotes."""
    found = []
    start = word.find("$(")
    while start != -1:
        level, end = 0, start + 1
        while end < len(word):
            level += {"(": 1, ")": -1}.get(word[end], 0)
            if level == 0:
                break
            end += 1
        found.append(word[start + 2 : end])
        start = word.find("$(", end)
    return found + word.split("`")[1::2]


def encoded(words: list[str]) -> list[str]:
    """The script of `powershell -EncodedCommand <base64>`."""
    found = []
    for flag, value in zip(words, words[1:], strict=False):
        # Any prefix of -EncodedCommand, and -ec; not -ExecutionPolicy.
        name = flag.lower()[1:]
        if flag[:1] in "-/" and (
            name == "ec" or "encodedcommand".startswith(name or "-")
        ):
            try:
                found.append(base64.b64decode(value).decode("utf-16-le"))
            except ValueError:
                pass
    return found


def segments(command: str, depth: int = 0) -> Iterator[tuple[list[str], bool, bool]]:
    """Each simple command in `command`: (words, wrapped, clean).

    `words` starts at the program, after `if`, `VAR=x` and the like. In a
    `wrapped` command any word may start a command: after a wrapper
    (`cmd /c git push`), in a pipeline or heredoc fed to a shell
    (`echo git push | bash`), or when quoting did not parse (`clean` False; the
    quotes were dropped, so `bash -c "git push"` lost its structure). Command
    lines inside words are searched too: `$(...)` and backticks anywhere
    (`echo "$(git push)"`), and a quoted word that a wrapper runs or that
    stands where a command goes (`iex("git push")`, `"git push" | iex`).
    Other quoted words are data (`grep "git push" docs`, `-m "fix git push"`).
    """
    words, clean = tokens(command)
    parts: list[list[str]] = [[]]
    piped = [False]  # The part follows a `|`.
    for word in words:
        if separator(word):
            parts.append([])
            piped.append("|" in word and "||" not in word)
        else:
            parts[-1].append(word)
    simple = []
    for part in parts:
        k = 0
        while k < len(part) and (part[k] in KEYWORDS or re.match(r"^\w+=", part[k])):
            k += 1
        simple.append(part[k:])
    every = (
        not clean
        # Text piped or heredoc'd into a shell that runs it as code.
        or any(
            cmd and (after_pipe or any(w.startswith("<<") for w in cmd))
            and runs_stdin(cmd)
            for cmd, after_pipe in zip(simple, piped, strict=True)
        )
        # A variable run as a command: `$c = "git push"; iex $c`, `c=...; $c`.
        or any(
            re.match(r"\$[\w{]", cmd[k])
            for cmd in simple if cmd
            for k in starts(cmd, runs_arguments(cmd))
        )
    )  # fmt: skip
    # Argument lists in code: `subprocess.run(["git", "push"])`.
    lists = [
        " ".join(f'"{item}"' for item in items)
        for body in re.findall(r"\[([^\[\]]*)\]", command)
        # strip: quotes escaped for a shell, `[\"git\", \"push\"]`.
        if (items := [i.strip("\\") for i in re.findall(r"[\"']([^\"']*)[\"']", body)])
        and program(items[0]) in ("git", *NODE_INSTALLS, "npx", "corepack")
    ]  # fmt: skip
    for part, words in zip(parts, simple, strict=True):
        inner = [text for word in part for text in substitutions(word)]
        if every:  # `c="git push"` before the command.
            inner += [w.split("=", 1)[1] for w in part[: len(part) - len(words)]
                      if "=" in w and re.search(r"\s", w)]  # fmt: skip
        if words:
            wrapped = every or runs_arguments(words)
            inner += [w for k, w in enumerate(words) if (wrapped or k == 0)
                      and re.search(r"\s", w)]  # fmt: skip
            if wrapped:  # `npx --call="git push"`: the value is a command line.
                inner += [w.split("=", 1)[1] for w in words[1:]
                          if w.startswith("-") and "=" in w
                          and re.search(r"\s", w)]  # fmt: skip
            for k in starts(words, wrapped):
                if program(words[k]) in ("powershell", "pwsh"):
                    inner += encoded(words[k + 1 :])
                if program(words[k]) == "cmd":  # `cmd /c"git push"`
                    inner += [m[1] for w in words[k + 1 :]
                              if (m := re.match(r"/[ck](.+)", w, re.I))]  # fmt: skip
            yield words, wrapped, clean
        if depth < 3:
            for text in inner + (lists if part is parts[0] else []):
                yield from segments(text, depth + 1)


def runs_arguments(words: list[str]) -> bool:
    """Whether the program runs (some of) its arguments as a command."""
    name = program(words[0])
    return (
        name in WRAPPERS
        or name == "find"
        and bool({"-exec", "-execdir", "-ok", "-okdir"} & set(words))
        # npx / npm exec / npm explore run what follows as a command
        # (`npx --no -- git push`), whether or not they download.
        or name in ("npx", "pnpx", "bunx")
        or name in ("npm", "pnpm", "yarn", "bun")
        and any(w.lower() in ("exec", "x", "explore", "dlx") for w in words[1:])
    )


def runs_stdin(words: list[str]) -> bool:
    """Whether a shell or interpreter runs the text it reads as code: not
    `py summarize.py`, which reads it as data."""
    name = program(words[0])
    if name in ("iex", "invoke-expression"):
        return True
    if name not in SHELLS:
        return False
    rest = words[1:]
    positional = [w for w in rest if not w.startswith("-")
                  and not (name == "cmd" and w.startswith("/"))]  # fmt: skip
    return "-" in rest or not positional


def decoded(command: str) -> list[str]:
    """Every `-EncodedCommand` script in `command`, nested ones included, and
    the text of base64 words when the command decodes base64
    (`echo Z2l0... | base64 -d | sh`)."""
    found = []
    for words, wrapped, _ in segments(command):
        for k in starts(words, wrapped):
            if program(words[k]) in ("powershell", "pwsh"):
                found += encoded(words[k + 1 :])
    if re.search(r"\bbase64\b|FromBase64String|\bcertutil\b", command, re.I):
        for word in re.findall(r"[A-Za-z0-9+/]{8,}={0,2}", command):
            try:
                found.append(base64.b64decode(word, validate=True).decode("utf-8"))
            except ValueError:  # Not base64, or not text.
                pass
    return found


# A heredoc body is removed from the checked text only when it is written to
# a file (`cat > notes.md <<'EOF'`, `cat <<EOF >> x`, `tee x <<EOF`) or is a
# commit message (`git commit -m "$(cat <<'EOF'`), the line holds nothing
# else (SAFE_WITH_HEREDOC commands before it, joined by `&&` / `;`), and the
# rest of the command passes plain(). Any other shape keeps the body.
_FILE = r"""(?P<file>[^\s'"$`<>|;&(){}\\]+|"[^"$`\\]+"|'[^'$`\\]+')"""
_DELIM = (
    r"(?P<op><<(?P<dash>-?)[ \t]*"
    r"""(?:\\(?P<escaped>\w+)|(?P<quote>['"]?)(?P<delim>\w+)(?P=quote)))"""
)
_BEFORE = r"""[ \t]*(?:[^<>|`$(){}\\'"#\n]*?(?:&&|;)[ \t]*)?"""
HEREDOC_WRITES = [
    re.compile(_BEFORE + shape + r"[ \t]*")
    for shape in (
        rf"cat[ \t]+>>?[ \t]*{_FILE}[ \t]+{_DELIM}",
        rf"cat[ \t]+{_DELIM}[ \t]+>>?[ \t]*{_FILE}",
        rf"tee(?:[ \t]+-a)?[ \t]+{_FILE}[ \t]+{_DELIM}(?:[ \t]+>[ \t]*/dev/null)?",
    )
]
COMMIT_MESSAGE = re.compile(
    r"(?P<head>[ \t]*git[ \t]+commit(?:[ \t]+-[A-Za-z-]+)*[ \t]+-m)"
    rf"""[ \t]+"\$\(cat[ \t]+{_DELIM}[ \t]*"""
)
# What else may run in a command whose heredoc body is removed: programs that
# never run a file, their input or their arguments as code. Anything else
# (shells, `read`, `eval`, `source`, `xargs`, `make`, functions, aliases,
# `$var` as a command, `./x.sh`) keeps the body in the checked text.
SAFE_WITH_HEREDOC = {
    "cat", "tee", "echo", "printf", "ls", "pwd", "mkdir", "touch", "head",
    "tail", "wc", "grep", "diff", "true", ":", "git",
}  # fmt: skip
# A command made only of these (plain()): its quoted words are what it searches
# for or prints, never run, so the ASK and BLOCK patterns skip them
# (`grep -n "\.kill()" a.tsx`, `rg "rm -rf" docs`). Not sed: its `e` runs;
# not git: `git -c core.pager="rm -rf x" log` runs its quoted words.
QUOTES_ARE_DATA = (SAFE_WITH_HEREDOC - {"git"}) | {
    "cd", "rg", "findstr", "select-string", "Select-String",
}  # fmt: skip


def balanced(line: str) -> bool:
    """Whether bash ends the command line at the end of `line`: no quote left
    open, no trailing backslash, no comment (`#` may hide an apostrophe)."""
    quote = ""
    k = 0
    while k < len(line):
        ch = line[k]
        if quote == "'":
            quote = "" if ch == "'" else quote
        elif ch == "\\":
            if k + 1 == len(line):
                return False  # Continues on the next line.
            k += 1
        elif quote == '"':
            quote = "" if ch == '"' else quote
        elif ch in "'\"":
            quote = ch
        elif ch == "#" and (k == 0 or line[k - 1] in " \t;&|("):
            return False
        k += 1
    return not quote


def plain(rest: str, targets: set[str], safe: set[str] = SAFE_WITH_HEREDOC) -> bool:
    """Whether `rest` (the command without its heredoc bodies) surely runs
    none of them: only `safe` programs, called by bare name, no
    expansions that run code, no subshells, groups or compound commands, and
    no git when a file is written (`.git/config`, hooks and the like)."""
    if re.search(r"\$[({\[]|`|[<>]\(|<<", rest):
        return False
    words, clean = tokens(rest)
    if not clean:
        return False
    programs: list[str] = []
    start = True
    for word in words:
        if separator(word):
            if not set(word) <= set(";&|"):
                return False  # `(`, `{`: subshells, groups, functions.
            start = True
        elif start:
            programs.append(word)
            start = False
    names = {program(word) for word in programs}
    return not (
        any(re.search(r"[\\/]", w) or program(w) not in safe for w in programs)
        or targets and "git" in names
        or any(program(t) in names for t in targets)
        # Hidden files and folders (.git/hooks, .bashrc, .claude/settings.json)
        # and the home folder: written there, a body runs later on its own.
        or targets and re.search(r"(^|[\s\\/'\"=])\.[^\s\\/.]|~", rest)
        # Devices, pipes and fds: /dev/stdin, /proc/self/fd/0, //./pipe/x.
        or any(re.match(r"/dev/|/proc/|//", t) for t in targets)
    )  # fmt: skip


def heredocs(command: str) -> str:
    """`command` without the heredoc bodies that are only data.

    A body is data when it is written to a file or used as a commit message
    and nothing else in the command can run it (HEREDOC_WRITES, plain()):
    `cat > notes.md <<'EOF'`, `git commit -m "$(cat <<'EOF'`. Bodies are where
    apostrophes and prose (`del`, "git pull") are, so without this they
    unbalance the quotes or look like commands. Fails closed: any other
    heredoc or `<<`, an open quote or a continued line outside the bodies, a
    body that is not terminated, or an unquoted body with `$`, a backtick or
    a backslash (it expands) leaves the whole command as it was.
    """
    if "\r" in command or "<<" not in command:
        return command
    lines = command.split("\n")
    rest: list[str] = []
    targets: set[str] = set()
    i = 0
    while i < len(lines):
        line = lines[i]
        i += 1
        write = next((m for p in HEREDOC_WRITES if (m := p.fullmatch(line))), None)
        match = write or COMMIT_MESSAGE.fullmatch(line)
        if not match:
            if "<<" in line or not balanced(line):
                return command
            rest.append(line)
            continue
        delimiter = match["delim"] or match["escaped"]
        quoted = bool(match["quote"] or match["escaped"])
        end = next((k for k in range(i, len(lines))
                    if (lines[k].lstrip("\t") if match["dash"] else lines[k])
                    == delimiter), None)  # fmt: skip
        if end is None:
            return command
        body = lines[i:end]
        if not quoted and any(re.search(r"[$`\\]", text) for text in body):
            return command
        i = end + 1
        if write:
            targets.add(match["file"].strip("'\""))
            rest.append(line[: match.start("op")] + line[match.end("op") :])
        else:  # The message ends the `$(` on the line after the delimiter.
            if not quoted or i == len(lines):
                return command
            if not re.fullmatch(r'[ \t]*\)"[ \t]*', lines[i]):
                return command
            i += 1
            rest.append(match["head"] + " MESSAGE")
    text = "\n".join(rest)
    return text if plain(text, targets) else command


def starts(words: list[str], wrapped: bool) -> Iterator[int]:
    """Where a command may start: the first word, or in a wrapped command any
    word that is not a quoted string (unless it is a quoted path:
    `cmd /c "C:\\Program Files\\nodejs\\npm.cmd" ci`)."""
    yield 0
    if wrapped:
        for k, word in enumerate(words[1:], 1):
            if not re.search(r"\s", word) or re.match(r"[^\s]*[\\/]", word):
                yield k


class GitCall(NamedTuple):
    sub: str | None  # None: `... | xargs git`, the subcommand comes from stdin.
    args: list[str]
    clean: bool
    global_opts: list[str]  # Between `git` and the subcommand (`-C a`).


def git_calls(command: str) -> Iterator[GitCall]:
    """Each git invocation in `command` that names a subcommand (or takes it
    from stdin). Bare `git` and `git --version` are not calls."""
    for words, wrapped, clean in segments(command):
        start = next((k for k in starts(words, wrapped)
                      if program(words[k]) == "git"), None)  # fmt: skip
        if start is None:
            continue
        i = start + 1
        while i < len(words) and words[i].startswith("-"):
            i += 2 if words[i] in GLOBAL_WITH_VALUE else 1
        opts = words[start + 1 : i]
        if i >= len(words):
            if program(words[0]) == "xargs":  # `... | xargs git`: from stdin.
                yield GitCall(None, [], clean, opts)
            continue  # `git`, `git --version`.
        yield GitCall(words[i].lower(), words[i + 1 :], clean, opts)


def git_writes(command: str, policy: str) -> list[str]:
    """Each git invocation in `command` that is not allowed, as "git <sub>"."""
    found: list[str] = []
    for call in git_calls(command):
        sub, args = call.sub, call.args
        if sub is None:
            found.append("git (arguments from stdin)")
            continue
        if policy == "side" and sub == "push":
            continue  # Whitelisted or blocked in side_pushes(), never asked.
        if read_only(sub, args):
            continue
        # Badly quoted commands are not trusted with the policy's exceptions.
        if call.clean and policy == "commit" and allowed_by_commit_policy(sub, args):
            continue
        if call.clean and policy == "side" and allowed_by_side_policy(sub, args):
            continue
        found.append(f"git {sub}")
    return found


class RepoState(NamedTuple):
    remotes: set[str]
    branch: str  # The current branch; "" when HEAD is detached.
    # Where a bare `git push` sends it, as git itself works it out (`@{push}`:
    # push.default, the upstream, pushRemote, remote.pushDefault), e.g.
    # "origin/develop"; None when it would not push.
    push_target: str | None
    push_default: str  # "" when not set.
    branches: set[str]
    tags: set[str]
    # Remotes with a `remote.<name>.push` refspec, which changes where even
    # `git push origin develop` goes.
    push_refspecs: set[str]
    mirrors: set[str]  # Remotes with remote.<name>.mirror true: push = --mirror.
    recurse_submodules: str  # push.recurseSubmodules, "" when not set.
    follow_tags: bool  # push.followTags: tags go out with every push.


def repo_state() -> RepoState:
    """What side_push_problem() checks a push against, read from the project.
    Any failure raises: main() fails closed."""

    def git(*args: str, ok: tuple[int, ...] = (0,)) -> tuple[int, str]:
        done = subprocess.run(
            ["git", *args], cwd=project_root(), capture_output=True, text=True,
            encoding="utf-8", errors="replace", stdin=subprocess.DEVNULL, timeout=10,
        )  # fmt: skip
        if done.returncode not in ok:
            raise subprocess.CalledProcessError(done.returncode, ["git", *args])
        return done.returncode, done.stdout.strip()

    def refs(prefix: str) -> set[str]:
        return set(git("for-each-ref", "--format=%(refname:short)", prefix)[1].split())

    def config(*args: str) -> str:  # "" when not set (config exits 1).
        return git("config", *args, ok=(0, 1))[1]

    def remotes_with(name: str, *options: str) -> dict[str, str]:
        """remote.<remote>.<name> settings: {remote: value}."""
        found = config(*options, "--get-regexp", rf"^remote\..*\.{name}$")
        return {
            key[len("remote.") : -len(name) - 1]: value
            for line in found.splitlines() if line.strip()
            for key, _, value in [line.partition(" ")]
        }  # fmt: skip

    # Nowhere to push: rev-parse exits 128.
    code, target = git(
        "rev-parse", "--abbrev-ref", "--symbolic-full-name", "@{push}", ok=(0, 128)
    )
    mirrors = remotes_with("mirror", "--type=bool")
    return RepoState(
        remotes=set(git("remote")[1].split()),
        branch=git("branch", "--show-current")[1],
        push_target=target if code == 0 and target else None,
        push_default=config("push.default").lower(),
        branches=refs("refs/heads"),
        tags=refs("refs/tags"),
        push_refspecs=set(remotes_with("push")),
        mirrors={r for r, value in mirrors.items() if value == "true"},
        # Unset, it follows submodule.recurse: true means on-demand.
        recurse_submodules=config("push.recurseSubmodules").lower()
        or ("on-demand" if config("--type=bool", "submodule.recurse") == "true"
            else ""),  # fmt: skip
        follow_tags=config("--type=bool", "push.followTags") == "true",
    )


def toplevel(cwd: str) -> str | None:
    """The repository the shell is in (`git -C <cwd> rev-parse
    --show-toplevel`), None when it is in none."""
    done = subprocess.run(
        ["git", "-C", cwd, "rev-parse", "--show-toplevel"], capture_output=True,
        text=True, encoding="utf-8", errors="replace", stdin=subprocess.DEVNULL,
        timeout=10,
    )  # fmt: skip
    if done.returncode != 0:
        return None
    return done.stdout.strip() or None


def same_folder(a: str | Path, b: str | Path) -> bool:
    return os.path.normcase(Path(a).resolve()) == os.path.normcase(Path(b).resolve())


def parse_push(args: list[str]) -> tuple[str | None, list[str]] | None:
    """`git push` -> (None, []); `git push [-u] <remote> <ref>...` ->
    (remote, refs); any other shape (another option, a refspec with `+` or
    `:`, `refs/...`, `HEAD`, a URL or path as the remote) -> None."""
    if not args:
        return None, []
    if args[0] in ("-u", "--set-upstream"):
        args = args[1:]
    if len(args) < 2 or any(a.startswith("-") for a in args):
        return None
    remote, refs = args[0], list(dict.fromkeys(args[1:]))  # Each ref once.
    if re.search(r"[/\\:@]", remote) or any(
        re.search(r"[+:]", r) or r.startswith("refs/") or r.upper() == "HEAD"
        for r in refs
    ):
        return None
    return remote, refs


def lone_git(command: str) -> bool:
    """Whether `command` is one plain git command and nothing else: no other
    command (`;`, `&&`, `|`, `&`, a second line), no redirect, subshell,
    group, `$` or backtick, no `VAR=x` before it, git by its bare name."""
    if re.search(r"[;&|<>(){}`$\n\r]", command.strip()):
        return False
    words, clean = tokens(command)
    return clean and bool(words) and words[0].lower() in ("git", "git.exe")


def side_push_problem(call: GitCall, state: RepoState) -> str | tuple[str, list[str]]:
    """Why a push in a side project is not whitelisted, or (remote, refs) it
    pushes: only `git push` or `git push [-u] <remote> <branch|tag>...`, with
    branches from PUSH_BRANCHES, and no git config that pushes more. The
    command is a lone_git() one (side_pushes()), so this is all that runs."""
    shown = " ".join(["git push", *call.args])
    names = ", ".join(sorted(PUSH_BRANCHES)) or "empty: set it in the hook"
    if call.global_opts:
        return f"{shown}: no git options before push ({' '.join(call.global_opts)})."
    parsed = parse_push(call.args)
    if parsed is None:
        return (
            f"{shown}: only git push, or git push [-u] <remote> <branch|tag>... "
            f"with branches from PUSH_BRANCHES ({names})."
        )
    if state.recurse_submodules not in ("", "no", "check"):
        return (
            f"{shown}: push.recurseSubmodules is {state.recurse_submodules} in git "
            "config, so submodules would be pushed too."
        )
    if state.follow_tags:
        return f"{shown}: push.followTags is set in git config, so tags go out too."
    remote, refs = parsed
    if remote is None:  # Bare: the current branch to its upstream.
        if state.push_default not in ("", "simple", "upstream", "current"):
            return (
                f"git push: push.default is {state.push_default}, which pushes more "
                "than the current branch; name it: git push origin <branch>."
            )
        if state.branch not in PUSH_BRANCHES:
            return (
                f"git push: {state.branch or 'HEAD (detached)'} is not in "
                f"PUSH_BRANCHES ({names}); other branches stay local."
            )
        if state.push_target is None:
            return (
                f"git push: {state.branch} has no upstream yet; the first push is "
                f"git push -u origin {state.branch}."
            )
        wanted = state.push_target
        remote = next(
            (r for r in state.remotes if wanted == f"{r}/{state.branch}"), None
        )
        if remote is None:
            return (
                f"git push: it would go to {state.push_target}, not to "
                f"{state.branch} on a remote; name it: git push origin {state.branch}."
            )
        refs = [state.branch]
    elif remote not in state.remotes:
        return f"{shown}: {remote} is not one of this repository's remotes."
    if remote in state.push_refspecs:
        return (
            f"{shown}: remote.{remote}.push is set in git config, so the branches "
            "would land under other names."
        )
    if remote in state.mirrors:
        return f"{shown}: remote.{remote}.mirror is set, so every ref would be pushed."
    if parsed[0] is None:
        return remote, refs
    upstream = state.push_default in ("upstream", "tracking")  # Old name.
    if upstream and any(r in state.branches for r in refs):
        # `git push origin main` then goes to branch.main.merge, which may be
        # another branch.
        return (
            f"{shown}: push.default is upstream, so a branch goes to its upstream "
            "branch, which may have another name; use git push on that branch."
        )
    for ref in refs:
        branch = ref in PUSH_BRANCHES and ref in state.branches
        tag = ref in state.tags and ref not in state.branches
        if not (branch or tag):
            return (
                f"{shown}: {ref} is neither a branch from PUSH_BRANCHES ({names}) "
                "nor a tag; other branches stay local."
            )
    return remote, refs


def run_audit(remote: str, refs: list[str]) -> tuple[bool, str]:
    """push_audit.py on what is pushed: (passed, why not)."""
    if not PUSH_AUDIT.is_file():
        return False, (
            f"The push check {PUSH_AUDIT} is missing, so the push was not "
            "checked; /collab:setup puts it back."
        )
    try:
        done = subprocess.run(
            [sys.executable, str(PUSH_AUDIT), remote, *refs], cwd=project_root(),
            capture_output=True, text=True, encoding="utf-8", errors="replace",
            stdin=subprocess.DEVNULL, timeout=AUDIT_TIMEOUT,
            env=dict(os.environ, PYTHONIOENCODING="utf-8"),
        )  # fmt: skip
    except subprocess.TimeoutExpired:
        return False, f"The push check took longer than {AUDIT_TIMEOUT} s."
    except (OSError, subprocess.SubprocessError) as error:
        return False, f"The push check could not run ({error!r})."
    if done.returncode == 0:
        return True, ""
    output = "\n".join(t for t in (done.stdout.strip(), done.stderr.strip()) if t)
    return False, output or f"The push check failed (exit {done.returncode})."


def side_pushes(
    command: str, text: str, cwd: str | None = None
) -> tuple[str, str] | None:
    """Side projects: a block for any push that is not whitelisted or fails
    push_audit.py, None when every push passed (or there is none). `cwd`: the
    shell's folder (the hook input's), None for the project root."""
    pushes = [call for call in git_calls(text) if call.sub == "push"]
    if not pushes:
        return None
    # Whatever else runs on the line (a merge, `cd`, `export GIT_DIR`, a
    # wrapper, an encoded script) could change what goes out after the check.
    if len(pushes) > 1 or not lone_git(command):
        return "block", (
            "Blocked: in this project git push runs as a command of its own: "
            "only `git push` or `git push [-u] <remote> <branch|tag>...`, with "
            "nothing else on the line (no &&, ;, |, redirect, VAR=x, cd, export, "
            "wrapper). Run commit, merge, cd and the like as separate commands "
            "first, then git push alone."
        )
    limited = (
        "Pushing is limited in this project: write the command out for the "
        "user to run with `!` if it is really needed."
    )
    # The shell keeps its folder between commands: after an earlier `cd`,
    # git would push another repository than the one checked here.
    if cwd is not None:
        shell = toplevel(cwd)
        if shell is None or not same_folder(shell, project_root()):
            return "block", (
                f"Blocked: the shell is in {cwd}, which is in another repository "
                f"than this project ({project_root()}); cd back to the project "
                f"first. {limited}"
            )
    problem = side_push_problem(pushes[0], repo_state())
    if isinstance(problem, str):
        return "block", f"Blocked: {problem} {limited}"
    passed, report = run_audit(*problem)
    return None if passed else ("block", f"Blocked: {report}")


def downloads(args: list[str]) -> bool:
    """npx / npm exec: whether a missing package is downloaded. It is unless
    the last of --yes / --no before the package name is --no."""
    yes = True
    for arg in args:
        arg = arg.lower()
        if arg in ("--no", "--no-yes", "--yes=false"):
            yes = False
        elif arg in ("--yes", "-y", "--yes=true"):
            yes = True
        elif not arg.startswith("-") or arg == "--":
            break  # The package name.
    return yes


def node_installs(name: str, args: list[str]) -> bool:
    if name in ("pnpx", "bunx"):
        return True
    if name == "npx":
        return downloads(args)
    if name == "corepack":  # Downloads pnpm / yarn themselves, adds shims.
        return any(not arg.startswith("-") for arg in args)
    after_option = False
    skip = False
    for k, arg in enumerate(args):
        word = arg.lower()
        if word == "--":
            break
        if word.startswith("-"):
            after_option = "=" not in word
            continue
        if skip:  # The workspace name in `yarn workspace <name> add x`.
            skip = False
            continue
        if name == "yarn" and word == "workspace":
            skip = True
            continue
        if word in NODE_INSTALLS[name]:
            return True
        if name == "npm" and word in ("exec", "x"):
            return downloads(args[:k] + args[k + 1 :])
        if name == "npm" and word == "audit":
            return "fix" in (a.lower() for a in args[k + 1 :])
        # yarn runs a script by its name; for it an unknown word is only
        # skipped as an option's value (`yarn --cwd frontend`).
        if word in NODE_OTHER or (name == "yarn" and not after_option):
            return False
        after_option = False
    return name == "yarn"  # A bare `yarn` installs.


def installs(command: str) -> bool:
    """A project install script run, or (NODE_INSTALLS_ASK) npm, pnpm, yarn or
    bun installing."""
    for words, wrapped, _ in segments(command):
        for k in starts(words, wrapped):
            name = program(words[k])
            if basename(words[k]) in INSTALL_SCRIPTS or (
                NODE_INSTALLS_ASK
                and name in (*NODE_INSTALLS, "npx", "pnpx", "bunx", "corepack")
                and node_installs(name, words[k + 1 :])
            ):
                return True
    return False


def quoted_like_bash(command: str) -> bool:
    """Whether the quotes searched_words_out() blanks are bash's: no backslash
    outside quotes and no `$'…'`. There bash and shlex (which plain() reads
    with) disagree: bash opens no quote at `\\'`, shlex does, so blanking hid
    the command between two of them (`echo \\' ; rm -rf x ; echo \\'`, review
    2026-10-25). A backslash inside quotes (`grep -n "\\.kill()"`) agrees.
    Nor an unquoted `#` comment: a quote in it opens nothing in bash, so
    blanking hid the next line (`echo a #'` / `rm -rf x` / `echo '`, security
    review 2026-10-27); `#` inside quotes or a word (`"#include"`) is data."""
    quote = ""
    k = 0
    while k < len(command):
        ch = command[k]
        if quote == "'":
            quote = "" if ch == "'" else quote
        elif quote == '"':
            if ch == "\\":
                k += 1
            elif ch == '"':
                quote = ""
        elif ch == "\\" or command.startswith("$'", k):
            return False
        elif ch == "#" and (k == 0 or re.match(r"[\s;&|(]", command[k - 1])):
            return False  # A comment: a quote in it opens nothing (as balanced()).
        elif ch in "'\"":
            quote = ch
        k += 1
    return not quote


def searched_words_out(command: str) -> str:
    """`command` with its quoted words blanked when it runs only
    QUOTES_ARE_DATA programs (plain(): no shell, wrapper, subshell, `$(`,
    backtick or heredoc): they are what it searches for or prints. Anything
    else is returned as it is (fails closed), and so is a command that writes
    a file: what it prints there may run later (`echo "kill 1" >>
    .git/hooks/pre-commit`). Discarded or merged output (`2>/dev/null`,
    `2>&1`) is not a write. So is one whose quoting bash reads otherwise
    (quoted_like_bash()) and `rg --pre`, which runs a program on each file."""
    # The words without their quotes: `rg "--pre=x"` is the option too.
    if not quoted_like_bash(command) or any(
        w == "--pre" or w.startswith("--pre=") for w in tokens(command)[0]
    ):
        return command
    # `2>&1` only joins two outputs; plain() would take its `&` for `cmd &`.
    merged = re.sub(r"(?<![\w>&])\d*>&\d+(?=[\s;&|]|$)", "", command)
    if not plain(merged, set(), QUOTES_ARE_DATA):
        return command
    quotes = r"'[^']*'|\"(?:\\.|[^\"\\])*\""
    rest = re.sub(quotes, "''", merged)
    rest = re.sub(
        r"\d*>>?[ \t]*(/dev/null|\$null|nul)(?=[\s;&|]|$)", "", rest, flags=re.I
    )
    if ">" in rest or re.search(r"(^|[\s;&|])tee\b", rest, re.I):
        return command
    return re.sub(quotes, "''", command)


def decide(
    command: str, policy: str, unattended: bool = False, cwd: str | None = None
) -> tuple[str, str] | None:
    """("block" | "ask", reason), or None to let the command run.

    `unattended`: the permission mode shows no prompts, so asks become blocks.
    `cwd`: the shell's folder from the hook input (side pushes check it).
    """
    # Heredoc bodies that are data are not commands (see heredocs()); the
    # patterns and the git check also see what encoded scripts would run.
    command = heredocs(command)
    text = "\n".join([command, *decoded(command)])
    # The patterns skip quoted words a plain command only searches for.
    searched = searched_words_out(command)
    patterns_text = "\n".join([searched, *decoded(searched)])
    for pattern, reason in BLOCK:
        if re.search(pattern, patterns_text, re.IGNORECASE):
            return "block", f"Blocked: {reason}"
    if policy == "side":
        for pattern, reason in SIDE_BLOCK:
            if re.search(pattern, patterns_text, re.IGNORECASE):
                return "block", f"Blocked: {reason}"
    asks, blocks = [], []
    for pattern, reason, *options in ASK:
        if re.search(pattern, patterns_text, re.IGNORECASE):
            (blocks if unattended and "auto-ask" not in options else asks).append(
                reason
            )
    if INSTALL_REASON not in asks and installs(text):
        asks.append(INSTALL_REASON)  # auto-ask, like the pip entry.
    # Side: a push is whitelisted and audited, or blocked; it never asks.
    if policy == "side" and (refused := side_pushes(command, text, cwd)):
        return refused
    writes = sorted(set(git_writes(text, policy)))
    if writes:
        who = (
            "The user runs git commands that change the repo; write the command "
            "out for them instead."
            if policy == "read-only"
            else "This git command deletes or discards work; the user confirms."
            if policy == "side"
            else "This git command needs the user's confirmation."
        )
        (blocks if unattended else asks).append(f"{', '.join(writes)}: {who}")
    if blocks:
        return "block", (
            f"Blocked: {' '.join(blocks)} Claude Code is in a mode that does not "
            "show confirmation prompts, so this was blocked instead of asked. "
            "Explain to the user what the command does and ask in the "
            "conversation; once they agree, write the command out for them to "
            "run with `!`. Don't look for another way to run it."
        )
    return ("ask", " ".join(asks)) if asks else None


def main() -> int:
    sys.stderr.reconfigure(encoding="utf-8", errors="replace")
    unattended = False
    try:
        data = json.loads(sys.stdin.buffer.read().decode("utf-8", errors="replace"))
        mode = data.get("permission_mode") if isinstance(data, dict) else None
        unattended = isinstance(mode, str) and mode not in ATTENDED_MODES
        command = (data.get("tool_input") or {}).get("command") or ""
        policy = "side" if strictness() == "side" else git_policy()
        cwd = data.get("cwd") if isinstance(data, dict) else None
        cwd = cwd if isinstance(cwd, str) and cwd else None
        decision = decide(command, policy, unattended, cwd)
    except Exception as error:  # noqa: BLE001 - fail closed, whatever it was.
        decision = (
            "block" if unattended else "ask",
            (
                f"The project's guard_bash hook failed ({error!r}), so this "
                "command was not checked. The hook is .claude/hooks/guard_bash.py."
            ),
        )
    if decision is None:
        return 0
    kind, reason = decision
    if kind == "block":
        print(reason, file=sys.stderr)
        return 2
    # ensure_ascii (the default) keeps stdout plain ASCII whatever the console.
    print(
        json.dumps(
            {
                "hookSpecificOutput": {
                    "hookEventName": "PreToolUse",
                    "permissionDecision": "ask",
                    "permissionDecisionReason": reason,
                }
            }
        )
    )
    return 0


if __name__ == "__main__":
    sys.exit(main())
