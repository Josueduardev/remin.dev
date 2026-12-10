import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";
import { SITE_URL } from "../lib/site";

export const revalidate = 3600;

// Portada, archivos para IA y los análisis públicos más recientes (RLS solo expone los públicos).
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: SITE_URL, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/llms.txt`, changeFrequency: "weekly", priority: 0.3 },
  ];

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) return entries;

  const { data } = await createClient(url, key, { auth: { persistSession: false } })
    .from("revivals")
    .select("id, gh_user, created_at")
    .eq("visibility", "public")
    .order("created_at", { ascending: false })
    .limit(200);

  const users = new Set<string>();
  for (const row of data ?? []) {
    entries.push({ url: `${SITE_URL}/r/${row.id}`, lastModified: row.created_at, changeFrequency: "monthly", priority: 0.6 });
    users.add(row.gh_user);
  }
  for (const user of users) {
    entries.push({ url: `${SITE_URL}/u/${encodeURIComponent(user)}`, changeFrequency: "weekly", priority: 0.5 });
  }
  return entries;
}
