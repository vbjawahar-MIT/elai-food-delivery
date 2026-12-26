import { DishArt } from "../DishArt";
import { when } from "../format";
import { dishes } from "../menu";
import { LAST_STAGE, STAGES, getLines, moveOn, toggleSoldOut } from "../orders";
import { update, useStore } from "../store";

const actions = ["Start cooking", "Send out", "Mark as delivered"];

/** The restaurant's side: move orders along and take dishes off the menu. */
export function Kitchen() {
  const { orders, soldOut } = useStore();

  return (
    <div className="kitchen">
      <h1>Kitchen</h1>
      <p className="intro">
        The restaurant’s side of the app. Open it in a second tab next to an order and both stay in step.
      </p>

      <div className="columns">
        {STAGES.slice(0, LAST_STAGE).map((name, stage) => {
          const tickets = orders.filter((order) => order.stage === stage).reverse();
          return (
            <section key={name} aria-labelledby={`stage-${stage}`}>
              <h2 id={`stage-${stage}`}>
                {name} <span>{tickets.length}</span>
              </h2>
              {tickets.length === 0 && <p>No orders here.</p>}
              {tickets.map((order) => (
                <article key={order.number} className="ticket">
                  <h3>
                    {order.number} <span>{when(order.placedAt)}</span>
                  </h3>
                  <ul>
                    {getLines(order.leaf).map(({ dish, quantity }) => (
                      <li key={dish.id}>
                        <strong>{quantity}</strong> {dish.name}
                      </li>
                    ))}
                  </ul>
                  <p>
                    {order.address.name}, {order.address.area}
                    {order.address.note && <em>{order.address.note}</em>}
                  </p>
                  <button type="button" className="button" onClick={() => update((state) => moveOn(state, order.number))}>
                    {actions[stage]}
                  </button>
                </article>
              ))}
            </section>
          );
        })}
      </div>

      <h2>On the menu today</h2>
      <p className="intro">Switch a dish off and it shows as sold out for customers.</p>
      <ul className="stock">
        {dishes.map(({ id, name }) => (
          <li key={id}>
            <label className="switch">
              <input
                type="checkbox"
                checked={!soldOut.includes(id)}
                onChange={() => update((state) => toggleSoldOut(state, id))}
              />
              <span aria-hidden />
              <DishArt id={id} />
              {name}
            </label>
          </li>
        ))}
      </ul>
    </div>
  );
}
