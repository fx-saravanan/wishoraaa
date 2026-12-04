import { ImageResponse } from "next/og";

export const size = { width: 180, height: 180 };
export const contentType = "image/png";

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 50% 30%, #3d1b71 0%, #101222 75%)", color: "#f2ca50", fontSize: 110, fontWeight: 700 }}>
        W
      </div>
    ),
    { ...size },
  );
}
