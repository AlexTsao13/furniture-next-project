import { CATEGORY_TREE } from '../../../lib/categories';

export function GET() {
  return Response.json({ data: CATEGORY_TREE });
}
