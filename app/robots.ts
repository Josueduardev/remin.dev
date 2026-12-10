import type { MetadataRoute } from "next";
import { SITE_URL } from "../lib/site";

// Permitimos buscadores y crawlers de IA (GEO); las rutas de sesión no se indexan.
export default function robots(): MetadataRoute.Robots {
  const disallow = ["/auth/", "/dashboard"];
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow },
      { userAgent: ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "PerplexityBot", "Google-Extended"], allow: "/", disallow },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
