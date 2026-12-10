import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // `next build` writes plain files to out/, which the backend serves
  output: "export",
};

export default nextConfig;
