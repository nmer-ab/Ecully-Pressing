import type { MetadataRoute } from "next";

// Servi à /manifest.webmanifest : installation sur l'écran d'accueil (pas de service worker pour l'instant).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Écully Pressing",
    short_name: "Écully Pressing",
    description: "Réservez votre pressing à Écully 24h/24",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FFFFFF",
    theme_color: "#FFFFFF",
    lang: "fr",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
