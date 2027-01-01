import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const alt = site.name;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "flex-end",
        padding: 80,
        background: "#0a0a0a",
        color: "#fafafa",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
        <div style={{ fontSize: 84, fontWeight: 600, letterSpacing: -2 }}>
          {site.name}
        </div>
        <div style={{ fontSize: 34, color: "#a3a3a3", maxWidth: 900 }}>
          States, keyboard behavior and accessibility for AI-interfaces.
        </div>
      </div>
    </div>,
    size,
  );
}
