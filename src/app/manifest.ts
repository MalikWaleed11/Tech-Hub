import type { MetadataRoute } from "next";

/** Lets visitors install the site on their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Corner Sites · Websites for small businesses",
    short_name: "Corner Sites",
    description: "Websites for restaurants, salons, clinics, gyms and shops, with fixed prices.",
    start_url: "/",
    display: "standalone",
    background_color: "#141414",
    theme_color: "#141414",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
