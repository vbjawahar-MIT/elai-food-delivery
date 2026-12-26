import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { rupees } from "../format";
import { LeafPanel } from "../LeafPanel";
import { canOrder, getTotals, placeOrder, type Address } from "../orders";
import { getState, update, useStore } from "../store";

const fields: { name: keyof Address; label: string; missing?: string; autoComplete?: string }[] = [
  { name: "name", label: "Name", missing: "Enter a name for the order.", autoComplete: "name" },
  { name: "street", label: "Door number and street", missing: "Enter the door number and street.", autoComplete: "address-line1" },
  { name: "area", label: "Area", missing: "Enter the area.", autoComplete: "address-line2" },
  { name: "note", label: "Note for the rider (optional)" },
];

export function Checkout() {
  const state = useStore();
  const navigate = useNavigate();
  const [address, setAddress] = useState<Address>({ name: "", street: "", area: "", note: "" });
  const [checked, setChecked] = useState(false);

  if (Object.keys(state.leaf).length === 0) {
    return (
      <div className="page">
        <h1>Your leaf is empty</h1>
        <p>Add a dish first, then come back here to order.</p>
        <Link to="/" className="button">
          See the menu
        </Link>
      </div>
    );
  }

  const errorOf = ({ name, missing }: (typeof fields)[number]) =>
    checked && missing && !address[name].trim() ? missing : undefined;

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const wrong = fields.find(({ name, missing }) => missing && !address[name].trim());
    if (wrong) {
      setChecked(true);
      event.currentTarget.querySelector<HTMLInputElement>(`[name=${wrong.name}]`)?.focus();
      return;
    }
    update((current) => placeOrder(current, address, Date.now()));
    navigate(`/orders/${getState().orders[0].number}`, { replace: true });
  };

  return (
    <div className="with-leaf">
      <div className="page">
        <h1>Where to?</h1>
        <p>This is a demo, so nothing is delivered. Any made-up name and address will do.</p>
        <form className="address" onSubmit={submit} noValidate>
          {fields.map((field) => {
            const error = errorOf(field);
            return (
              <label key={field.name}>
                {field.label}
                <input
                  name={field.name}
                  value={address[field.name]}
                  onChange={(event) => setAddress({ ...address, [field.name]: event.target.value })}
                  autoComplete={field.autoComplete}
                  required={Boolean(field.missing)}
                  aria-invalid={Boolean(error)}
                  aria-describedby={error ? `${field.name}-error` : undefined}
                  maxLength={120}
                />
                {error && (
                  <span id={`${field.name}-error`} className="error">
                    {error}
                  </span>
                )}
              </label>
            );
          })}
          <p>Pay with cash at the door.</p>
          <button type="submit" className="button" disabled={!canOrder(state)}>
            Place order, {rupees(getTotals(state.leaf).total)}
          </button>
        </form>
      </div>
      <aside aria-label="Your order">
        <LeafPanel checkout={false} />
      </aside>
    </div>
  );
}
