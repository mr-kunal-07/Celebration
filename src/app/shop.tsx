"use client";

import Image from "next/image";
import { useRef, useState, useSyncExternalStore, type FormEvent } from "react";

const packages = [
  { id: "proposal-lights", name: "Proposal Backdrop & Lights", category: "Proposals", image: "dinner", price: 4499, includes: "Candlelight, florals and a photo-ready backdrop" },
  { id: "bridal-peach", name: "Peach Bridal Shower Setup", category: "Bridal showers", image: "table", price: 3799, includes: "Paper fans, peach accents and a styled welcome table" },
  { id: "birthday-arch", name: "Peach & Cherry Birthday Setup", category: "Birthdays", image: "hero", price: 3499, includes: "Balloon arch, backdrop and cake plinth" },
  { id: "birthday-balloons", name: "Pastel Balloon Surprise", category: "Birthdays", image: "balloons", price: 1299, includes: "Pastel balloon bunches and foil accents" },
  { id: "baby-welcome", name: "Little Arrival Setup", category: "Baby showers", image: "baby", price: 3999, includes: "Pastel arch, welcome backdrop and teddy styling" },
  { id: "terrace-dinner", name: "Candlelit Terrace Setup", category: "Anniversaries", image: "dinner", price: 5499, includes: "Fairy lights, candles, table styling and roses" },
  { id: "party-table", name: "Peach Party Table Styling", category: "Add-ons", image: "table", price: 1499, includes: "Table accents, paper fans and place settings" },
  { id: "cake-styling", name: "Cake Table Finishing Kit", category: "Add-ons", image: "cake", price: 499, includes: "Candles and topper styling. Cake sold separately." },
];

const products = [
  { id: "birthday-kit", name: "Pastel Birthday Party Kit", category: "Birthday party", image: "product-birthday", price: 799, includes: "Balloons, party hats, plates and a banner" },
  { id: "silver-lotus", name: "German Silver Lotus Gift Set", category: "German silver", image: "product-silver", price: 649, includes: "Decorative lotus bowl and matching spoon" },
  { id: "return-boxes", name: "Pastel Return Gift Boxes", category: "Return gifts", image: "product-gifts", price: 349, includes: "Set of six ribbon gift boxes" },
  { id: "party-bags", name: "Celebration Paper Gift Bags", category: "Gift bags", image: "product-bags", price: 299, includes: "Set of six handled paper gift bags" },
  { id: "peach-drape", name: "Blush Backdrop Drapes", category: "Backdrop fabrics", image: "product-fabric", price: 899, includes: "Two fabric panels for a DIY backdrop" },
  { id: "wedding-envelopes", name: "Wedding Shagun Set", category: "Wedding", image: "product-wedding", price: 449, includes: "Decorative envelopes and a presentation tray" },
  { id: "pastel-balloons", name: "Pastel Balloon Party Pack", category: "Birthday party", image: "balloons", price: 249, includes: "Assorted latex balloons for DIY decoration" },
  { id: "birthday-candles", name: "Slim Birthday Candles", category: "Birthday party", image: "cake", price: 149, includes: "Set of six candles. Cake shown for styling." },
];

const catalog = [
  ...packages.map((item) => ({ ...item, type: "decoration" as const })),
  ...products.map((item) => ({ ...item, type: "product" as const })),
];

const sections = {
  product: { label: "Party products", all: "All products" },
  decoration: { label: "Decoration services", all: "All packages" },
} as const;

type ShopSection = keyof typeof sections;
const currency = new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 });
const cartKey = "celebration-house-cart";
const cartChanged = "celebration-cart-changed";

function subscribe(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(cartChanged, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(cartChanged, callback);
  };
}

function cartSnapshot() {
  return localStorage.getItem(cartKey) ?? "{}";
}

function readCart(snapshot: string): Record<string, number> {
  try {
    const stored = JSON.parse(snapshot) ?? {};
    return Object.fromEntries(catalog.flatMap(({ id }) =>
      Number.isInteger(stored[id]) && stored[id] > 0 && stored[id] <= 99 ? [[id, stored[id]]] : [],
    ));
  } catch {
    return {};
  }
}

export default function Shop() {
  const [section, setSection] = useState<ShopSection>("product");
  const [category, setCategory] = useState("");
  const [search, setSearch] = useState("");
  const [downloaded, setDownloaded] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null);
  const cart = readCart(useSyncExternalStore(subscribe, cartSnapshot, () => "{}"));
  const items = catalog.filter(({ id }) => cart[id]);
  const count = items.reduce((sum, { id }) => sum + cart[id], 0);
  const subtotal = items.reduce((sum, { id, price }) => sum + cart[id] * price, 0);
  const hasProducts = items.some(({ type }) => type === "product");
  const hasDecorations = items.some(({ type }) => type === "decoration");
  const browse = catalog.filter(({ type }) => type === section);
  const categories = ["", ...new Set(browse.map(({ category: label }) => label))];
  const query = search.trim().toLowerCase();
  const visible = browse.filter(({ name, category: occasion, includes }) =>
    (!category || occasion === category) &&
    `${name} ${occasion} ${includes}`.toLowerCase().includes(query),
  );

  function changeQuantity(id: string, adjustment: number) {
    const latest = readCart(cartSnapshot());
    const quantity = Math.min(99, (latest[id] ?? 0) + adjustment);
    if (quantity > 0) latest[id] = quantity;
    else delete latest[id];
    localStorage.setItem(cartKey, JSON.stringify(latest));
    window.dispatchEvent(new Event(cartChanged));
    setDownloaded(false);
  }

  function downloadRequest(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!count) return;
    const details = new FormData(event.currentTarget);
    const request = [
      "Celebration House — Order and booking draft",
      `City: ${details.get("city")}`,
      ...(hasDecorations ? [`Event date: ${details.get("date")}`] : []),
      ...(hasProducts ? [`Delivery address: ${details.get("address")}`, `PIN code: ${details.get("pin")}`] : []),
      "",
      ...items.map(({ id, name, price }) => `${cart[id]} × ${name} — ${currency.format(cart[id] * price)}`),
      "",
      `Estimated subtotal: ${currency.format(subtotal)}`,
      "Sample pricing. Availability and final pricing require confirmation.",
    ].join("\n");
    const url = URL.createObjectURL(new Blob([request], { type: "text/plain;charset=utf-8" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = "celebration-house-order-draft.txt";
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setDownloaded(true);
  }

  function quantityControl(id: string, name: string) {
    if (!cart[id]) {
      return <button type="button" className="shop-add" aria-label={`Add ${name} to cart`} onClick={() => changeQuantity(id, 1)}>Add <span aria-hidden="true">+</span></button>;
    }
    return <div className="shop-stepper">
      <button type="button" aria-label={`Remove one ${name}`} onClick={() => changeQuantity(id, -1)}>−</button>
      <span aria-live="polite">{cart[id]}</span>
      <button type="button" aria-label={`Add one ${name}`} disabled={cart[id] >= 99} onClick={() => changeQuantity(id, 1)}>+</button>
    </div>;
  }

  return (
    <section className="shop section" id="shop" aria-labelledby="shop-heading">
      <div className="shell">
        <div className="shop-heading">
          <div className="section-heading" data-scroll-reveal>
            <h2 id="shop-heading">Shop Celebration House</h2>
            <p>Sample products, packages and prices for preview.</p>
          </div>
          <button type="button" className="button" onClick={() => dialog.current?.showModal()}>View cart ({count})</button>
        </div>
        <div className="shop-modes" role="group" aria-label="Shop department">
          {(Object.keys(sections) as ShopSection[]).map((key) => (
            <button type="button" key={key} aria-pressed={section === key} onClick={() => { setSection(key); setCategory(""); setSearch(""); }}>
              {sections[key].label}
            </button>
          ))}
        </div>
        <label className="shop-search">
          <span>Search {sections[section].label.toLowerCase()}</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder={section === "product" ? "Try balloons, gift bags or fabrics" : "Try birthday, baby shower or terrace"} />
        </label>
        <div className="shop-filters" role="group" aria-label="Filter by category">
          {categories.map((item) => <button type="button" key={item} aria-pressed={category === item} onClick={() => setCategory(item)}>{item || sections[section].all}</button>)}
        </div>
        {visible.length === 0 && <p role="status">No items match your search.</p>}
        <div className="shop-grid">
          {visible.map(({ id, name, image, includes, price }) => (
            <div className="card-reveal" data-scroll-reveal="card" key={id}>
              <article className="service">
                <div className="card-photo"><Image src={`/celebration/${image}.webp`} alt="" fill sizes="(max-width: 650px) 50vw, (max-width: 900px) 33vw, 25vw" /></div>
                <div className="service-copy">
                  <h3>{name}</h3><p>{includes}</p>
                  <div className="shop-card-bottom"><strong>{currency.format(price)}</strong>{quantityControl(id, name)}</div>
                </div>
              </article>
            </div>
          ))}
        </div>
        {count > 0 && <div className="cart-dock"><button type="button" className="button" onClick={() => dialog.current?.showModal()}><span>{count} in cart · {currency.format(subtotal)}</span><span>View cart →</span></button></div>}
        <dialog className="shop-cart" ref={dialog} aria-labelledby="cart-heading">
          <div className="shop-cart-heading"><h2 id="cart-heading">Your cart</h2><button type="button" className="shop-close" aria-label="Close cart" onClick={() => dialog.current?.close()}>×</button></div>
          {items.length === 0 ? <p>Your cart is empty. Add a product or decoration package to get started.</p> : <>
            <ul className="cart-list">{items.map(({ id, name, price }) => <li key={id}><div><strong>{name}</strong><p>{currency.format(price * cart[id])}</p></div>{quantityControl(id, name)}</li>)}</ul>
            <p className="cart-total"><strong>Estimated subtotal</strong><strong>{currency.format(subtotal)}</strong></p>
            <p className="cart-note">Save an order draft with your selected items. Stock, delivery and setup availability require confirmation.</p>
            <form className="planner cart-form" onSubmit={downloadRequest} onChange={() => setDownloaded(false)}>
              <label>City<input name="city" required autoComplete="address-level2" placeholder="e.g. Pune" /></label>
              {hasDecorations && <label>Event date<input name="date" type="date" required /></label>}
              {hasProducts && <>
                <label className="cart-address">Delivery address<textarea name="address" rows={2} autoComplete="street-address" required /></label>
                <label>PIN code<input name="pin" inputMode="numeric" pattern="[1-9][0-9]{5}" autoComplete="postal-code" required /></label>
              </>}
              <button type="submit" className="button">Download order draft ↓</button>
              {downloaded && <p className="form-status" role="status">Your order draft is ready to save.</p>}
            </form>
          </>}
        </dialog>
      </div>
    </section>
  );
}
