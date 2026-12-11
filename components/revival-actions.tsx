"use client";

import { useState } from "react";
import { revivalToMarkdown, type Revival } from "../lib/revive";
import { Icon } from "./icons";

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
    <div className="mt-6">
      <div className="flex flex-wrap gap-3">
        <button type="button" onClick={copy} className="btn btn-primary"><Icon name={status === "Prompt copiado." ? "check" : "copy"} size={16} /> Copiar prompt</button>
        <button type="button" onClick={download} className="btn btn-ghost" style={{ color: "var(--ink)" }}><Icon name="download" size={16} /> Descargar Markdown</button>
      </div>
      {status && <p role="status" className="mt-3 text-sm" style={{ opacity: .75 }}>{status}</p>}
    </div>
  );
}
