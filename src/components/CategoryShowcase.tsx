import { Link } from 'react-router-dom';
import {
  Smartphone, Laptop, Headphones, Watch, Tv, Gamepad2, Camera,
  Server, HardDrive, Monitor, Wifi, Printer, ShieldCheck, BriefcaseBusiness,
  Wrench, Projector, Cpu, Package, Apple, Cuboid
} from 'lucide-react';
import AnimatedSection from './AnimatedSection';
import CategoryCarousel from './CategoryCarousel';

const categories = [
  { slug: 'phones-and-tablets', label: 'Phones & Tablets', icon: Smartphone },
  { slug: 'laptops', label: 'Laptops', icon: Laptop },
  { slug: 'apple-store', label: 'Apple Store', icon: Apple },
  { slug: 'audio-devices', label: 'Audio', icon: Headphones },
  { slug: 'wearables', label: 'Wearables', icon: Watch },
  { slug: 'tvs-and-accessories', label: 'TVs', icon: Tv },
  { slug: 'gaming-essentials', label: 'Gaming', icon: Gamepad2 },
  { slug: 'cameras-and-photography', label: 'Cameras', icon: Camera },
  { slug: 'monitors-and-accessories', label: 'Monitors', icon: Monitor },
  { slug: 'desktops', label: 'Desktops', icon: Cpu },
  { slug: 'all-in-ones', label: 'All-in-Ones', icon: Cuboid },
  { slug: 'networking-and-smart-home', label: 'Networking', icon: Wifi },
  { slug: 'storage-devices', label: 'Storage', icon: HardDrive },
  { slug: 'office-electronics', label: 'Office', icon: Printer },
  { slug: 'servers-and-accessories', label: 'Servers', icon: Server },
  { slug: 'projectors-and-accessories', label: 'Projectors', icon: Projector },
  { slug: 'home-entertainment', label: 'Home Entertainment', icon: Tv },
  { slug: 'laptop-bags', label: 'Laptop Bags', icon: BriefcaseBusiness },
  { slug: 'accessories-for-smartphones', label: 'Phone Accessories', icon: ShieldCheck },
  { slug: 'accessories-for-laptops-and-desktops', label: 'Laptop Accessories', icon: Package },
  { slug: 'laptop-parts-and-maintenance', label: 'Laptop Parts', icon: Wrench },
  { slug: 'phone-parts-and-maintenance', label: 'Phone Parts', icon: Wrench },
];

// Top categories to feature with carousels
const featuredCategories = [
  'phones-and-tablets',
  'laptops',
  'apple-store',
  'tvs-and-accessories',
  'gaming-essentials',
  'cameras-and-photography',
  'audio-devices',
  'wearables',
];

export default function CategoryShowcase() {
  return (
    <section className="py-24 bg-card/30">
      <div className="container mx-auto px-4">
        <AnimatedSection>
          <div className="text-center mb-16">
            <p className="text-primary font-body text-sm font-semibold tracking-[0.3em] uppercase mb-3">Browse</p>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground">Shop by Category</h2>
          </div>
        </AnimatedSection>

        {/* Category grid */}
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3 mb-20">
          {categories.map((cat, i) => (
            <AnimatedSection key={cat.slug} delay={i * 40}>
              <Link
                to={`/shop?category=${cat.slug}`}
                className="group flex flex-col items-center gap-3 p-4 rounded-2xl bg-secondary/50 border border-border/50 hover:border-primary/30 hover:bg-primary/5 transition-all duration-300"
              >
                <div className="p-3 rounded-xl bg-primary/10 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                  <cat.icon className="h-5 w-5" />
                </div>
                <span className="font-body text-xs font-medium text-foreground text-center leading-tight">{cat.label}</span>
              </Link>
            </AnimatedSection>
          ))}
        </div>

        {/* Featured category carousels */}
        <div className="space-y-16">
          {featuredCategories.map((slug, i) => {
            const cat = categories.find(c => c.slug === slug);
            if (!cat) return null;
            return (
              <AnimatedSection key={slug} delay={i * 100}>
                <CategoryCarousel category={slug} label={cat.label} />
              </AnimatedSection>
            );
          })}
        </div>
      </div>
    </section>
  );
}
