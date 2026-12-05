import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "export",
  images: { unoptimized: true },
  turbopack: {
    root: __dirname,
  },

  // Pin the build ID.
  //
  // By default Next generates a random build ID per build and embeds it in every
  // prerendered page. That made all ~120 output files differ on every daily run,
  // so each publish had to re-upload the entire 7.8 MB - which repeatedly failed
  // on this host's connection.
  //
  // With a stable ID, pages whose content did not change are byte-identical
  // between builds, so a daily publish only uploads what genuinely changed.
  generateBuildId: async () => "marketfilter-static",
};

export default nextConfig;
