import { describe, expect, it } from "vitest";
import { add, canOrder, emptyState, getTotals, moveOn, orderAgain, placeOrder, takeOff, toggleSoldOut } from "./orders";

const address = { name: "Test", street: "1 Test Street", area: "Test", note: "" };
const withDishes = (...ids: string[]) => ids.reduce(add, emptyState);

describe("the leaf", () => {
  it("counts, and drops a dish when the last one is taken off", () => {
    const two = withDishes("idli", "idli");
    expect(two.leaf).toEqual({ idli: 2 });
    expect(takeOff(takeOff(two, "idli"), "idli").leaf).toEqual({});
  });

  it("charges delivery below ₹300 only", () => {
    expect(getTotals({ idli: 1 })).toEqual({ count: 1, subtotal: 45, delivery: 30, total: 75 });
    expect(getTotals({ biryani: 2 })).toMatchObject({ subtotal: 360, delivery: 0, total: 360 });
    expect(getTotals({}).total).toBe(0);
  });

  it("refuses sold-out dishes", () => {
    const soldOut = toggleSoldOut(withDishes("idli"), "idli");
    expect(add(soldOut, "idli").leaf).toEqual({ idli: 1 });
    expect(canOrder(soldOut)).toBe(false);
    expect(placeOrder(soldOut, address, 0).orders).toHaveLength(0);
  });
});

describe("orders", () => {
  it("clears the leaf, numbers orders upwards and stops at the last stage", () => {
    let state = placeOrder(withDishes("coffee"), address, 1);
    state = placeOrder(add(state, "idli"), address, 2);
    expect(state.leaf).toEqual({});
    expect(state.orders.map(({ number }) => number)).toEqual([102, 101]);
    for (let step = 0; step < 6; step++) state = moveOn(state, 101);
    expect(state.orders.map(({ stage }) => stage)).toEqual([0, 3]);
  });

  it("orders again without what has sold out", () => {
    const placed = placeOrder(withDishes("coffee", "idli"), address, 1);
    const later = toggleSoldOut(placed, "idli");
    expect(orderAgain(later, later.orders[0]).leaf).toEqual({ coffee: 1 });
  });
});
