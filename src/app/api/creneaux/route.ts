import { NextResponse, type NextRequest } from "next/server";
import { heureParis, jourValide } from "@/lib/reservation";
import { MESSAGE_INDISPONIBLE, stockage } from "@/lib/stockage";

const sansCache = { "Cache-Control": "no-store" };

// GET /api/creneaux?date=AAAA-MM-JJ → { complets: ["09:00", …], demo }
export async function GET(request: NextRequest) {
  const s = stockage();
  if (!s) {
    return NextResponse.json({ erreur: MESSAGE_INDISPONIBLE }, { status: 503, headers: sansCache });
  }

  const date = request.nextUrl.searchParams.get("date");
  if (!jourValide(date, heureParis())) {
    return NextResponse.json(
      { erreur: "Date invalide : choisissez un jour ouvert dans les 14 prochains jours." },
      { status: 400, headers: sansCache },
    );
  }

  try {
    const complets = await s.complets(date);
    return NextResponse.json({ complets, demo: s.demo }, { headers: sansCache });
  } catch (erreur) {
    console.error("GET /api/creneaux", erreur);
    return NextResponse.json(
      { erreur: "Impossible de charger les créneaux." },
      { status: 500, headers: sansCache },
    );
  }
}
