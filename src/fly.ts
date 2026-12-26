/** Sends a copy of a dish from the menu to its place on the leaf. */
export function fly(from: Element, dishId: string) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  // Wait for the leaf to draw the dish, so there is a place to land.
  requestAnimationFrame(() => {
    const places = document.querySelectorAll(`[data-place="${dishId}"], [data-leaf-bar]`);
    const to = [...places].find((place) => place.getClientRects().length > 0);
    if (!to) return;

    const start = from.getBoundingClientRect();
    const end = to.getBoundingClientRect();
    const x = end.x + end.width / 2 - (start.x + start.width / 2);
    const y = end.y + end.height / 2 - (start.y + start.height / 2);
    const scale = Math.min(end.width, end.height) / start.width;

    const copy = from.cloneNode(true) as HTMLElement;
    copy.classList.add("flying");
    copy.style.cssText = `left:${start.x}px;top:${start.y}px;width:${start.width}px;height:${start.height}px`;
    document.body.append(copy);
    copy.animate(
      [
        { transform: "none" },
        { transform: `translate(${x * 0.55}px, ${y * 0.55 - 90}px) scale(${(1 + scale) / 2}) rotate(-14deg)`, offset: 0.5 },
        { transform: `translate(${x}px, ${y}px) scale(${scale})` },
      ],
      { duration: 480, easing: "cubic-bezier(0.35, 0.1, 0.25, 1)" },
    ).onfinish = () => copy.remove();
  });
}
