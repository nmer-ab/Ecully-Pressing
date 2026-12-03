"use client";

import { getImageProps } from "next/image";
import { useEffect, useState } from "react";

type Variante = "desktop" | "mobile";

// Poster en direction artistique : le navigateur ne télécharge que celui qui correspond à l'écran,
// dès le premier affichage (avant JavaScript). Il reste visible tant que la vidéo n'est pas prête.
const commun = { alt: "", sizes: "100vw", priority: true };
const {
  props: { srcSet: posterDesktop },
} = getImageProps({ ...commun, src: "/videos/hero-desktop-poster.jpg", width: 1280, height: 720 });
const {
  props: { srcSet: posterMobile, ...posterImg },
} = getImageProps({ ...commun, src: "/videos/hero-mobile-poster.jpg", width: 720, height: 1280 });

export default function HeroVideo() {
  // null avant le montage : rendu serveur sans vidéo, seulement le poster.
  const [variante, setVariante] = useState<Variante | null>(null);
  const [mouvementReduit, setMouvementReduit] = useState(true);
  const [pretePour, setPretePour] = useState<Variante | null>(null);

  useEffect(() => {
    const large = window.matchMedia("(min-width: 768px)");
    const reduit = window.matchMedia("(prefers-reduced-motion: reduce)");
    const maj = () => {
      setVariante(large.matches ? "desktop" : "mobile");
      setMouvementReduit(reduit.matches);
    };
    maj();
    large.addEventListener("change", maj);
    reduit.addEventListener("change", maj);
    return () => {
      large.removeEventListener("change", maj);
      reduit.removeEventListener("change", maj);
    };
  }, []);

  const avecVideo = variante !== null && !mouvementReduit;

  return (
    <div aria-hidden="true" className="absolute inset-0">
      <picture>
        <source media="(min-width: 768px)" srcSet={posterDesktop} />
        <source srcSet={posterMobile} />
        <img {...posterImg} alt="" className="absolute inset-0 size-full object-cover" />
      </picture>

      {avecVideo && (
        // Une seule vidéo à la fois ; `key` recharge la bonne source si l'écran change de côté.
        <video
          key={variante}
          src={`/videos/hero-${variante}.mp4`}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          onPlaying={() => setPretePour(variante)}
          className={`absolute inset-0 size-full object-cover transition-opacity duration-500 ${
            pretePour === variante ? "opacity-100" : "opacity-0"
          }`}
        />
      )}

      <div className="absolute inset-0 bg-black/55" />
    </div>
  );
}
