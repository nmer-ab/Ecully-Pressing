import type { Metadata } from "next";

// La page est un composant client : le titre est déclaré ici.
export const metadata: Metadata = {
  title: "Réserver — Écully Pressing",
};

export default function ReserverLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}
