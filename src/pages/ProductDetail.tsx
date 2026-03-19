import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { ArrowLeft, ShoppingCart, MessageCircle, CheckCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import type { Product } from '@/types/product';
import { formatPrice, getCategoryLabel } from '@/types/product';

export default function ProductDetail() {
  const { id } = useParams();
  const { addItem } = useCart();

  const { data: product, isLoading } = useQuery({
    queryKey: ['product', id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('products')
        .select('*')
        .eq('id', Number(id))
        .single();
      if (error) throw error;
      return data as Product;
    },
    enabled: !!id,
  });

  if (isLoading) {
    return (
      <div className="min-h-screen pt-20">
        <div className="container mx-auto px-4 py-8">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="aspect-square rounded-2xl bg-secondary animate-pulse" />
            <div className="space-y-4">
              <div className="h-8 w-3/4 bg-secondary rounded animate-pulse" />
              <div className="h-6 w-1/4 bg-secondary rounded animate-pulse" />
              <div className="h-20 bg-secondary rounded animate-pulse" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <p className="text-muted-foreground">Product not found</p>
      </div>
    );
  }

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  const handleWhatsApp = () => {
    const msg = `Hi! I'm interested in:\n\n*${product.name}*\nPrice: ${formatPrice(product.price)}\n\nPlease share more details!`;
    window.open(`https://wa.me/254700000000?text=${encodeURIComponent(msg)}`, '_blank');
  };

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-8">
          <Link to="/shop" className="hover:text-primary transition-colors flex items-center gap-1">
            <ArrowLeft className="h-4 w-4" />
            Back to Shop
          </Link>
          <span>/</span>
          <Link to={`/shop?category=${product.category}`} className="hover:text-primary transition-colors">
            {getCategoryLabel(product.category)}
          </Link>
        </div>

        <div className="grid md:grid-cols-2 gap-12">
          {/* Image */}
          <div className="relative rounded-3xl overflow-hidden bg-secondary/50 border border-border/50 p-8">
            {discount > 0 && (
              <span className="absolute top-4 left-4 px-3 py-1 bg-destructive text-destructive-foreground text-sm font-bold rounded-full z-10">
                -{discount}% OFF
              </span>
            )}
            <img
              src={product.image_url}
              alt={product.name}
              className="w-full h-full object-contain max-h-[500px]"
            />
          </div>

          {/* Details */}
          <div className="flex flex-col">
            <span className="text-primary font-body text-sm font-semibold tracking-wider uppercase mb-2">
              {getCategoryLabel(product.category)}
            </span>

            <h1 className="font-display text-3xl md:text-4xl font-bold leading-tight mb-6">
              {product.name}
            </h1>

            <div className="flex items-baseline gap-4 mb-6">
              <span className="text-3xl font-bold text-primary font-body">{formatPrice(product.price)}</span>
              {product.original_price && (
                <span className="text-xl text-muted-foreground line-through font-body">{formatPrice(product.original_price)}</span>
              )}
            </div>

            {/* Stock status */}
            <div className="flex items-center gap-2 mb-8 text-sm">
              <CheckCircle className="h-4 w-4 text-green-500" />
              <span className="text-green-500 font-medium">In Stock</span>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <Button
                size="lg"
                className="h-14 px-8 rounded-full text-base font-semibold flex-1"
                onClick={() => addItem(product)}
              >
                <ShoppingCart className="mr-2 h-5 w-5" />
                Add to Cart
              </Button>
              <Button
                size="lg"
                variant="outline"
                className="h-14 px-8 rounded-full text-base font-semibold border-green-600 text-green-500 hover:bg-green-600/10"
                onClick={handleWhatsApp}
              >
                <MessageCircle className="mr-2 h-5 w-5" />
                Ask on WhatsApp
              </Button>
            </div>

            {product.description && (
              <div className="border-t border-border pt-6">
                <h3 className="font-display text-lg font-bold mb-3">Description</h3>
                <p className="text-muted-foreground font-body leading-relaxed">{product.description}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
