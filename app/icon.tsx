import { ImageResponse } from "next/og";

export const size = { width: 512, height: 512 };
export const contentType = "image/png";

export default function Icon() {
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", background: "radial-gradient(circle at 50% 30%, #3d1b71 0%, #101222 75%)", color: "#f2ca50", fontSize: 300, fontWeight: 700 }}>
        W
      </div>
    ),
    { ...size },
  );
}
