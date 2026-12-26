import { Plus, Search } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { DishArt } from "../DishArt";
import { fly } from "../fly";
import { rupees } from "../format";
import { LeafPanel, Stepper } from "../LeafPanel";
import { dishes, sections, type Dish, type SectionId } from "../menu";
import { add, getLines, getTotals } from "../orders";
import { update, useStore } from "../store";

const goTo = (id: SectionId) => {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  document.getElementById(id)?.scrollIntoView({ behavior: calm ? "auto" : "smooth" });
};

export function Menu() {
  const [query, setQuery] = useState("");
  const [vegOnly, setVegOnly] = useState(false);
  const words = query.trim().toLowerCase();

  const found = dishes.filter(
    ({ name, tamil, about, veg }) =>
      (!vegOnly || veg) && [name, tamil, about].some((text) => text.toLowerCase().includes(words)),
  );
  const shown = sections
    .map((section) => ({ ...section, dishes: found.filter((dish) => dish.section === section.id) }))
    .filter((section) => section.dishes.length > 0);

  return (
    <div className="with-leaf">
      <div className="menu">
        <h1>Fill the leaf</h1>
        <p className="intro">
          South Indian tiffin, meals and sweets. Every dish you add is served on your banana leaf.
        </p>

        <div className="filters">
          <label className="search">
            <Search aria-hidden />
            <input
              type="search"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search dishes"
              aria-label="Search dishes"
            />
          </label>
          <label className="switch">
            <input type="checkbox" checked={vegOnly} onChange={(event) => setVegOnly(event.target.checked)} />
            <span aria-hidden />
            Veg only
          </label>
          <nav aria-label="Menu sections">
            {shown.map(({ id, name }) => (
              <button key={id} type="button" onClick={() => goTo(id)}>
                {name}
              </button>
            ))}
          </nav>
        </div>

        {shown.map(({ id, name, tamil, dishes: list }) => (
          <section key={id} id={id} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>
              {name} <span lang="ta">{tamil}</span>
            </h2>
            <ul className="dishes">
              {list.map((dish) => (
                <DishTile key={dish.id} dish={dish} />
              ))}
            </ul>
          </section>
        ))}

        <div role="status">
          {shown.length === 0 && (
            <p className="no-match">
              No dish matches “{query.trim()}”.{" "}
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setVegOnly(false);
                }}
              >
                Show the whole menu
              </button>
            </p>
          )}
        </div>
      </div>

      <aside aria-label="Your order">
        <LeafPanel />
      </aside>
      <LeafBar />
    </div>
  );
}

function DishTile({ dish }: { dish: Dish }) {
  const { id, name, tamil, about, price, veg } = dish;
  const { leaf, soldOut } = useStore();
  const picture = useRef<HTMLDivElement>(null);
  const quantity = leaf[id] ?? 0;
  const isSoldOut = soldOut.includes(id);

  const serve = () => {
    if (isSoldOut) return;
    update((state) => add(state, id));
    if (picture.current) fly(picture.current, id);
  };

  return (
    <li className={isSoldOut ? "dish sold-out" : "dish"}>
      {/* A larger target for mouse and touch. The button below does the same. */}
      <div ref={picture} className="picture" onClick={serve}>
        <DishArt id={id} />
      </div>
      <h3>
        {name}
        <span lang="ta">{tamil}</span>
      </h3>
      <p>
        <span className={veg ? "mark veg" : "mark"} role="img" aria-label={veg ? "Vegetarian." : "Not vegetarian."} />
        {about}
      </p>
      <div className="buy">
        <span className="price">{rupees(price)}</span>
        {quantity > 0 ? (
          <Stepper dish={dish} quantity={quantity} soldOut={isSoldOut} />
        ) : (
          <button type="button" className="add" onClick={serve} disabled={isSoldOut}>
            {isSoldOut ? "Sold out" : "Add"}
            {!isSoldOut && <Plus aria-hidden />}
            <span className="hidden"> {name}</span>
          </button>
        )}
      </div>
    </li>
  );
}

/** On narrow screens the leaf waits in a bar and opens as a sheet. */
function LeafBar() {
  const { leaf } = useStore();
  const sheet = useRef<HTMLDialogElement>(null);
  const { count, total } = getTotals(leaf);

  useEffect(() => {
    if (count === 0) sheet.current?.close();
  }, [count]);

  if (count === 0) return null;
  return (
    <>
      <button type="button" className="leaf-bar" data-leaf-bar onClick={() => sheet.current?.showModal()}>
        <span className="stack" aria-hidden>
          {getLines(leaf)
            .slice(-4)
            .map(({ dish }) => (
              <DishArt key={dish.id} id={dish.id} bare />
            ))}
        </span>
        <span>
          View leaf, {count} {count === 1 ? "dish" : "dishes"}
        </span>
        <strong>{rupees(total)}</strong>
      </button>
      <dialog ref={sheet} className="sheet" aria-label="Your order" onClick={(event) => event.target === sheet.current && sheet.current.close()}>
        <form method="dialog">
          <button>Close</button>
        </form>
        <LeafPanel />
      </dialog>
    </>
  );
}
