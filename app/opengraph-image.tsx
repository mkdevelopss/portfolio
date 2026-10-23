import { ImageResponse } from "next/og";
import { profile } from "@/data/profile";

export const alt = `${profile.name}, ${profile.title}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 72,
          background: "#edf0f3",
          color: "#121c26",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 2, textTransform: "uppercase", color: "#55626e" }}>
          {profile.title}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{ display: "flex", fontSize: 132, fontWeight: 700, lineHeight: 1, letterSpacing: -4 }}
          >
            {profile.name}
            <span style={{ color: "#bc3f0b" }}>.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 38, maxWidth: 900, color: "#2c3945" }}>
            {profile.headline}
          </div>
        </div>
        <div style={{ height: 6, width: 160, background: "#bc3f0b" }} />
      </div>
    ),
    size,
  );
}
