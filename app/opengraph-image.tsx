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
          background: "#f5efff",
          color: "#29213d",
        }}
      >
        <div style={{ fontSize: 26, letterSpacing: 2, textTransform: "uppercase", color: "#625875" }}>
          {profile.title}
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{ display: "flex", fontSize: 112, fontWeight: 700, lineHeight: 1, letterSpacing: -4, color: "#7040b7" }}
          >
            {profile.name}
            <span style={{ color: "#29213d" }}>.</span>
          </div>
          <div style={{ marginTop: 28, fontSize: 38, maxWidth: 900, color: "#625875" }}>
            {profile.headline}
          </div>
        </div>
        <div style={{ height: 8, width: 160, background: "#7040b7", borderRadius: 4 }} />
      </div>
    ),
    size,
  );
}
