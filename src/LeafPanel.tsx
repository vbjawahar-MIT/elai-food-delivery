import { Minus, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import { FREE_DELIVERY_FROM, add, canOrder, getLines, getTotals, takeOff } from "./orders";
import { Leaf } from "./Leaf";
import type { Dish } from "./menu";
import { rupees } from "./format";
import { update, useStore } from "./store";

export function Stepper({ dish, quantity, soldOut }: { dish: Dish; quantity: number; soldOut?: boolean }) {
  return (
    <div className="stepper" role="group" aria-label={dish.name}>
      <button type="button" aria-label={`One ${dish.name} less`} onClick={() => update((state) => takeOff(state, dish.id))}>
        <Minus aria-hidden />
      </button>
      <span aria-live="polite">{quantity}</span>
      <button
        type="button"
        disabled={soldOut}
        aria-label={`One ${dish.name} more`}
        onClick={() => update((state) => add(state, dish.id))}
      >
        <Plus aria-hidden />
      </button>
    </div>
  );
}

/** The order so far: on the leaf, as a list, and as a sum. */
export function LeafPanel({ checkout = true }: { checkout?: boolean }) {
  const state = useStore();
  const lines = getLines(state.leaf);
  const { count, subtotal, delivery, total } = getTotals(state.leaf);

  return (
    <div className="panel">
      <h2>{count === 0 ? "Your leaf" : `Your leaf, ${count} ${count === 1 ? "dish" : "dishes"}`}</h2>
      <Leaf order={state.leaf} />

      {count === 0 ? (
        <p className="empty">Nothing here yet. Add a dish and it is served on the leaf.</p>
      ) : (
        <>
          <ul className="lines">
            {lines.map(({ dish, quantity }) => {
              const soldOut = state.soldOut.includes(dish.id);
              return (
                <li key={dish.id}>
                  <span className="line-name">
                    {dish.name}
                    {soldOut && <strong>Sold out. Take it off to order.</strong>}
                  </span>
                  <Stepper dish={dish} quantity={quantity} soldOut={soldOut} />
                  <span className="line-price">{rupees(dish.price * quantity)}</span>
                </li>
              );
            })}
          </ul>
          <dl className="sum">
            <div>
              <dt>Delivery</dt>
              <dd>{delivery ? rupees(delivery) : "Free"}</dd>
            </div>
            <div className="total">
              <dt>Total</dt>
              <dd>{rupees(total)}</dd>
            </div>
          </dl>
          {delivery > 0 && (
            <p className="hint">Add {rupees(FREE_DELIVERY_FROM - subtotal)} more for free delivery.</p>
          )}
          {checkout &&
            (canOrder(state) ? (
              <Link to="/checkout" className="button on-leaf">
                Go to checkout
              </Link>
            ) : (
              <button type="button" className="button on-leaf" disabled>
                Go to checkout
              </button>
            ))}
        </>
      )}
    </div>
  );
}
