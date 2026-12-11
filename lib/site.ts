// Datos del sitio compartidos por metadata, sitemap, robots y JSON-LD.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://remin-dev-zlmi.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "Remindev";
export const SITE_TITLE = "Remindev — Retoma tus proyectos de GitHub con IA";
export const SITE_DESCRIPTION =
  "Escribe un usuario de GitHub, descubre qué repos están activos, en pausa o abandonados y obtén con IA el siguiente paso concreto y un prompt listo para Codex, Claude Code o Cursor.";
