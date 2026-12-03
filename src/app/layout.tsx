import type { Metadata, Viewport } from "next";
import { IBM_Plex_Mono, Inter, Sora } from "next/font/google";
import MobileTabBar from "@/components/MobileTabBar";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
  weight: ["400", "500", "600"],
});

const sora = Sora({
  variable: "--font-sora",
  subsets: ["latin"],
  weight: ["600", "700"],
});

const plexMono = IBM_Plex_Mono({
  variable: "--font-plex-mono",
  subsets: ["latin"],
  weight: ["500"],
});

export const metadata: Metadata = {
  title: "Écully Pressing — Votre pressing, réservé en 2 minutes",
  description:
    "Choisissez vos articles, un créneau de dépôt et payez en ligne. Prévenu par SMS ou e-mail dès que c'est prêt.",
  appleWebApp: { capable: true, title: "Écully Pressing", statusBarStyle: "default" },
  icons: { icon: "/icons/favicon-32.png", apple: "/icons/apple-touch-icon.png" },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#FFFFFF",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr">
      <body
        className={`${inter.variable} ${sora.variable} ${plexMono.variable} bg-white font-sans text-ink antialiased`}
      >
        {children}
        <MobileTabBar />
      </body>
    </html>
  );
}
