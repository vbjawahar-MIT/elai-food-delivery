import { findDish, type Dish } from "./menu";

export const STAGES = ["Received", "Cooking", "On the way", "Delivered"] as const;
export const LAST_STAGE = STAGES.length - 1;
export const DELIVERY_FEE = 30;
export const FREE_DELIVERY_FROM = 300;

export interface Address {
  name: string;
  street: string;
  area: string;
  note: string;
}

export interface Order {
  number: number;
  placedAt: number;
  /** Index in STAGES. */
  stage: number;
  /** Dish id to quantity. */
  leaf: Leaf;
  /** What was paid, kept so a later price change does not alter old orders. */
  total: number;
  address: Address;
}

/** The order being built: dish id to quantity. */
export type Leaf = Record<string, number>;

export interface State {
  leaf: Leaf;
  /** Newest first. */
  orders: Order[];
  soldOut: string[];
}

export const emptyState: State = { leaf: {}, orders: [], soldOut: [] };

export function add(state: State, id: string): State {
  if (state.soldOut.includes(id)) return state;
  return { ...state, leaf: { ...state.leaf, [id]: (state.leaf[id] ?? 0) + 1 } };
}

export function takeOff(state: State, id: string): State {
  const { [id]: quantity = 0, ...rest } = state.leaf;
  return { ...state, leaf: quantity > 1 ? { ...state.leaf, [id]: quantity - 1 } : rest };
}

export interface Line {
  dish: Dish;
  quantity: number;
}

export const getLines = (leaf: Leaf): Line[] =>
  Object.entries(leaf).flatMap(([id, quantity]) => {
    const dish = findDish(id);
    return dish ? [{ dish, quantity }] : [];
  });

export function getTotals(leaf: Leaf) {
  const lines = getLines(leaf);
  const count = lines.reduce((sum, { quantity }) => sum + quantity, 0);
  const subtotal = lines.reduce((sum, { dish, quantity }) => sum + dish.price * quantity, 0);
  const delivery = count === 0 || subtotal >= FREE_DELIVERY_FROM ? 0 : DELIVERY_FEE;
  return { count, subtotal, delivery, total: subtotal + delivery };
}

export const canOrder = ({ leaf, soldOut }: State) => {
  const ids = Object.keys(leaf);
  return ids.length > 0 && !ids.some((id) => soldOut.includes(id));
};

export function placeOrder(state: State, address: Address, now: number): State {
  if (!canOrder(state)) return state;
  const order: Order = {
    number: (state.orders[0]?.number ?? 100) + 1,
    placedAt: now,
    stage: 0,
    leaf: state.leaf,
    total: getTotals(state.leaf).total,
    address,
  };
  return { ...state, leaf: {}, orders: [order, ...state.orders] };
}

export const moveOn = (state: State, number: number): State => ({
  ...state,
  orders: state.orders.map((order) =>
    order.number === number ? { ...order, stage: Math.min(order.stage + 1, LAST_STAGE) } : order,
  ),
});

/** Puts everything from an old order that is still available on the leaf. */
export const orderAgain = (state: State, order: Order): State => ({
  ...state,
  leaf: Object.fromEntries(Object.entries(order.leaf).filter(([id]) => !state.soldOut.includes(id))),
});

export const toggleSoldOut = (state: State, id: string): State => ({
  ...state,
  soldOut: state.soldOut.includes(id)
    ? state.soldOut.filter((item) => item !== id)
    : [...state.soldOut, id],
});
