import type { MetadataRoute } from "next";
import { APP_NAME } from "@/lib/copy";

/** Web app manifest: lets members add the team app to their phone's home screen. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: "QP Team",
    description: "Cổng nội bộ của team edit CapCut Quang Phúc",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#F3F6FA",
    theme_color: "#F3F6FA",
    lang: "vi",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Học skill", short_name: "Học", url: "/hoc" },
      { name: "Xem trend", short_name: "Trend", url: "/trend" },
      { name: "Tải TikTok", short_name: "Tải", url: "/tai" },
    ],
  };
}
