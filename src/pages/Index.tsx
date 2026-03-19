import Hero from '@/components/Hero';
import FeaturedProducts from '@/components/FeaturedProducts';
import CategoryShowcase from '@/components/CategoryShowcase';
import AnimatedSection from '@/components/AnimatedSection';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

const Index = () => {
  return (
    <>
      <Hero />
      <FeaturedProducts />
      <CategoryShowcase />

      {/* CTA Banner */}
      <section className="py-24">
        <div className="container mx-auto px-4">
          <AnimatedSection>
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/20 via-background to-purple-900/20 border border-primary/20 p-12 md:p-20 text-center">
              <div className="absolute top-0 right-0 w-64 h-64 bg-primary/10 rounded-full blur-[80px]" />
              <h2 className="font-display text-4xl md:text-5xl font-bold mb-4 relative z-10">
                Ready to <span className="text-gradient">Upgrade</span>?
              </h2>
              <p className="font-body text-muted-foreground text-lg max-w-lg mx-auto mb-8 relative z-10">
                Browse our full catalog of 650+ products and order directly via WhatsApp.
              </p>
              <Link to="/shop" className="relative z-10">
                <Button size="lg" className="h-14 px-8 rounded-full text-base font-semibold">
                  View All Products <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </AnimatedSection>
        </div>
      </section>
    </>
  );
};

export default Index;
