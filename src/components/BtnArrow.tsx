import { ArrowUpRight } from "lucide-react";

// Rond lavande avec flèche, à placer en dernier enfant d'un élément .btn
export default function BtnArrow() {
  return (
    <span aria-hidden className="btn-arrow">
      <ArrowUpRight size={18} />
    </span>
  );
}
