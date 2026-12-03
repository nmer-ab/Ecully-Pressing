import { tarifs } from "@/data/site";

// Style commun des pilules de catégorie (/tarifs : liens d'ancre ; /reserver : filtre).
export const pillClass = (actif: boolean) =>
  `inline-flex h-11 shrink-0 items-center rounded-full px-4 text-[15px] font-medium ${
    actif ? "bg-black text-white" : "border border-line bg-white text-black"
  }`;

const categories = [{ id: "tout", titre: "Tout" }, ...tarifs];

// Filtre par catégorie de /reserver (l'état reste chez le parent) ; `value` = id de catégorie ou "tout".
export default function CategoryPills({
  value,
  onChange,
}: {
  value: string;
  onChange: (categorie: string) => void;
}) {
  return (
    <div
      role="group"
      aria-label="Catégories"
      className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1"
    >
      {categories.map((c) => (
        <button
          key={c.id}
          type="button"
          aria-pressed={c.id === value}
          onClick={() => onChange(c.id)}
          className={pillClass(c.id === value)}
        >
          {c.titre}
        </button>
      ))}
    </div>
  );
}
