/** Lets you "Add to Home Screen" the admin on your phone, so it opens like an app. */
export function GET() {
  return Response.json(
    {
      name: "Tech-Hub Launch admin",
      short_name: "Admin",
      start_url: "/admin",
      scope: "/admin",
      display: "standalone",
      background_color: "#f5f3ee",
      theme_color: "#141414",
      icons: [
        { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
        { src: "/apple-icon", sizes: "180x180", type: "image/png" },
      ],
    },
    { headers: { "content-type": "application/manifest+json" } },
  );
}
