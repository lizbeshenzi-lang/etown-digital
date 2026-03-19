export interface Product {
  id: number;
  name: string;
  price: number;
  original_price: number | null;
  category: string;
  description: string;
  image_url: string;
  all_images: string;
  featured: boolean;
  in_stock: boolean;
  created_at: string;
  updated_at: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image: string;
  published: boolean;
  author_id: string | null;
  created_at: string;
  updated_at: string;
}

export const CATEGORIES: Record<string, string> = {
  'phones-and-tablets': 'Phones & Tablets',
  'phones-tablets': 'Phones & Tablets',
  'tablets': 'Tablets',
  'storage-devices': 'Storage Devices',
  'storage': 'Storage',
  'home-entertainment': 'Home Entertainment',
  'apple-store': 'Apple Store',
  'apple-products': 'Apple Products',
  'audio-devices': 'Audio Devices',
  'cameras-and-photography': 'Cameras & Photography',
  'cameras': 'Cameras',
  'desktops': 'Desktops',
  'computers': 'Computers',
  'gaming-essentials': 'Gaming Essentials',
  'laptop-bags': 'Laptop Bags',
  'laptop-parts-and-maintenance': 'Laptop Parts',
  'laptops': 'Laptops',
  'monitors-and-accessories': 'Monitors',
  'networking-and-smart-home': 'Networking & Smart Home',
  'networking': 'Networking',
  'office-electronics': 'Office Electronics',
  'phone-parts-and-maintenance': 'Phone Parts',
  'projectors-and-accessories': 'Projectors',
  'servers-and-accessories': 'Servers',
  'tvs-and-accessories': 'TVs & Accessories',
  'wearables': 'Wearables',
  'accessories-for-laptops-and-desktops': 'Laptop Accessories',
  'accessories-for-smartphones': 'Phone Accessories',
  'laptop-accessories': 'Laptop Accessories',
  'accessories': 'Accessories',
  'all-in-ones': 'All-in-Ones',
  'cctv-camera': 'CCTV Cameras',
  'printers': 'Printers',
  'vlogs': 'Vlogs & Content Creation',
  'miscellaneous': 'Miscellaneous',
};

export function formatPrice(price: number): string {
  return `KSH ${price.toLocaleString('en-KE', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`;
}

export function getCategoryLabel(slug: string): string {
  return CATEGORIES[slug] || slug.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}
