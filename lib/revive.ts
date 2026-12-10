// Cliente de la Edge Function `revive` y tipos del contrato (supabase/CONTRATO.md).
// Seguro en navegador: solo usa la URL y la clave publicable.

export type Visibility = "public" | "private";
export type DeployStatus = "en_linea" | "caido" | "sin_verificar";

export type ReviveResult = {
  stack: string[];
  en_que_ibas: string;
  que_falta: string[];
  paso_de_hoy: string;
  criterios_exito: string[];
  evidencia: string[];
  confianza: "alta" | "media" | "baja";
  prompt_para_ia: string;
  epitafio: string;
};

export type Revival = {
  id: string;
  user_id: string | null;
  visibility: Visibility;
  gh_user: string;
  repo: string;
  days_dead: number | null;
  deploy_url: string | null;
  deploy_status: DeployStatus;
  result: ReviveResult;
  epitaph: string | null;
  created_at: string;
};

export type ReviveErrorCode =
  | "entrada_invalida" | "sesion_requerida" | "repo_privado" | "repo_no_encontrado"
  | "limite_excedido" | "github_error" | "ia_error" | "tiempo_agotado"
  | "config_incompleta" | "error_interno" | "red";

export type ReviveError = { code: ReviveErrorCode; message: string; retryable: boolean };

export type ReviveResponse =
  | { ok: true; revival: Revival & { cached: boolean } }
  | { ok: false; error: ReviveError };

export async function revive(
  input: { owner: string; repo: string; visibility?: Visibility },
  accessToken?: string,
): Promise<ReviveResponse> {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !key) {
    return { ok: false, error: { code: "config_incompleta", message: "Falta configurar Supabase.", retryable: false } };
  }
  try {
    const res = await fetch(`${url}/functions/v1/revive`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        apikey: key,
        ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
      },
      body: JSON.stringify(input),
      signal: AbortSignal.timeout(30_000),
      cache: "no-store",
    });
    const body = await res.json();
    if (!res.ok) {
      if (typeof body?.error?.message === "string" && typeof body.error.retryable === "boolean") {
        return { ok: false, error: body.error };
      }
      return {
        ok: false,
        error: { code: "error_interno", message: "No pudimos completar el análisis.", retryable: res.status === 429 || res.status >= 500 },
      };
    }
    if (typeof body?.id !== "string") {
      return { ok: false, error: { code: "error_interno", message: "La respuesta del análisis llegó incompleta.", retryable: true } };
    }
    return { ok: true, revival: body };
  } catch {
    return { ok: false, error: { code: "red", message: "No pudimos conectar con el análisis. Intenta de nuevo.", retryable: true } };
  }
}

/** Markdown descargable con evidencia, siguiente paso y criterios de éxito. */
export function revivalToMarkdown(r: Revival) {
  const result = r.result;
  const list = (items: string[] = []) => items.map((item) => "- " + item).join("\n");
  return [
    `# ${r.gh_user}/${r.repo}`,
    r.epitaph ? "> " + r.epitaph : "",
    "## Paso de hoy\n\n" + result.paso_de_hoy,
    "## Criterios de éxito\n\n" + list(result.criterios_exito),
    "## Evidencia\n\n" + list(result.evidencia),
    "## Prompt para tu agente\n\n" + result.prompt_para_ia,
  ].filter(Boolean).join("\n\n") + "\n";
}
