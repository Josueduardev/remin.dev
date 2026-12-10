import Image from "next/image";
import { redirect } from "next/navigation";
import { GitHubAuthButton } from "../components/github-auth-button";
import mark from "./icon.png";
import { isGitHubUser } from "./repositories";

export default async function Home({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams;
  async function search(form: FormData) {
    "use server";
    const username = String(form.get("username") ?? "").trim();
    redirect(isGitHubUser(username) ? "/u/" + username : "/?error=usuario");
  }

  return (
    <main className="relative isolate min-h-screen overflow-hidden">
      <div className="remindev-backdrop" aria-hidden="true" />
      <div className="mx-auto max-w-5xl px-6 sm:px-12">
      <header className="flex items-center gap-3 border-b border-white/15 py-7 text-lg font-semibold tracking-tight">
        <Image src={mark} width={28} height={28} alt="" unoptimized />
        <span className="mr-auto">remindev</span>
        <GitHubAuthButton />
      </header>
      {error === "login" && <p role="alert" className="mt-4 text-sm text-[var(--muted)]">No se pudo completar el acceso con GitHub. Intenta iniciar sesión de nuevo.</p>}
      <section className="max-w-3xl py-20 sm:py-32">
        <h1 className="max-w-2xl text-5xl font-semibold leading-[1.05] tracking-tight sm:text-7xl">Retoma tus proyectos.</h1>
        <p className="mt-6 max-w-lg text-lg leading-relaxed text-[var(--muted)]">Mira qué repositorios has dejado en pausa y decide cuál retomar.</p>
        <form action={search} className="mt-10 max-w-xl">
          <label htmlFor="username" className="mb-3 block text-sm font-medium">Usuario de GitHub</label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input id="username" name="username" required maxLength={39} pattern="[A-Za-z0-9]+(-[A-Za-z0-9]+)*" autoComplete="off" placeholder="Tu nombre de usuario" className="min-w-0 flex-1 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-3.5" />
            <button className="rounded-lg bg-[var(--foreground)] px-5 py-3.5 font-semibold text-[var(--background)] hover:bg-neutral-200">Ver repositorios <span aria-hidden="true">↗</span></button>
          </div>
          {error === "usuario" ? (
            <p role="alert" className="mt-3 text-sm">Escribe un nombre de usuario de GitHub válido.</p>
          ) : (
            <p className="mt-3 text-sm text-[var(--muted)]">Explora repositorios públicos sin iniciar sesión.</p>
          )}
        </form>
      </section>
      </div>
    </main>
  );
}
