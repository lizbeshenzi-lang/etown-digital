import { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Filter, X, ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ProductCard from '@/components/ProductCard';
import AnimatedSection from '@/components/AnimatedSection';
import SearchAutocomplete from '@/components/SearchAutocomplete';
import type { Product } from '@/types/product';
import { getCategoryLabel } from '@/types/product';
import { seedProductsFromCsv } from '@/lib/seedProductsFromCsv';

const PAGE_SIZE = 24;

export default function Shop() {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeCategory = searchParams.get('category') || '';
  const [search, setSearch] = useState('');
  const [showFilters, setShowFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const loaderRef = useRef<HTMLDivElement>(null);

  const fetchAllProducts = async (): Promise<Product[]> => {
    const all: Product[] = [];
    const pageSize = 1000;
    let from = 0;
    while (true) {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('in_stock', true)
        .order('featured', { ascending: false })
        .range(from, from + pageSize - 1);
      if (error) throw error;
      if (!data || data.length === 0) break;
      all.push(...(data as Product[]));
      if (data.length < pageSize) break;
      from += pageSize;
    }
    return all;
  };

  const { data: products, isLoading } = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const initial = await fetchAllProducts();
      if (initial.length > 0) {
        // Trigger seeding of new CSVs in background if needed
        seedProductsFromCsv().catch(() => {});
        return initial;
      }

      await seedProductsFromCsv();
      return fetchAllProducts();
    },
  });

  const categories = useMemo(() => {
    if (!products) return [];
    const cats = [...new Set(products.map(p => p.category))];
    return cats.sort();
  }, [products]);

  const filtered = useMemo(() => {
    if (!products) return [];
    let result = products;
    if (activeCategory) {
      result = result.filter(p => p.category === activeCategory);
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(p => p.name.toLowerCase().includes(q));
    }
    return result;
  }, [products, activeCategory, search]);

  // Reset visible count when filters change
  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
  }, [activeCategory, search]);

  const visibleProducts = useMemo(() => filtered.slice(0, visibleCount), [filtered, visibleCount]);
  const hasMore = visibleCount < filtered.length;

  // Infinite scroll observer
  const handleObserver = useCallback((entries: IntersectionObserverEntry[]) => {
    const [entry] = entries;
    if (entry.isIntersecting && hasMore) {
      setVisibleCount(prev => Math.min(prev + PAGE_SIZE, filtered.length));
    }
  }, [hasMore, filtered.length]);

  useEffect(() => {
    const observer = new IntersectionObserver(handleObserver, {
      rootMargin: '200px',
    });
    if (loaderRef.current) observer.observe(loaderRef.current);
    return () => observer.disconnect();
  }, [handleObserver]);

  const setCategory = (cat: string) => {
    if (cat) {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <AnimatedSection>
          <div className="mb-8">
            <h1 className="font-display text-4xl md:text-5xl font-bold mb-2">
              {activeCategory ? getCategoryLabel(activeCategory) : 'All Products'}
            </h1>
            <p className="text-muted-foreground font-body">
              {filtered.length} products available
            </p>
          </div>
        </AnimatedSection>

        {/* Search & Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-8">
          <SearchAutocomplete className="flex-1" />
          <Button
            variant="outline"
            className="h-12 rounded-full sm:hidden"
            onClick={() => setShowFilters(!showFilters)}
          >
            <Filter className="mr-2 h-4 w-4" />
            Filters
          </Button>
        </div>

        {/* Category pills */}
        <div className={`flex flex-wrap gap-2 mb-8 ${!showFilters ? 'hidden sm:flex' : 'flex'}`}>
          <Button
            variant={!activeCategory ? 'default' : 'outline'}
            size="sm"
            className="rounded-full"
            onClick={() => setCategory('')}
          >
            All
          </Button>
          {categories.map(cat => (
            <Button
              key={cat}
              variant={activeCategory === cat ? 'default' : 'outline'}
              size="sm"
              className="rounded-full"
              onClick={() => setCategory(cat)}
            >
              {getCategoryLabel(cat)}
              {activeCategory === cat && (
                <X className="ml-1 h-3 w-3" onClick={(e) => { e.stopPropagation(); setCategory(''); }} />
              )}
            </Button>
          ))}
        </div>

        {/* Products Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-secondary animate-pulse" />
            ))}
          </div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
              {visibleProducts.map((product, i) => (
                <AnimatedSection key={product.id} delay={Math.min(i * 50, 400)}>
                  <ProductCard product={product} />
                </AnimatedSection>
              ))}
            </div>

            {/* Infinite scroll trigger */}
            {hasMore && (
              <div ref={loaderRef} className="flex justify-center py-12">
                <div className="flex items-center gap-3 text-muted-foreground">
                  <div className="h-5 w-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-sm font-body">Loading more products...</span>
                </div>
              </div>
            )}

            {!hasMore && filtered.length > PAGE_SIZE && (
              <p className="text-center text-sm text-muted-foreground py-8 font-body">
                Showing all {filtered.length} products
              </p>
            )}
          </>
        )}

        {filtered.length === 0 && !isLoading && (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-xl mb-2">No products found</p>
            <p className="text-sm">Try adjusting your search or filters</p>
          </div>
        )}

        {/* Back to top */}
        <BackToTop />
      </div>
    </div>
  );
}

function BackToTop() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const onScroll = () => setShow(window.scrollY > 600);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!show) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      className="fixed bottom-6 right-6 z-40 h-12 w-12 rounded-full bg-primary text-primary-foreground shadow-lg hover:bg-primary/90 transition-all flex items-center justify-center animate-fade-in"
      aria-label="Back to top"
    >
      <ArrowUp className="h-5 w-5" />
    </button>
  );
}
