import { useEffect, useRef } from "react";
import { Link, NavLink, Route, Routes, useLocation } from "react-router-dom";
import { Checkout } from "./pages/Checkout";
import { Kitchen } from "./pages/Kitchen";
import { Menu } from "./pages/Menu";
import { OrderPage } from "./pages/OrderPage";
import { Orders } from "./pages/Orders";
import { useStore } from "./store";
import { LAST_STAGE } from "./orders";

export function App() {
  const { pathname } = useLocation();
  const { orders } = useStore();
  const active = orders.filter(({ stage }) => stage < LAST_STAGE).length;
  const main = useRef<HTMLElement>(null);
  const firstPage = useRef(true);

  // A new page starts at the top, with the keyboard and screen reader on it.
  useEffect(() => {
    if (firstPage.current) {
      firstPage.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <div className="app">
      <header className="top">
        <Link to="/" className="logo" aria-label="Elai, menu">
          Elai <span lang="ta">இலை</span>
        </Link>
        <nav aria-label="Pages">
          <NavLink to="/">Menu</NavLink>
          <NavLink to="/orders">
            Orders
            {active > 0 && <span className="count" aria-label={`, ${active} on the way`}>{active}</span>}
          </NavLink>
          <NavLink to="/kitchen">Kitchen</NavLink>
        </nav>
      </header>

      <main ref={main} tabIndex={-1}>
        <Routes>
          <Route path="/" element={<Menu />} />
          <Route path="/checkout" element={<Checkout />} />
          <Route path="/orders" element={<Orders />} />
          <Route path="/orders/:number" element={<OrderPage />} />
          <Route path="/kitchen" element={<Kitchen />} />
          <Route
            path="*"
            element={
              <div className="page">
                <h1>Nothing on this plate</h1>
                <p>
                  This page does not exist. <Link to="/">Back to the menu</Link>
                </p>
              </div>
            }
          />
        </Routes>
      </main>

      <footer>
        <p>
          A demo by Jawahar VB. Elai is not a real restaurant: no food is delivered and no payment is taken. Your
          orders stay in this browser.
        </p>
        <a href="https://github.com/vbjawahar-MIT/elai-food-delivery">Source code on GitHub</a>
      </footer>
    </div>
  );
}
