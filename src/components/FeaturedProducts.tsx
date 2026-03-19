import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import ProductCard from './ProductCard';
import AnimatedSection from './AnimatedSection';
import type { Product } from '@/types/product';
import { seedProductsFromCsv } from '@/lib/seedProductsFromCsv';

export default function FeaturedProducts() {
  const { data: products, isLoading } = useQuery({
    queryKey: ['featured-products'],
    queryFn: async () => {
      const initial = await supabase
        .from('products')
        .select('*')
        .eq('featured', true)
        .eq('in_stock', true)
        .limit(8);

      if (initial.error) throw initial.error;
      if (initial.data && initial.data.length > 0) {
        // Trigger new CSV seeding in background
        seedProductsFromCsv().catch(() => {});
        return initial.data as Product[];
      }

      await seedProductsFromCsv();

      const retry = await supabase
        .from('products')
        .select('*')
        .eq('featured', true)
        .eq('in_stock', true)
        .limit(8);

      if (retry.error) throw retry.error;
      return retry.data as Product[];
    },
  });

  if (isLoading) {
    return (
      <section className="py-24">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square rounded-2xl bg-secondary animate-pulse" />
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-24">
      <div className="container mx-auto px-4">
        <AnimatedSection>
          <div className="text-center mb-16">
            <p className="text-primary font-body text-sm font-semibold tracking-[0.3em] uppercase mb-3">Curated Selection</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">Featured Products</h2>
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {products?.map((product, i) => (
            <AnimatedSection key={product.id} delay={i * 100}>
              <ProductCard product={product} featured={i < 2} />
            </AnimatedSection>
          ))}
        </div>
      </div>
    </section>
  );
}
