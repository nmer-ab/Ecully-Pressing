import type { Metadata } from "next";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import Estimateur from "./Estimateur";

export const metadata: Metadata = {
  title: "Tarifs — Écully Pressing",
};

export default function TarifsPage() {
  return (
    <>
      <Header />
      <main id="contenu" className="bg-soft max-md:pb-[calc(80px+env(safe-area-inset-bottom))]">
        <Estimateur />
      </main>
      <Footer appel />
      {/* Sous 1024px : place en fin de page pour la barre d'estimation flottante (60px + 8px). */}
      <div aria-hidden className="h-[68px] bg-soft lg:hidden" />
    </>
  );
}
