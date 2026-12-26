import { Check } from "lucide-react";
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { rupees } from "../format";
import { Leaf } from "../Leaf";
import { LAST_STAGE, STAGES, getLines, moveOn } from "../orders";
import { update, useStore } from "../store";

const PACE = 7000; // ms for each stage, so a visitor sees the whole trip

const titles = ["The kitchen has it", "It is on the stove", "It is on the way", "Time to eat"];
const details = [
  "Your order is on the kitchen screen.",
  "Every dish is being cooked.",
  "The rider has left with your order.",
  "Delivered to your door.",
];

export function OrderPage() {
  const number = Number(useParams().number);
  const order = useStore().orders.find((item) => item.number === number);
  const stage = order?.stage;

  // No real kitchen is working, so the order moves on by itself while someone watches.
  useEffect(() => {
    if (stage === undefined || stage >= LAST_STAGE) return;
    const timer = setTimeout(() => update((state) => moveOn(state, number)), PACE);
    return () => clearTimeout(timer);
  }, [number, stage]);

  if (!order || stage === undefined) {
    return (
      <div className="page">
        <h1>No such order</h1>
        <p>
          Orders are kept in the browser they were placed in. <Link to="/orders">See your orders</Link>
        </p>
      </div>
    );
  }

  return (
    <div className="track">
      <div className="track-leaf">
        <Leaf order={order.leaf} />
      </div>
      <div className="page">
        <h1 aria-live="polite">{titles[stage]}</h1>
        <ol className="stages">
          {STAGES.map((name, index) => (
            <li
              key={name}
              className={index < stage || stage === LAST_STAGE ? "done" : index === stage ? "now" : ""}
              aria-current={index === stage ? "step" : undefined}
            >
              <span aria-hidden>{(index < stage || stage === LAST_STAGE) && <Check />}</span>
              <strong>{name}</strong>
              {index === stage && <p>{details[index]}</p>}
            </li>
          ))}
        </ol>
        <dl className="facts">
          <div>
            <dt>Order</dt>
            <dd>
              {order.number}: {getLines(order.leaf).map(({ dish, quantity }) => `${quantity} ${dish.name}`).join(", ")}
            </dd>
          </div>
          <div>
            <dt>To</dt>
            <dd>
              {order.address.name}, {order.address.street}, {order.address.area}
            </dd>
          </div>
          <div>
            <dt>Total</dt>
            <dd>{rupees(order.total)}, cash at the door</dd>
          </div>
        </dl>
        {stage < LAST_STAGE ? (
          <p className="quiet">
            In this demo the order moves on every few seconds. You can also run it yourself in{" "}
            <Link to="/kitchen">the kitchen</Link>.
          </p>
        ) : (
          <Link to="/" className="button">
            Back to the menu
          </Link>
        )}
      </div>
    </div>
  );
}
