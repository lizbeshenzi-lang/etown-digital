import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import AnimatedSection from '@/components/AnimatedSection';
import type { BlogPost } from '@/types/product';
import { Calendar } from 'lucide-react';

export default function Blog() {
  const { data: posts, isLoading } = useQuery({
    queryKey: ['blog-posts'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('blog_posts')
        .select('*')
        .eq('published', true)
        .order('created_at', { ascending: false });
      if (error) throw error;
      return data as BlogPost[];
    },
  });

  return (
    <div className="min-h-screen pt-20">
      <div className="container mx-auto px-4 py-8">
        <AnimatedSection>
          <div className="text-center mb-16">
            <p className="text-primary font-body text-sm font-semibold tracking-[0.3em] uppercase mb-3">Insights</p>
            <h1 className="font-display text-4xl md:text-5xl font-bold">Our Blog</h1>
            <p className="text-muted-foreground mt-4 max-w-lg mx-auto">
              Tech tips, product reviews, and digital lifestyle guides
            </p>
          </div>
        </AnimatedSection>

        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="rounded-2xl bg-secondary animate-pulse h-80" />
            ))}
          </div>
        ) : posts && posts.length > 0 ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {posts.map((post, i) => (
              <AnimatedSection key={post.id} delay={i * 100}>
                <Link
                  to={`/blog/${post.slug}`}
                  className="group block rounded-2xl overflow-hidden bg-card border border-border/50 hover:border-primary/30 transition-all duration-300"
                >
                  {post.featured_image && (
                    <div className="aspect-video overflow-hidden bg-secondary">
                      <img
                        src={post.featured_image}
                        alt={post.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  )}
                  <div className="p-6">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                      <Calendar className="h-3 w-3" />
                      {new Date(post.created_at).toLocaleDateString('en-KE', { year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                    <h2 className="font-display text-xl font-bold mb-2 group-hover:text-primary transition-colors">{post.title}</h2>
                    <p className="text-sm text-muted-foreground line-clamp-3">{post.excerpt}</p>
                  </div>
                </Link>
              </AnimatedSection>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            <p className="text-xl mb-2">No blog posts yet</p>
            <p className="text-sm">Check back soon for tech insights and reviews</p>
          </div>
        )}
      </div>
    </div>
  );
}
