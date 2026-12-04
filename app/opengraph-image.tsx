import { ImageResponse } from "next/og";

export const alt = "WISHORAA — New Year Wishes";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 50% 30%, #3d1b71 0%, #101222 70%)", color: "#e0e0f7" }}>
        <div style={{ display: "flex", fontSize: 40, letterSpacing: 12, color: "#f2ca50" }}>WISHORAA</div>
        <div style={{ display: "flex", fontSize: 80, marginTop: 24, color: "#ffffff" }}>Make Their New Year</div>
        <div style={{ display: "flex", fontSize: 80, color: "#f2ca50" }}>Unforgettable.</div>
      </div>
    ),
    { ...size },
  );
}
