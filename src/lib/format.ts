export const formatPrice = (n: number) => `NT$${n.toLocaleString('zh-Hant-TW')}`;

export const stars = (r: number) => {
  const full = Math.round(r);
  return '★★★★★'.slice(0, full) + '☆☆☆☆☆'.slice(0, 5 - full);
};

/** 色票 HEX 對應的中文色名，用在顏色按鈕的 aria-label 與購物車品項。 */
const COLOUR_NAMES: Record<string, string> = {
  '#ddd6c8': '燕麥白',
  '#9aa48f': '鼠尾草綠',
  '#5b6670': '石板灰',
  '#cfd0cc': '霧灰',
  '#8d8578': '暖灰',
  '#3e4548': '炭灰',
  '#9a5b33': '焦糖',
  '#5d4030': '深咖啡',
  '#2e2a26': '墨黑',
  '#ece5d8': '米白',
  '#c9b8a3': '奶茶',
  '#7d8471': '橄欖綠',
  '#c8a87e': '原木色',
  '#8a5a3b': '淺胡桃',
  '#6e4a2f': '胡桃',
  '#3f2d20': '深胡桃',
  '#b08d57': '黃銅金',
  '#e6e0d4': '象牙白',
};

export const colourName = (hex: string) => COLOUR_NAMES[hex.toLowerCase()] ?? hex;
