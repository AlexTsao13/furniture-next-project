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
      { id: 'category-two-seat-sofas', slug: 'two-seat-sofas', name: '雙人沙發', children: [], image: '/images/product-03.jpg', imageAlt: '焦糖色雙人真皮沙發' },
      { id: 'category-three-seat-sofas', slug: 'three-seat-sofas', name: '三人沙發', children: [], image: '/images/product-01.jpg', imageAlt: '淺色三人布沙發' },
      { id: 'category-l-shaped-sofas', slug: 'l-shaped-sofas', name: 'L 型沙發', children: [], image: '/images/product-02.jpg', imageAlt: '霧灰 L 型轉角沙發' },
    ],
  },
  {
    id: 'category-tables',
    slug: 'tables',
    name: '桌子',
    image: '/images/product-05.jpg',
    imageAlt: '明亮用餐空間中的木製餐桌',
    children: [
      { id: 'category-dining-sets', slug: 'dining-sets', name: '餐桌椅組', children: [], image: '/images/product-05.jpg', imageAlt: '北歐橡木餐桌椅組' },
      { id: 'category-coffee-tables', slug: 'coffee-tables', name: '茶几', children: [], image: '/images/product-07.jpg', imageAlt: '胡桃木茶几' },
      { id: 'category-desks', slug: 'desks', name: '書桌', children: [], image: '/images/product-13.jpg', imageAlt: '胡桃木書桌' },
    ],
  },
  {
    id: 'category-chairs',
    slug: 'chairs',
    name: '椅子',
    image: '/images/product-06.jpg',
    imageAlt: '實木餐椅',
    children: [
      { id: 'category-lounge-chairs', slug: 'lounge-chairs', name: '休閒椅', children: [], image: '/images/product-04.jpg', imageAlt: '米白色單人休閒椅' },
      { id: 'category-dining-chairs', slug: 'dining-chairs', name: '餐椅', children: [], image: '/images/product-06.jpg', imageAlt: '復古實木餐椅' },
    ],
  },
  {
    id: 'category-beds',
    slug: 'beds',
    name: '床具',
    image: '/images/product-10.jpg',
    imageAlt: '淺色臥室中的實木床架',
    children: [{ id: 'category-bed-frames', slug: 'bed-frames', name: '床架', children: [], image: '/images/product-10.jpg', imageAlt: '日式實木平台床架' }],
  },
  {
    id: 'category-storage',
    slug: 'storage',
    name: '收納家具',
    image: '/images/product-11.jpg',
    imageAlt: '臥室中的木質衣櫃',
    children: [
      { id: 'category-sideboards', slug: 'sideboards', name: '餐邊櫃', children: [], image: '/images/product-08.jpg', imageAlt: '橡木餐邊櫃' },
      { id: 'category-wardrobes', slug: 'wardrobes', name: '衣櫃', children: [], image: '/images/product-11.jpg', imageAlt: '木質衣櫃' },
      { id: 'category-nightstands', slug: 'nightstands', name: '床頭櫃', children: [], image: '/images/product-12.jpg', imageAlt: '橡木單抽床頭櫃' },
      { id: 'category-bookcases', slug: 'bookcases', name: '書櫃', children: [], image: '/images/product-14.jpg', imageAlt: '開放式實木書櫃' },
    ],
  },
  {
    id: 'category-lighting',
    slug: 'lighting',
    name: '燈具',
    image: '/images/product-09.jpg',
    imageAlt: '客廳中的弧形立燈',
    children: [{ id: 'category-floor-lamps', slug: 'floor-lamps', name: '立燈', children: [], image: '/images/product-09.jpg', imageAlt: '弧形立燈' }],
  },
];

export function getCategoryById(categoryId: string): CategoryNode | undefined {
  const visit = (nodes: CategoryNode[]): CategoryNode | undefined => {
    for (const node of nodes) {
      if (node.id === categoryId) return node;
      const match = visit(node.children);
      if (match) return match;
    }
    return undefined;
  };

  return visit(CATEGORY_TREE);
}

export function getCategoryByPath(categoryPath: string[]): CategoryNode | undefined {
  let nodes = CATEGORY_TREE;
  let current: CategoryNode | undefined;

  for (const slug of categoryPath) {
    current = nodes.find((node) => node.slug === slug);
    if (!current) return undefined;
    nodes = current.children;
  }

  return current;
}
