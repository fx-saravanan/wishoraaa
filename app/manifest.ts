import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "WISHORAA — New Year Wishes",
    short_name: "Wishoraa",
    description: "Create a personalised 3D New Year greeting and share it with a link.",
    start_url: "/",
    display: "standalone",
    background_color: "#101222",
    theme_color: "#101222",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png", purpose: "any" }],
  };
}
