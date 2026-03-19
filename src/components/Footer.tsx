import { Link } from 'react-router-dom';
import { MessageCircle, Mail, MapPin, Phone } from 'lucide-react';
import etownLogo from '@/assets/etown-logo.jpeg';

export default function Footer() {
  return (
    <footer className="border-t border-border bg-card/50">
      <div className="container mx-auto px-4 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link to="/" className="flex items-center gap-3 mb-4">
              <img src={etownLogo} alt="eTown Digital" className="h-10 w-10 rounded-lg object-cover" />
              <span className="font-display text-xl font-bold">
                eTown <span className="text-primary">Digital</span>
              </span>
            </Link>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Premium electronics & gadgets store. Delivering quality tech across Kenya since day one.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground mb-4">Quick Links</h4>
            <ul className="space-y-2">
              {[{ to: '/shop', label: 'All Products' }, { to: '/shop?category=apple-store', label: 'Apple Store' }, { to: '/shop?category=laptops', label: 'Laptops' }, { to: '/blog', label: 'Blog' }].map(l => (
                <li key={l.to}>
                  <Link to={l.to} className="text-sm text-muted-foreground hover:text-primary transition-colors">{l.label}</Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground mb-4">Categories</h4>
            <ul className="space-y-2">
              {['Phones & Tablets', 'Audio Devices', 'Gaming', 'Wearables'].map(c => (
                <li key={c}>
                  <span className="text-sm text-muted-foreground">{c}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display text-sm font-bold uppercase tracking-wider text-foreground mb-4">Contact Us</h4>
            <ul className="space-y-3">
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <MessageCircle className="h-4 w-4 text-green-500" />
                WhatsApp Order
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4 text-primary" />
                info@etown.digital
              </li>
              <li className="flex items-center gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 text-primary" />
                Nairobi, Kenya
              </li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border mt-12 pt-6 text-center">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} eTown Digital Solutions. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
