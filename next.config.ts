import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

const nextConfig: NextConfig = {
  poweredByHeader: false,
  reactStrictMode: true,
  typedRoutes: true,
  experimental: {
    globalNotFound: true,
  },
  async rewrites() {
    return {
      // English pages live at "/" without a prefix. Arabic pages live at "/ar".
      // Done as static rewrites so no function runs in front of every page view.
      beforeFiles: [
        { source: "/", destination: "/en" },
        {
          source: "/:path((?!ar(?:/|$)|en(?:/|$)|api/|admin(?:/|$)|_next/|_vercel/|apple-icon|.*\\..*).+)",
          destination: "/en/:path",
        },
      ],
    };
  },
};

export default withNextIntl(nextConfig);
