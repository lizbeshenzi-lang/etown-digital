import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Search, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { formatPrice } from '@/types/product';
import type { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { seedProductsFromCsv } from '@/lib/seedProductsFromCsv';

interface SearchAutocompleteProps {
  className?: string;
  onClose?: () => void;
}

export default function SearchAutocomplete({ className, onClose }: SearchAutocompleteProps) {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);

  type SearchProduct = Pick<Product, 'id' | 'name' | 'price' | 'image_url' | 'category'>;

  const fetchAllSearchProducts = async (): Promise<SearchProduct[]> => {
    const all: SearchProduct[] = [];
    const pageSize = 1000;
    let from = 0;
    while (true) {
      const { data, error } = await supabase
        .from('products')
        .select('id, name, price, image_url, category')
        .eq('in_stock', true)
        .range(from, from + pageSize - 1);
      if (error) throw error;
      if (!data || data.length === 0) break;
      all.push(...(data as SearchProduct[]));
      if (data.length < pageSize) break;
      from += pageSize;
    }
    return all;
  };

  const { data: products } = useQuery({
    queryKey: ['all-products-search'],
    queryFn: async () => {
      const initial = await fetchAllSearchProducts();
      if (initial.length > 0) {
        seedProductsFromCsv().catch(() => {});
        return initial;
      }

      await seedProductsFromCsv();
      return fetchAllSearchProducts();
    },
    staleTime: 5 * 60 * 1000,
  });

  const suggestions = query.length >= 2
    ? (products || [])
        .filter(p => p.name.toLowerCase().includes(query.toLowerCase()))
        .slice(0, 8)
    : [];

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleSelect = (id: number) => {
    setIsOpen(false);
    setQuery('');
    onClose?.();
    navigate(`/product/${id}`);
  };

  return (
    <div ref={ref} className={cn("relative", className)}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search products..."
          value={query}
          onChange={(e) => { setQuery(e.target.value); setIsOpen(true); }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10 h-12 rounded-full bg-secondary border-border"
        />
        {query && (
          <button
            onClick={() => { setQuery(''); setIsOpen(false); }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50 max-h-96 overflow-y-auto">
          {suggestions.map(product => (
            <button
              key={product.id}
              onClick={() => handleSelect(product.id)}
              className="w-full flex items-center gap-3 p-3 hover:bg-secondary/50 transition-colors text-left"
            >
              <img
                src={product.image_url}
                alt=""
                className="w-10 h-10 rounded-lg object-contain bg-secondary flex-shrink-0"
              />
              <div className="min-w-0 flex-1">
                <p className="text-sm text-foreground line-clamp-1">{product.name}</p>
                <p className="text-xs text-primary font-semibold">{formatPrice(product.price)}</p>
              </div>
            </button>
          ))}
        </div>
      )}

      {isOpen && query.length >= 2 && suggestions.length === 0 && (
        <div className="absolute top-full mt-2 left-0 right-0 bg-card border border-border rounded-2xl shadow-2xl p-4 text-center text-sm text-muted-foreground z-50">
          No products found
        </div>
      )}
    </div>
  );
}
