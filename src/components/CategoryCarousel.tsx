import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import ProductCard from './ProductCard';
import type { Product } from '@/types/product';
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselPrevious,
  CarouselNext,
} from '@/components/ui/carousel';
import Autoplay from 'embla-carousel-autoplay';
import { useRef } from 'react';

interface CategoryCarouselProps {
  category: string;
  label: string;
}

export default function CategoryCarousel({ category, label }: CategoryCarouselProps) {
  const autoplayPlugin = useRef(
    Autoplay({ delay: 3000, stopOnInteraction: true, stopOnMouseEnter: true })
  );

  const { data: products, isLoading } = useQuery({
    queryKey: ['category-products', category],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('category', category)
        .eq('in_stock', true)
        .order('featured', { ascending: false })
        .limit(12);

      if (error) throw error;
      return data as Product[];
    },
  });

  if (isLoading) {
    return (
      <div>
        <div className="flex items-center justify-between mb-6">
          <div className="h-8 w-48 bg-secondary rounded-lg animate-pulse" />
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="aspect-square rounded-2xl bg-secondary animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (!products || products.length === 0) return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="font-display text-2xl md:text-3xl font-bold text-foreground">{label}</h3>
        <Link
          to={`/shop?category=${category}`}
          className="font-body text-sm font-medium text-primary hover:text-primary/80 transition-colors flex items-center gap-1"
        >
          View All <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <Carousel
        opts={{ align: 'start', loop: true }}
        plugins={[autoplayPlugin.current]}
        className="w-full"
      >
        <CarouselContent className="-ml-3">
          {products.map((product) => (
            <CarouselItem key={product.id} className="pl-3 basis-1/2 md:basis-1/3 lg:basis-1/4">
              <ProductCard product={product} />
            </CarouselItem>
          ))}
        </CarouselContent>
        <CarouselPrevious className="hidden md:flex -left-4 bg-card/80 backdrop-blur border-border/50 hover:bg-primary hover:text-primary-foreground" />
        <CarouselNext className="hidden md:flex -right-4 bg-card/80 backdrop-blur border-border/50 hover:bg-primary hover:text-primary-foreground" />
      </Carousel>
    </div>
  );
}
