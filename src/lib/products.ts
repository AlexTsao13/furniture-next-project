import { getCategoryTrail } from '@/lib/categories';
import type { ProductSort } from '@/lib/sort';

export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  material: string;
  size: string;
  description: string;
  /** 顏色色票（HEX），與 HTML 展示版一致 */
  colours: string[];
  stock: number;
  badge?: string;
  image: string;
}

export const PRODUCTS: Product[] = [
  { id: 'cloud-sofa', name: '雲朵三人布沙發', price: 42800, originalPrice: 49800, rating: 4.9, reviews: 326, material: '亞麻混紡布・高回彈泡棉', size: 'W218 × D92 × H84 cm', stock: 8, badge: '熱銷', description: '低靠背與寬扶手的設計，坐深剛好可以盤腿。布套可拆洗，羽絨混泡棉的坐墊坐下去會慢慢回彈，像被雲朵接住。', colours: ['#ddd6c8', '#9aa48f', '#5b6670'], image: '/images/product-01.jpg' },
  { id: 'l-sofa', name: '霧灰 L 型轉角沙發', price: 56800, rating: 4.8, reviews: 189, material: '耐磨織布・實木腳座', size: 'W286 × D168 × H82 cm', stock: 5, badge: '新品', description: '貴妃椅側邊整合木質邊桌，放書和茶杯都順手。一家人橫著躺、直著坐，都各自有位置。', colours: ['#cfd0cc', '#8d8578', '#3e4548'], image: '/images/product-02.jpg' },
  { id: 'leather-sofa', name: '焦糖真皮雙人沙發', price: 49800, originalPrice: 59800, rating: 4.7, reviews: 142, material: '頭層牛皮・實木框架', size: 'W186 × D90 × H86 cm', stock: 3, badge: '特價', description: '油蠟皮面會隨著使用養出自己的光澤。坐墊偏紮實，久坐腰背都有支撐。', colours: ['#9a5b33', '#5d4030', '#2e2a26'], image: '/images/product-03.jpg' },
  { id: 'lounge-chair', name: '米白單人休閒椅', price: 12800, rating: 4.9, reviews: 264, material: '圈圈紗布・橡木腳', size: 'W78 × D80 × H82 cm', stock: 14, description: '圓潤的包覆感，放在窗邊就是一個閱讀角。椅腳微外八，視覺輕盈也更穩。', colours: ['#ece5d8', '#c9b8a3', '#7d8471'], image: '/images/product-04.jpg' },
  { id: 'dining-set', name: '北歐橡木餐桌椅組', price: 32900, originalPrice: 38900, rating: 4.8, reviews: 201, material: '北美白橡木・天然木蠟油', size: '桌 W160 × D90 × H75 cm', stock: 6, badge: '特價', description: '一桌四椅，桌面邊緣手工倒角。木蠟油塗裝保留木紋觸感，熱湯鍋墊著放也安心。', colours: ['#c8a87e', '#8a5a3b'], image: '/images/product-05.jpg' },
  { id: 'dining-chair', name: '復古實木餐椅', price: 4200, rating: 4.6, reviews: 98, material: '橡膠木・藤編椅背', size: 'W46 × D52 × H84 cm', stock: 32, description: '藤編靠背透氣不悶熱，椅面微凹符合臀型。單買補位、整組換新都合適。', colours: ['#c8a87e', '#6e4a2f'], image: '/images/product-06.jpg' },
  { id: 'coffee-table', name: '胡桃木茶几', price: 9800, originalPrice: 11800, rating: 4.7, reviews: 156, material: '北美胡桃木', size: 'W110 × D60 × H40 cm', stock: 11, badge: '特價', description: '厚板桌面配斜切桌腳，份量感十足卻不笨重。邊角圓潤，家裡有小孩也放心。', colours: ['#6e4a2f', '#3f2d20'], image: '/images/product-07.jpg' },
  { id: 'sideboard', name: '橡木餐邊櫃', price: 24500, rating: 4.8, reviews: 87, material: '實心橡木・黃銅把手', size: 'W160 × D45 × H90 cm', stock: 7, badge: '新品', description: '三抽三門的大容量，餐具、桌巾、酒杯各有位置。櫃面夠深，放咖啡機也剛剛好。', colours: ['#c8a87e', '#8a5a3b'], image: '/images/product-08.jpg' },
  { id: 'arc-lamp', name: '弧形立燈', price: 5600, originalPrice: 6800, rating: 4.6, reviews: 73, material: '霧黑金屬・大理石底座', size: 'H180 cm・弧深 110 cm', stock: 19, badge: '特價', description: '一盞燈把光送到沙發正上方，不用在天花板鑽孔。三段調光，閱讀與放空都剛好。', colours: ['#2e2a26', '#b08d57'], image: '/images/product-09.jpg' },
  { id: 'bed-frame', name: '日式實木平台床架', price: 28900, rating: 4.9, reviews: 238, material: '白橡木・排骨架', size: '雙人加大 182 × 188 cm', stock: 9, badge: '熱銷', description: '低床身讓臥室看起來更寬敞，床頭板微傾，靠著看書滑手機都舒服。', colours: ['#c8a87e', '#8a5a3b'], image: '/images/product-10.jpg' },
  { id: 'wardrobe', name: '整面木質衣櫃', price: 36500, originalPrice: 42800, rating: 4.7, reviews: 64, material: '橡木貼皮・緩衝鉸鏈', size: 'W200 × D60 × H220 cm', stock: 4, badge: '特價', description: '吊掛、層板、抽屜分區明確，門片緩衝關閉不夾手。內部可依需求調整層板高度。', colours: ['#c8a87e', '#e6e0d4'], image: '/images/product-11.jpg' },
  { id: 'nightstand', name: '橡木單抽床頭櫃', price: 4800, rating: 4.8, reviews: 176, material: '實心橡木', size: 'W45 × D38 × H55 cm', stock: 26, description: '一抽一格，放書、眼鏡、充電線各就各位。抽屜滑軌靜音，半夜拿東西不吵人。', colours: ['#c8a87e', '#8a5a3b'], image: '/images/product-12.jpg' },
  { id: 'desk', name: '胡桃木書桌', price: 15900, originalPrice: 18900, rating: 4.8, reviews: 143, material: '胡桃木・集線孔設計', size: 'W140 × D70 × H75 cm', stock: 10, badge: '特價', description: '桌面後緣有集線槽，充電線不再垂在桌邊。雙抽屜收納文具與文件，桌面保持乾淨。', colours: ['#6e4a2f', '#c8a87e'], image: '/images/product-13.jpg' },
  { id: 'bookshelf', name: '開放式實木書櫃', price: 18900, rating: 4.7, reviews: 59, material: '橡木・可調層板', size: 'W120 × D32 × H200 cm', stock: 6, badge: '新品', description: '層板高度自由調整，精裝書、黑膠、收藏品都放得下。背板鏤空，靠牆不壓迫。', colours: ['#c8a87e', '#5d4030'], image: '/images/product-14.jpg' },
];

/** 暫用分類對應，商品範圍確認後再依正式品項調整。 */
export const PRODUCT_CATEGORY_IDS: Record<string, string> = {
  'cloud-sofa': 'category-three-seat-sofas',
  'l-sofa': 'category-l-shaped-sofas',
  'leather-sofa': 'category-two-seat-sofas',
  'lounge-chair': 'category-lounge-chairs',
  'dining-set': 'category-dining-sets',
  'dining-chair': 'category-dining-chairs',
  'coffee-table': 'category-coffee-tables',
  sideboard: 'category-sideboards',
  'arc-lamp': 'category-floor-lamps',
  'bed-frame': 'category-bed-frames',
  wardrobe: 'category-wardrobes',
  nightstand: 'category-nightstands',
  desk: 'category-desks',
  bookshelf: 'category-bookcases',
};

export function getProductsByCategoryId(categoryId: string): Product[] {
  return PRODUCTS.filter((product) => PRODUCT_CATEGORY_IDS[product.id] === categoryId);
}

export function getProductById(productId: string): Product | undefined {
  return PRODUCTS.find((product) => product.id === productId);
}

export function getProductCategoryId(productId: string): string | undefined {
  return PRODUCT_CATEGORY_IDS[productId];
}

export interface ListProductsOptions {
  categoryId?: string;
  q?: string;
  sort?: ProductSort;
  ids?: string[];
}

function matchesKeyword(product: Product, keyword: string): boolean {
  const categoryId = PRODUCT_CATEGORY_IDS[product.id];
  const categoryNames = categoryId ? (getCategoryTrail(categoryId) ?? []).map((node) => node.name) : [];
  const text = [product.name, product.material, ...categoryNames].join(' ').toLowerCase();
  return text.includes(keyword);
}

export function listProducts({ categoryId, q, sort = 'recommended', ids }: ListProductsOptions = {}): Product[] {
  let products = PRODUCTS;

  if (ids) products = products.filter((product) => ids.includes(product.id));
  if (categoryId) products = products.filter((product) => PRODUCT_CATEGORY_IDS[product.id] === categoryId);

  const keyword = q?.trim().toLowerCase();
  if (keyword) products = products.filter((product) => matchesKeyword(product, keyword));

  // Array.prototype.sort 是穩定排序，同分的商品會維持原本順序。
  switch (sort) {
    case 'price-asc':
      return [...products].sort((a, b) => a.price - b.price);
    case 'price-desc':
      return [...products].sort((a, b) => b.price - a.price);
    case 'rating':
      return [...products].sort((a, b) => b.rating - a.rating);
    default:
      return [...products];
  }
}

/** 首頁精選：標示熱銷或新品的商品。 */
export function getFeaturedProducts(): Product[] {
  return PRODUCTS.filter((product) => product.badge === '熱銷' || product.badge === '新品');
}

