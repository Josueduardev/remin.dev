import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { SITE_DESCRIPTION, SITE_NAME, SITE_TITLE, SITE_URL } from "../lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: SITE_TITLE, template: `%s · ${SITE_NAME}` },
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  keywords: [
    "GitHub", "repositorios abandonados", "proyectos personales", "siguiente paso", "IA",
    "prompt para agentes de código", "Codex", "Claude Code", "Cursor", "Supabase",
  ],
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "es_ES",
    url: "/",
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
  },
  twitter: { card: "summary_large_image", title: SITE_TITLE, description: SITE_DESCRIPTION },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#f6f1ea",
  colorScheme: "dark",
};

// Datos estructurados para buscadores y motores de respuesta (GEO).
const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebApplication",
      name: SITE_NAME,
      url: SITE_URL,
      description: SITE_DESCRIPTION,
      applicationCategory: "DeveloperApplication",
      operatingSystem: "Web",
      inLanguage: "es",
      isAccessibleForFree: true,
      offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
      featureList: [
        "Clasifica repos públicos de GitHub por actividad: activos, en pausa y abandonados",
        "Analiza README, manifest, commits e issues de un repo con IA",
        "Recomienda un siguiente paso de menos de dos horas con criterios de éxito",
        "Genera un prompt portable para Codex, Claude Code, Cursor y otros agentes",
      ],
    },
    {
      "@type": "FAQPage",
      mainEntity: [
        {
          "@type": "Question",
          name: "¿Qué hace Remindev?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "Remindev revisa los repositorios públicos de un usuario de GitHub, los ordena por actividad y, con IA, propone un siguiente paso concreto para retomar un proyecto, con evidencia y un prompt listo para tu agente de código.",
          },
        },
        {
          "@type": "Question",
          name: "¿Necesito iniciar sesión?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "No. La búsqueda y el análisis de repos públicos funcionan sin cuenta. El login con GitHub es opcional y solo pide tu identidad, sin acceso a tus repos.",
          },
        },
        {
          "@type": "Question",
          name: "¿Con qué agentes funciona el prompt?",
          acceptedAnswer: {
            "@type": "Answer",
            text: "El prompt es genérico en Markdown: sirve en Codex, Claude Code, Cursor, GitHub Copilot u otro agente. Incluye contexto, la tarea de hoy, criterios de éxito y la evidencia del repo.",
          },
        },
      ],
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="es" suppressHydrationWarning>
      <body>
        <script dangerouslySetInnerHTML={{ __html: "try{var t=localStorage.getItem('remindev-theme');if(!t)t=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';document.documentElement.dataset.theme=t}catch(e){}" }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />
        {children}
      </body>
    </html>
  );
}
