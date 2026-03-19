import { supabase } from '@/integrations/supabase/client';

type SeedProduct = {
  id: number;
  name: string;
  price: number;
  original_price: number | null;
  category: string;
  description: string | null;
  image_url: string;
  all_images: string;
  featured: boolean;
  in_stock: boolean;
  created_at: string;
  updated_at: string;
};

type NewProduct = {
  name: string;
  price: number;
  original_price: number | null;
  category: string;
  description: string | null;
  image_url: string;
  all_images: string;
  featured: boolean;
  in_stock: boolean;
};

let seedPromise: Promise<number> | null = null;

const toNullable = (value?: string | null) => {
  const trimmed = (value ?? '').trim();
  return trimmed === '' ? null : trimmed;
};

/** Parse KSh price strings like "KSh 10,500.00" or "KSh29,000.00 Add to cart..." */
const parseKshPrice = (raw: string): number | null => {
  if (!raw) return null;
  const match = raw.match(/KSh\s*([\d,]+(?:\.\d+)?)/i);
  if (!match) return null;
  const num = Number(match[1].replace(/,/g, ''));
  return Number.isFinite(num) && num > 0 ? num : null;
};

const parseCsvLine = (line: string, delimiter = ';'): string[] => {
  const fields: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
      continue;
    }

    if (char === delimiter && !inQuotes) {
      fields.push(current);
      current = '';
      continue;
    }

    current += char;
  }

  fields.push(current);
  return fields;
};

const parseOriginalCsv = (csvContent: string): SeedProduct[] => {
  const lines = csvContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines
    .slice(1)
    .map((line) => {
      const fields = parseCsvLine(line, ';');
      return {
        id: Number(fields[0]),
        name: fields[1] ?? '',
        price: Number(fields[2]),
        original_price: toNullable(fields[3]) ? Number(fields[3]) : null,
        category: fields[4] ?? '',
        description: toNullable(fields[5]),
        image_url: toNullable(fields[6]) ?? '',
        all_images: toNullable(fields[7]) ?? '',
        featured: (fields[8] ?? '').toLowerCase() === 'true',
        in_stock: (fields[9] ?? '').toLowerCase() === 'true',
        created_at: toNullable(fields[10]) ?? new Date().toISOString(),
        updated_at: toNullable(fields[11]) ?? new Date().toISOString(),
      };
    })
    .filter((product) => Number.isFinite(product.id) && !!product.name && Number.isFinite(product.price));
};

/** Parse new comma-delimited CSVs */
const parseNewCsv = (csvContent: string): NewProduct[] => {
  const lines = csvContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  return lines
    .slice(1)
    .map((line) => {
      const fields = parseCsvLine(line, ',');
      const name = (fields[0] ?? '').trim();
      const price = parseKshPrice(fields[1] ?? '');
      const originalPrice = parseKshPrice(fields[2] ?? '');
      const categorySlug = (fields[4] ?? '').trim();
      const imageUrl = (fields[5] ?? '').trim();

      if (!name || !price || !categorySlug) return null;

      return {
        name,
        price,
        original_price: originalPrice,
        category: categorySlug,
        description: null,
        image_url: imageUrl,
        all_images: imageUrl,
        featured: false,
        in_stock: true,
      };
    })
    .filter((p): p is NewProduct => p !== null);
};

const importChunked = async <T extends Record<string, unknown>>(
  products: T[],
  mode: 'upsert' | 'insert',
  chunkSize = 150
): Promise<number> => {
  let imported = 0;
  for (let i = 0; i < products.length; i += chunkSize) {
    const chunk = products.slice(i, i + chunkSize);
    const { error } = await supabase.functions.invoke('import-products', {
      body: { products: chunk, mode },
    });
    if (error) throw error;
    imported += chunk.length;
  }
  return imported;
};

/** Seed original CSV (when DB is empty) */
export const seedOriginalProducts = async (): Promise<number> => {
  const res = await fetch('/products-export.csv', { cache: 'no-store' });
  if (!res.ok) return 0;
  const products = parseOriginalCsv(await res.text());
  if (products.length === 0) return 0;
  return importChunked(products, 'upsert');
};

/** Seed new partner CSVs (when new categories are missing) */
export const seedNewProducts = async (): Promise<number> => {
  const newCsvFiles = [
    '/mugisec_products.csv',
    '/realmer_products.csv',
    '/shoptech_products.csv',
    '/ryanandtroy_products.csv',
  ];

  let total = 0;
  for (const csvPath of newCsvFiles) {
    try {
      const res = await fetch(csvPath, { cache: 'no-store' });
      if (!res.ok) continue;
      const products = parseNewCsv(await res.text());
      if (products.length > 0) {
        total += await importChunked(products, 'insert');
      }
    } catch (e) {
      console.warn(`Failed to import ${csvPath}:`, e);
    }
  }
  return total;
};

export const seedProductsFromCsv = async () => {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    let total = 0;

    // Check if original products exist
    const { count: totalCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true });

    if (!totalCount || totalCount === 0) {
      total += await seedOriginalProducts();
    }

    // Check if new-category products exist
    const { count: newCount } = await supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .in('category', ['cctv-camera', 'vlogs', 'apple-products']);

    if (!newCount || newCount === 0) {
      total += await seedNewProducts();
    }

    return total;
  })().catch((error) => {
    seedPromise = null;
    throw error;
  });

  return seedPromise;
};
