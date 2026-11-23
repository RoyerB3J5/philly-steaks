import type { APIRoute } from "astro";
import { getAllPosts } from "../lib/ghl/blog-services";

export const prerender = false;

const escapeXml = (value: string) =>
  value.replace(/[<>&"']/g, (character) => ({
    "<": "&lt;",
    ">": "&gt;",
    "&": "&amp;",
    '"': "&quot;",
    "'": "&apos;",
  })[character]!);

export const GET: APIRoute = async ({ site }) => {
  if (!site) return new Response("Site URL is not configured", { status: 500 });

  try {
    const posts = await getAllPosts();
    // Both language routes currently display the same GHL article. List its
    // canonical URL only, alongside the translated blog landing pages.
    const paths = ["/en/blog", "/es/blog", ...posts.map((post) =>
      `/en/blog/${encodeURIComponent(post.id)}`,
    )];
    const urls = [...new Set(paths)].map((path) =>
      `<url><loc>${escapeXml(new URL(path, site).href)}</loc></url>`,
    ).join("");

    return new Response(
      `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>`,
      { headers: { "Content-Type": "application/xml; charset=utf-8", "Cache-Control": "public, max-age=300" } },
    );
  } catch (error) {
    console.error("[sitemap-blog] GHL fetch failed:", error);
    return new Response("Blog sitemap temporarily unavailable", {
      status: 503,
      headers: { "Retry-After": "300", "Cache-Control": "no-store" },
    });
  }
};
