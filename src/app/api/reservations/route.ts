import { NextResponse, type NextRequest } from "next/server";
import { tarifs } from "@/data/site";
import { heureParis, validerReservation } from "@/lib/reservation";
import { MESSAGE_INDISPONIBLE, stockage } from "@/lib/stockage";

// POST /api/reservations → 201 { numero, total, demo } | 400 | 409 | 500 | 503
export async function POST(request: NextRequest) {
  const s = stockage();
  if (!s) return NextResponse.json({ erreur: MESSAGE_INDISPONIBLE }, { status: 503 });

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ erreur: "Requête invalide." }, { status: 400 });
  }

  // Tout est revalidé ici ; prix et total sont recalculés depuis `tarifs`.
  const resultat = validerReservation(body, tarifs, heureParis());
  if (!resultat.ok) {
    return NextResponse.json({ erreur: resultat.erreur }, { status: 400 });
  }
  const r = resultat.reservation;

  try {
    const cree = await s.creer(r);
    if (cree === "COMPLET") {
      return NextResponse.json(
        { erreur: "Ce créneau vient d'être réservé. Choisissez-en un autre." },
        { status: 409 },
      );
    }
    return NextResponse.json({ numero: cree.numero, total: r.total, demo: s.demo }, { status: 201 });
  } catch (erreur) {
    console.error("POST /api/reservations", erreur);
    return NextResponse.json(
      { erreur: "La réservation n'a pas pu être enregistrée. Réessayez dans un instant." },
      { status: 500 },
    );
  }
}
