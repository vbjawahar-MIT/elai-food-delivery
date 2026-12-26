import { useId } from "react";
import { DishArt } from "./DishArt";
import { getLines, type Leaf as LeafOrder, type Line } from "./orders";

const OUTLINE = "M0 206C40 70 170 14 330 10Q500 6 640 22V384Q500 398 330 392C170 386 44 336 0 206Z";
const veins = Array.from({ length: 15 }, (_, index) => 60 + index * 38);

/**
 * A banana leaf with the order served on it. As at a real leaf meal, sweets and
 * drinks go above the midrib and the main dishes below, nearest to the person eating.
 */
export function Leaf({ order }: { order: LeafOrder }) {
  const outline = useId();
  const lines = getLines(order);
  const isSide = ({ dish }: Line) => dish.section === "sweets" || dish.section === "drinks";

  return (
    <div className="leaf">
      <svg viewBox="0 0 640 400" preserveAspectRatio="none" aria-hidden>
        <clipPath id={outline}>
          <path d={OUTLINE} />
        </clipPath>
        <path d={OUTLINE} fill="#3f9b46" />
        <path d="M0 206C40 70 170 14 330 10Q500 6 640 22V200Z" fill="#4aa94f" />
        <g clipPath={`url(#${outline})`} fill="none" stroke="#6fc265" strokeWidth="1.6" opacity=".55">
          {veins.map((x) => (
            <path key={x} d={`M${x} 203Q${x + 34} 110 ${x + 88} 0M${x} 203Q${x + 34} 300 ${x + 88} 400`} />
          ))}
        </g>
        <path d="M0 206Q320 198 640 200" fill="none" stroke="#cfe88a" strokeWidth="7" />
      </svg>
      <Row lines={lines.filter(isSide)} place="above" />
      <Row lines={lines.filter((line) => !isSide(line))} place="below" />
    </div>
  );
}

function Row({ lines, place }: { lines: Line[]; place: "above" | "below" }) {
  // Dishes share the row, and overlap a little once it is crowded.
  const size = Math.min(place === "below" ? 33 : 27, Math.max(17, 88 / lines.length));
  const start = 13;
  const room = 96 - start;

  return lines.map(({ dish, quantity }, index) => (
    <div
      key={dish.id}
      data-place={dish.id}
      className={`served ${place}`}
      style={{ width: `${size}%`, left: `${start + ((index + 0.5) / lines.length) * room}%` }}
    >
      <DishArt id={dish.id} bare />
      {quantity > 1 && <span className="quantity">{quantity}</span>}
    </div>
  ));
}
