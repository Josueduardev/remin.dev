import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { RevivalActions } from "../../../components/revival-actions";
import type { Revival } from "../../../lib/revive";
import { createClient } from "../../../lib/supabase/server";

function ResultList({ title, items }: { title: string; items: string[] }) {
  if (!items?.length) return null;
  return (
    <section>
      <h2 className="text-xl font-semibold">{title}</h2>
      <ul className="mt-3 list-disc space-y-2 break-words pl-5 text-[var(--muted)]">
        {items.map((item, index) => <li key={index}>{item}</li>)}
      </ul>
    </section>
  );
}

const UUID_RE = /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  if (!UUID_RE.test(id)) return { title: "Análisis no encontrado", robots: { index: false } };
  const supabase = await createClient();
  const { data } = await supabase.from("revivals").select("gh_user, repo, visibility, epitaph, result").eq("id", id).maybeSingle<Revival>();
  if (!data) return { title: "Análisis no encontrado", robots: { index: false } };
  const title = `${data.gh_user}/${data.repo}: cómo retomarlo hoy`;
  const description = `Siguiente paso: ${data.result.paso_de_hoy}`.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/r/${id}` },
    openGraph: { type: "article", title, description, url: `/r/${id}`, images: ["/opengraph-image"] },
    robots: data.visibility === "public" ? { index: true, follow: true } : { index: false, follow: false },
  };
}

export default async function RevivalPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(id)) notFound();

  const supabase = await createClient();
  const { data, error } = await supabase.from("revivals").select("*").eq("id", id).maybeSingle<Revival>();
  if (error) {
    return (
      <main className="mx-auto max-w-3xl space-y-5 px-6 py-14">
        <h1 className="text-2xl font-semibold">No pudimos cargar el análisis.</h1>
        <p className="text-[var(--muted)]">Recarga la página para intentarlo de nuevo.</p>
        <Link href="/">Volver al inicio</Link>
      </main>
    );
  }
  if (!data) notFound();
  const { result } = data;
  const epitaph = data.epitaph || result.epitafio;

  return (
    <main className="mx-auto max-w-4xl space-y-9 px-6 py-9 sm:px-12">
      <div className="flex flex-wrap gap-5 text-sm text-[var(--muted)]">
        <Link href="/dashboard" className="hover:text-white">← Mi dashboard</Link>
        <Link href={"/u/" + encodeURIComponent(data.gh_user)} className="hover:text-white">Ver repositorios de {data.gh_user}</Link>
      </div>
      <header>
        <h1 className="break-words text-4xl font-semibold tracking-tight">{data.gh_user}/{data.repo}</h1>
        {result.confianza && <p className="mt-3 text-sm text-[var(--muted)]">Confianza del análisis: {result.confianza}</p>}
      </header>
      <section className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-6">
        <h2 className="text-xl font-semibold">Paso de hoy</h2>
        <p className="mt-3 whitespace-pre-wrap break-words">{result.paso_de_hoy}</p>
      </section>
      {result.en_que_ibas && <section><h2 className="text-xl font-semibold">En qué ibas</h2><p className="mt-3 whitespace-pre-wrap break-words text-[var(--muted)]">{result.en_que_ibas}</p></section>}
      <ResultList title="Qué falta" items={result.que_falta} />
      <ResultList title="Criterios de éxito" items={result.criterios_exito} />
      <ResultList title="Evidencia del repositorio" items={result.evidencia} />
      {epitaph && <blockquote className="border-l border-[var(--border)] pl-4 italic text-[var(--muted)]">{epitaph}</blockquote>}
      <section className="border-t border-[var(--border)] pt-7">
        <h2 className="text-xl font-semibold">Continúa con tu agente de código</h2>
        <RevivalActions revival={data} />
        <details className="mt-5">
          <summary className="cursor-pointer text-sm text-[var(--muted)]">Ver prompt</summary>
          <pre className="mt-3 whitespace-pre-wrap break-words rounded-lg bg-[var(--surface)] p-4 text-sm">{result.prompt_para_ia}</pre>
        </details>
      </section>
    </main>
  );
}
