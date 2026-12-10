import { ImageResponse } from "next/og";

export const alt = "Remindev — Retoma tus proyectos de GitHub con IA";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center",
          padding: "80px", background: "#080b16", color: "#f5f8ff", fontFamily: "sans-serif",
        }}
      >
        <div style={{ fontSize: 36, color: "#a7b5d0" }}>remindev.vercel.app</div>
        <div style={{ fontSize: 96, fontWeight: 700, marginTop: 24 }}>Remindev</div>
        <div style={{ fontSize: 44, marginTop: 24, lineHeight: 1.25, maxWidth: 1000 }}>
          Retoma tus proyectos de GitHub: la IA te dice el siguiente paso y te da el prompt para tu agente.
        </div>
        <div style={{ display: "flex", gap: 16, marginTop: 48, fontSize: 30, color: "#a7b5d0" }}>
          <span>Activos</span><span>·</span><span>En pausa</span><span>·</span><span>Abandonados</span>
        </div>
      </div>
    ),
    size,
  );
}
