import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }

  try {
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");

    if (!supabaseUrl || !serviceRoleKey) {
      throw new Error("Missing backend credentials");
    }

    const payload = await req.json().catch(() => ({}));
    const incoming = Array.isArray(payload?.products) ? payload.products : [];
    const mode = payload?.mode || "upsert"; // "upsert" (has id) or "insert" (no id)

    if (incoming.length === 0) {
      return new Response(JSON.stringify({ imported: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (incoming.length > 200) {
      return new Response(JSON.stringify({ error: "Max 200 products per request" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const adminClient = createClient(supabaseUrl, serviceRoleKey);

    if (mode === "insert") {
      // Insert without id - let DB auto-generate
      const products = incoming
        .map((item: any) => ({
          name: String(item?.name ?? "").trim(),
          price: Number(item?.price),
          original_price: item?.original_price == null ? null : Number(item.original_price),
          category: String(item?.category ?? "").trim(),
          description: item?.description == null ? null : String(item.description),
          image_url: item?.image_url == null ? "" : String(item.image_url),
          all_images: item?.all_images == null ? "" : String(item.all_images),
          featured: Boolean(item?.featured),
          in_stock: Boolean(item?.in_stock),
        }))
        .filter((p: any) => p.name && Number.isFinite(p.price) && p.price > 0 && p.category);

      if (products.length === 0) {
        return new Response(JSON.stringify({ imported: 0 }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }

      const { error } = await adminClient.from("products").insert(products);
      if (error) throw error;

      return new Response(JSON.stringify({ imported: products.length }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Default: upsert with id
    const products = incoming
      .map((item: any) => ({
        id: Number(item?.id),
        name: String(item?.name ?? "").trim(),
        price: Number(item?.price),
        original_price: item?.original_price == null ? null : Number(item.original_price),
        category: String(item?.category ?? "").trim(),
        description: item?.description == null ? null : String(item.description),
        image_url: item?.image_url == null ? "" : String(item.image_url),
        all_images: item?.all_images == null ? "" : String(item.all_images),
        featured: Boolean(item?.featured),
        in_stock: Boolean(item?.in_stock),
        created_at: item?.created_at ? String(item.created_at) : new Date().toISOString(),
        updated_at: item?.updated_at ? String(item.updated_at) : new Date().toISOString(),
      }))
      .filter((product: any) => Number.isFinite(product.id) && product.name && Number.isFinite(product.price) && product.category);

    if (products.length === 0) {
      return new Response(JSON.stringify({ imported: 0 }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { error } = await adminClient
      .from("products")
      .upsert(products, { onConflict: "id" });

    if (error) throw error;

    return new Response(JSON.stringify({ imported: products.length }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("import-products error", error);
    return new Response(JSON.stringify({ error: error instanceof Error ? error.message : "Import failed" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
