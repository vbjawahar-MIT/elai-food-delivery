import { Link, useNavigate } from "react-router-dom";
import { DishArt } from "../DishArt";
import { rupees, when } from "../format";
import { STAGES, getLines, orderAgain } from "../orders";
import { update, useStore } from "../store";

export function Orders() {
  const { orders } = useStore();
  const navigate = useNavigate();

  return (
    <div className="page">
      <h1>Orders</h1>
      {orders.length === 0 ? (
        <>
          <p>You have not ordered anything yet.</p>
          <Link to="/" className="button">
            See the menu
          </Link>
        </>
      ) : (
        <ul className="orders">
          {orders.map((order) => {
            const lines = getLines(order.leaf);
            return (
              <li key={order.number}>
                <span className="stack" aria-hidden>
                  {lines.slice(0, 4).map(({ dish }) => (
                    <DishArt key={dish.id} id={dish.id} />
                  ))}
                </span>
                <div>
                  <h2>
                    <Link to={`/orders/${order.number}`}>Order {order.number}</Link>
                  </h2>
                  <p>{lines.map(({ dish, quantity }) => `${quantity} ${dish.name}`).join(", ")}</p>
                  <p className="quiet">
                    {when(order.placedAt)}, {rupees(order.total)}
                  </p>
                </div>
                <strong>{STAGES[order.stage]}</strong>
                <button
                  type="button"
                  className="button second"
                  onClick={() => {
                    update((state) => orderAgain(state, order));
                    navigate("/");
                  }}
                >
                  Order again
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
