"use client";

import { useState } from "react";
import { revivalToMarkdown, type Revival } from "../lib/revive";

export function RevivalActions({ revival }: { revival: Revival }) {
  const [status, setStatus] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(revival.result.prompt_para_ia);
      setStatus("Prompt copiado.");
    } catch {
      setStatus("No pudimos copiar el prompt. Puedes seleccionarlo o descargarlo.");
    }
  }

  function download() {
    const content = new Blob([revivalToMarkdown(revival)], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(content);
    const link = document.createElement("a");
    link.href = url;
    link.download = "remindev-" + revival.repo + ".md";
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <div className="mt-5">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="rounded-md bg-[var(--foreground)] px-4 py-2.5 text-sm font-semibold text-[var(--background)]">Copiar prompt</button>
        <button type="button" onClick={download} className="rounded-md border border-[var(--border)] px-4 py-2.5 text-sm font-medium">Descargar Markdown</button>
      </div>
      {status && <p role="status" className="mt-3 text-sm text-[var(--muted)]">{status}</p>}
    </div>
  );
}
