"use client";
// Cliente de Supabase para componentes de cliente. Solo URL y clave publicable.
import { createBrowserClient } from "@supabase/ssr";

export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}

/**
 * Inicia sesión con GitHub solo para identidad (sin scope `repo`).
 * `next` es la ruta interna a la que se vuelve tras el login.
 */
export async function signInWithGitHub(next = "/") {
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const { error } = await createClient().auth.signInWithOAuth({ provider: "github", options: { redirectTo } });
  if (error) throw new Error("No pudimos iniciar sesión con GitHub. Intenta de nuevo.");
}
