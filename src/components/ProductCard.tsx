import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCart } from '@/contexts/CartContext';
import type { Product } from '@/types/product';
import { formatPrice } from '@/types/product';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  featured?: boolean;
}

export default function ProductCard({ product, featured }: ProductCardProps) {
  const { addItem } = useCart();
  const [imgLoaded, setImgLoaded] = useState(false);
  const [imgError, setImgError] = useState(false);

  const discount = product.original_price
    ? Math.round(((product.original_price - product.price) / product.original_price) * 100)
    : 0;

  return (
    <div className={cn(
      "group relative rounded-2xl overflow-hidden bg-card border border-border/50 transition-all duration-500 hover:border-primary/30 hover:shadow-[0_0_30px_hsl(239_84%_67%_/_0.1)]",
      featured && "md:col-span-2 md:row-span-2"
    )}>
      {/* Image */}
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-secondary">
        {!imgLoaded && !imgError && (
          <div className="absolute inset-0 bg-secondary animate-pulse" />
        )}
        <img
          src={product.image_url}
          alt={product.name}
          loading="lazy"
          onLoad={() => setImgLoaded(true)}
          onError={() => setImgError(true)}
          className={cn(
            "w-full h-full object-contain p-4 transition-transform duration-700 group-hover:scale-110",
            !imgLoaded && "opacity-0"
          )}
        />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-2">
          {discount > 0 && (
            <span className="px-2 py-1 bg-destructive text-destructive-foreground text-xs font-bold rounded-full">
              -{discount}%
            </span>
          )}
          {product.featured && (
            <span className="px-2 py-1 bg-primary text-primary-foreground text-xs font-bold rounded-full">
              Featured
            </span>
          )}
        </div>

        {/* Quick actions overlay */}
        <div className="absolute inset-0 bg-background/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center gap-3">
          <Button
            size="icon"
            className="h-10 w-10 rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
            onClick={(e) => { e.preventDefault(); addItem(product); }}
          >
            <ShoppingCart className="h-4 w-4" />
          </Button>
          <Link to={`/product/${product.id}`} onClick={(e) => e.stopPropagation()}>
            <Button size="icon" variant="outline" className="h-10 w-10 rounded-full border-border hover:bg-secondary">
              <Eye className="h-4 w-4" />
            </Button>
          </Link>
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        <Link to={`/product/${product.id}`}>
          <h3 className="font-body text-sm font-medium text-foreground line-clamp-2 leading-snug mb-2 group-hover:text-primary transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="flex items-center gap-2">
          <span className="font-body text-base font-bold text-primary">
            {formatPrice(product.price)}
          </span>
          {product.original_price && (
            <span className="font-body text-sm text-muted-foreground line-through">
              {formatPrice(product.original_price)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
