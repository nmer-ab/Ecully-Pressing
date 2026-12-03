"use client";

import { getImageProps } from "next/image";
import { ArrowUpRight, Minus, Plus } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { contact } from "@/data/site";

const STYLE = "https://tiles.openfreemap.org/styles/positron";

// Photo de la bulle passée par l'optimiseur de Next (84px affichés) plutôt que l'original.
const { props: photo } = getImageProps({
  src: "/photos/entree.jpg",
  alt: "",
  width: 84,
  height: 84,
});

// Marqueur : halo pulsant, bulle photo avec coche, étiquette. Le centre de l'élément est celui de la bulle.
const MARQUEUR_HTML = `
  <span class="carte-halo"></span>
  <span class="carte-bulle">
    <img src="${photo.src}" srcset="${photo.srcSet ?? ""}" alt="" width="84" height="84" decoding="async" />
    <span class="carte-coche">
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 6 9 17l-5-5"/></svg>
    </span>
  </span>
  <span class="carte-etiquette">Écully Pressing</span>
`;

function webglDisponible() {
  try {
    const canvas = document.createElement("canvas");
    return Boolean(canvas.getContext("webgl2") ?? canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

function BoutonItineraire() {
  return (
    <a
      href={contact.mapsHref}
      target="_blank"
      rel="noopener"
      className="absolute top-4 right-4 z-10 inline-flex h-11 items-center gap-1.5 rounded-full bg-black px-[18px] text-[14px] font-semibold text-white"
    >
      Itinéraire
      <ArrowUpRight size={16} aria-hidden />
      <span className="sr-only"> (Google Maps, nouvel onglet)</span>
    </a>
  );
}

export default function StoreMap() {
  const zone = useRef<HTMLDivElement>(null);
  const conteneur = useRef<HTMLDivElement>(null);
  const [proche, setProche] = useState(false);
  const [echec, setEchec] = useState(false);
  // Carte créée : affiche les boutons de zoom maison (44px) qui pilotent cette instance.
  const carteRef = useRef<import("maplibre-gl").Map | null>(null);
  const [prete, setPrete] = useState(false);

  // Ne charge maplibre que lorsque la section approche de l'écran.
  useEffect(() => {
    const el = zone.current;
    if (!el) return;
    const observateur = new IntersectionObserver(
      ([entree]) => {
        if (entree.isIntersecting) {
          setProche(true);
          observateur.disconnect();
        }
      },
      { rootMargin: "200px" },
    );
    observateur.observe(el);
    return () => observateur.disconnect();
  }, []);

  useEffect(() => {
    if (!proche || echec || !conteneur.current) return;
    if (!webglDisponible()) {
      setEchec(true);
      return;
    }
    let annule = false;
    let carte: import("maplibre-gl").Map | null = null;
    let garde: ReturnType<typeof setTimeout> | undefined;
    const planB = (raison: string, detail?: unknown) => {
      if (annule) return;
      console.error(`Carte : ${raison}, affichage de la carte statique`, detail ?? "");
      setEchec(true);
    };

    (async () => {
      try {
        const [maplibre] = await Promise.all([
          import("maplibre-gl"),
          import("maplibre-gl/dist/maplibre-gl.css"),
        ]);
        if (annule || !conteneur.current) return;
        // maplibre-gl 6 (pas de build « CSP » séparé) cherche son worker à côté de son propre fichier,
        // introuvable une fois empaqueté par Next : le worker est recopié dans public/ par
        // scripts/copier-worker-carte.mjs (postinstall, predev, prebuild) et servi depuis /.
        maplibre.setWorkerUrl("/maplibre-gl-worker.mjs");
        const mobile = window.matchMedia("(max-width: 767.98px)").matches;
        let chargee = false;
        // Délai de garde : sans « load » au bout de 8 s, carte statique.
        garde = setTimeout(() => {
          if (!chargee) planB("pas de chargement en 8 s");
        }, 8000);

        carte = new maplibre.Map({
          container: conteneur.current,
          style: STYLE,
          center: [contact.lng, contact.lat],
          zoom: mobile ? 15 : 15.5,
          // pas de rotation ni d'inclinaison
          dragRotate: false,
          pitchWithRotate: false,
          touchPitch: false,
          maxPitch: 0,
          rollEnabled: false,
          // La carte ne capte jamais le défilement de la page : au doigt, deux doigts pour la bouger ;
          // à la souris, la molette fait défiler la page et Ctrl (⌘ sur Mac) + molette zoome.
          cooperativeGestures: true,
          attributionControl: { compact: true },
          // textes de l'interface de la carte en français
          locale: {
            "CooperativeGesturesHandler.MobileHelpText": "Utilisez deux doigts pour déplacer la carte",
            "CooperativeGesturesHandler.WindowsHelpText": "Utilisez Ctrl + molette pour zoomer",
            "CooperativeGesturesHandler.MacHelpText": "Utilisez ⌘ + molette pour zoomer",
            "AttributionControl.ToggleAttribution": "Afficher les crédits de la carte",
            "Map.Title": "Carte",
            "Marker.Title": "Écully Pressing",
          },
        });
        carte.touchZoomRotate.disableRotation();
        carte.keyboard.disableRotation();
        carteRef.current = carte;
        setPrete(true);

        const element = document.createElement("div");
        element.className = "carte-marqueur";
        element.innerHTML = MARQUEUR_HTML;
        new maplibre.Marker({ element, anchor: "center" })
          .setLngLat([contact.lng, contact.lat])
          .addTo(carte);

        carte.on("load", () => {
          chargee = true;
          clearTimeout(garde);
        });
        // Toute erreur de la carte (worker, style, tuiles…) bascule sur la carte statique.
        carte.on("error", (e) => planB("erreur", e.error));
      } catch (erreur) {
        planB("initialisation impossible", erreur);
      }
    })();

    return () => {
      annule = true;
      clearTimeout(garde);
      carte?.remove();
      carteRef.current = null;
      setPrete(false);
    };
  }, [proche, echec]);

  return (
    <div
      ref={zone}
      className="relative h-[360px] overflow-hidden rounded-[22px] bg-[#EEEEF0] lg:h-full lg:min-h-[520px]"
    >
      {echec ? (
        // Carte statique de repli : bulle centrée sur fond uni.
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className="carte-marqueur relative"
            role="img"
            aria-label="Écully Pressing, 16 rue Auguste Tramier, Écully"
            dangerouslySetInnerHTML={{ __html: MARQUEUR_HTML }}
          />
        </div>
      ) : (
        // Cadre positionné à part : la CSS de maplibre impose `position: relative` à l'élément de la carte.
        <div className="absolute inset-0">
          <div
            ref={conteneur}
            role="region"
            aria-label="Carte : Écully Pressing, 16 rue Auguste Tramier, Écully"
            className="size-full"
          />
        </div>
      )}
      {prete && !echec && (
        // au-dessus du bouton des crédits (en bas à droite)
        <div className="absolute right-3 bottom-12 z-10 flex flex-col gap-2">
          <button
            type="button"
            aria-label="Zoomer"
            onClick={() => carteRef.current?.zoomIn()}
            className="flex size-11 items-center justify-center rounded-xl border border-line bg-white text-black hover:bg-soft"
          >
            <Plus size={18} aria-hidden />
          </button>
          <button
            type="button"
            aria-label="Dézoomer"
            onClick={() => carteRef.current?.zoomOut()}
            className="flex size-11 items-center justify-center rounded-xl border border-line bg-white text-black hover:bg-soft"
          >
            <Minus size={18} aria-hidden />
          </button>
        </div>
      )}
      <BoutonItineraire />
    </div>
  );
}
