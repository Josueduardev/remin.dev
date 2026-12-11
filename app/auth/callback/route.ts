// Vuelta del login con GitHub: canjea el código por una sesión y redirige a una ruta interna.
import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "../../../lib/supabase/server";

function safeNext(value: string | null, origin: string) {
  if (!value?.startsWith("/")) return new URL("/dashboard", origin);
  const target = URL.parse(value, origin);
  return target?.origin === origin ? target : new URL("/dashboard", origin);
}

export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const code = searchParams.get("code");
  const next = safeNext(searchParams.get("next"), origin);

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      if (next.pathname === "/dashboard") next.searchParams.set("arranque", "1");
      return NextResponse.redirect(next);
    }
  }
  return NextResponse.redirect(new URL("/?error=login", origin));
}
