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
  return signInWithProvider("github", next);
}

export async function signInWithProvider(provider: "github" | "google", next: string) {
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const { error } = await createClient().auth.signInWithOAuth({ provider, options: { redirectTo } });
  if (error) throw new Error("No pudimos iniciar sesión. Intenta de nuevo.");
}

export async function linkGitHub(next: string) {
  const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}`;
  const { error } = await createClient().auth.linkIdentity({ provider: "github", options: { redirectTo } });
  if (error) throw new Error("No pudimos vincular GitHub. Puedes iniciar sesión directamente con GitHub.");
}
