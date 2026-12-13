import Image from "next/image";
import Planner from "./planner";
import Shop from "./shop";
import ScrollReveal from "./scroll-reveal";

const supplies = [
  { title: "Balloons", image: "balloons", description: "Pastel mixes, foil shapes and balloon bouquets." },
  { title: "Candles & toppers", image: "cake", description: "Number candles, sparklers and cake toppers." },
  { title: "Party tableware", image: "table", description: "Coordinated plates, cups, napkins and table accents." },
  { title: "Backdrops & fabrics", image: "baby", description: "Layered fabrics, garlands and photo backdrops in your event colours." },
];

function Brand() {
  return <a className="brand" href="#top"><span aria-hidden="true">✳</span><strong>celebration<small>HOUSE</small></strong></a>;
}

export default function Home() {
  return (
    <ScrollReveal>
      <header className="header">
        <div className="shell header-inner">
          <Brand />
          <nav aria-label="Main navigation">
            <a href="#shop">Shop products & décor</a>
            <a href="#supplies">Décor details</a>
          </nav>
          <a className="button button-small" href="#plan">Plan a party <span aria-hidden="true">↗</span></a>
        </div>
      </header>
      <main>
        <section className="hero shell" aria-labelledby="hero-heading">
          <div className="hero-copy">
            <p className="eyebrow">EVENT DECORATION & STYLING</p>
            <h1 id="hero-heading">Make it a <em>celebration.</em></h1>
            <p>From balloon arches at home to candlelit terrace setups, Celebration House styles birthdays, baby showers and milestones around your occasion.</p>
            <div className="actions">
              <a className="button" href="#shop">Explore the shop <span aria-hidden="true">↗</span></a>
              <a className="text-link" href="#plan">Plan your event <span aria-hidden="true">→</span></a>
            </div>
          </div>
          <div className="hero-photo">
            <Image src="/celebration/hero.webp" alt="Peach and red balloon arch surrounding a birthday cake" fill preload sizes="(max-width: 760px) 100vw, 52vw" />
          </div>
        </section>
        <Shop />
        <section className="shell section" id="supplies">
          <div className="section-heading" data-scroll-reveal><p className="eyebrow">DÉCOR DETAILS</p><h2>Make the setup your own</h2><p>Choose the colours, finishes and details for your occasion.</p></div>
          <div className="supply-grid">
            {supplies.map((item) => (
              <div className="card-reveal" data-scroll-reveal="card" key={item.title}>
                <article className="supply">
                  <div className="card-photo"><Image src={`/celebration/${item.image}.webp`} alt="" fill sizes="(max-width: 760px) 48vw, 25vw" /></div>
                  <h3>{item.title}</h3><p>{item.description}</p>
                </article>
              </div>
            ))}
          </div>
        </section>
        <section className="shell section" id="plan">
          <div className="planning" data-scroll-reveal>
            <div><p className="eyebrow">PARTY PLANNER</p><h2>What are you celebrating?</h2><p>Put your event details and décor ideas into a brief you can save and share.</p></div>
            <Planner />
          </div>
        </section>
      </main>
      <footer className="footer"><div className="shell footer-inner" data-scroll-reveal><Brand /><a className="text-link" href="#top">Back to top ↑</a></div></footer>
    </ScrollReveal>
  );
}
