export interface CategoryNode {
  id: string;
  slug: string;
  name: string;
  children: CategoryNode[];
  image?: string;
  imageAlt?: string;
}

export const CATEGORY_TREE: CategoryNode[] = [
  {
    id: 'category-sofas',
    slug: 'sofas',
    name: '沙發',
    image: '/images/product-01.jpg',
    imageAlt: '明亮客廳中的三人沙發',
    children: [
      { id: 'category-two-seat-sofas', slug: 'two-seat-sofas', name: '雙人沙發', children: [] },
      { id: 'category-three-seat-sofas', slug: 'three-seat-sofas', name: '三人沙發', children: [] },
      { id: 'category-l-shaped-sofas', slug: 'l-shaped-sofas', name: 'L 型沙發', children: [] },
    ],
  },
  {
    id: 'category-tables',
    slug: 'tables',
    name: '桌子',
    image: '/images/product-05.jpg',
    imageAlt: '明亮用餐空間中的木製餐桌',
    children: [
      { id: 'category-dining-sets', slug: 'dining-sets', name: '餐桌椅組', children: [] },
      { id: 'category-coffee-tables', slug: 'coffee-tables', name: '茶几', children: [] },
      { id: 'category-desks', slug: 'desks', name: '書桌', children: [] },
    ],
  },
  {
    id: 'category-chairs',
    slug: 'chairs',
    name: '椅子',
    image: '/images/product-06.jpg',
    imageAlt: '實木餐椅',
    children: [
      { id: 'category-lounge-chairs', slug: 'lounge-chairs', name: '休閒椅', children: [] },
      { id: 'category-dining-chairs', slug: 'dining-chairs', name: '餐椅', children: [] },
    ],
  },
  {
    id: 'category-beds',
    slug: 'beds',
    name: '床具',
    image: '/images/product-10.jpg',
    imageAlt: '淺色臥室中的實木床架',
    children: [{ id: 'category-bed-frames', slug: 'bed-frames', name: '床架', children: [] }],
  },
  {
    id: 'category-storage',
    slug: 'storage',
    name: '收納家具',
    image: '/images/product-11.jpg',
    imageAlt: '臥室中的木質衣櫃',
    children: [
      { id: 'category-sideboards', slug: 'sideboards', name: '餐邊櫃', children: [] },
      { id: 'category-wardrobes', slug: 'wardrobes', name: '衣櫃', children: [] },
      { id: 'category-nightstands', slug: 'nightstands', name: '床頭櫃', children: [] },
      { id: 'category-bookcases', slug: 'bookcases', name: '書櫃', children: [] },
    ],
  },
  {
    id: 'category-lighting',
    slug: 'lighting',
    name: '燈具',
    image: '/images/product-09.jpg',
    imageAlt: '客廳中的弧形立燈',
    children: [{ id: 'category-floor-lamps', slug: 'floor-lamps', name: '立燈', children: [] }],
  },
];
