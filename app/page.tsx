
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type Plan = { name: string; price: number };

type Service = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  active: boolean;
};

const defaultPlans: Plan[] = [
  { name: "1 Month Membership", price: 450 },
  { name: "3 Months Membership", price: 1200 },
  { name: "6 Months Membership", price: 2100 },
  { name: "1 Year Membership", price: 4800 },
  { name: "3 Months Transformation", price: 2000 },
  { name: "6 Months Transformation", price: 4000 },
];

function getCrossedPrice(price: number) {
  return Math.ceil((Number(price) * 1.2) / 10) * 10;
}

function formatPrice(price: number) {
  return `₹${Number(price).toLocaleString("en-IN")}`;
}

function PriceDisplay({ price }: { price: number }) {
  return (
    <div className="mkPriceBox">
      <div className="mkPrice">{formatPrice(price)}</div>
      <div className="mkPriceOffer">
        <span className="mkOldPrice">
          {formatPrice(getCrossedPrice(price))}
        </span>
        <span className="mkDiscount">SPECIAL PRICE</span>
      </div>
    </div>
  );
}

export default function Home() {
  const [plans, setPlans] = useState<Plan[]>(defaultPlans);
  const [services, setServices] = useState<Service[]>([]);
  const [join, setJoin] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const [form, setForm] = useState({
    name: "",
    phone: "",
    plan: defaultPlans[0].name,
  });

  const wa =
    process.env.NEXT_PUBLIC_GYM_WHATSAPP || "917300146231";

  useEffect(() => {
    async function loadData() {
      try {
        const sb = createClient();

        const { data: setting } = await sb
          .from("settings")
          .select("value")
          .eq("key", "membership_plans")
          .maybeSingle();

        if (setting?.value && Array.isArray(setting.value)) {
          setPlans(setting.value);

          if (setting.value[0]?.name) {
            setForm((old) => ({
              ...old,
              plan: setting.value[0].name,
            }));
          }
        }

        const { data: serviceData } = await sb
          .from("services")
          .select("id,name,description,price,active")
          .eq("active", true)
          .order("sort_order");

        if (serviceData) {
          setServices(serviceData);
        }
      } catch (error) {
        console.error("Homepage data error:", error);
      }
    }

    loadData();
  }, []);

  function whatsapp(message: string) {
    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function selectPlan(plan: string) {
    setForm((old) => ({ ...old, plan }));
    setJoin(true);
  }

  function submitJoin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const selected = plans.find((p) => p.name === form.plan);
    const price = selected?.price ?? "Please confirm";

    whatsapp(
      `Hello MK GYM! I want to apply for membership.\n\nName: ${form.name}\nMobile: ${form.phone}\nPlan: ${form.plan}\nPrice: Rs. ${price}`
    );
  }

  const membershipPlans = plans.filter(
    (p) => !p.name.toLowerCase().includes("transformation")
  );

  const transformationPlans = plans.filter(
    (p) => p.name.toLowerCase().includes("transformation")
  );

  return (
    <main className="mkHome">
      <header className="mkTop">
        <div className="mkWrap mkNav">
          <a
            href="/race"
            className="mkBrand"
            aria-label="Play MK Gym Racing"
            title="Play MK Gym Racing"
          >
            <span className="mkBrandMark">MK</span>
            <span>
              MK <b>GYM</b>
              <small>MY LIFE. MY STYLE.</small>
            </span>
          </a>

          <nav className={`mkNavLinks ${menuOpen ? "open" : ""}`}>
            <a href="#home" onClick={() => setMenuOpen(false)}>
              Home
            </a>
            <a href="#membership" onClick={() => setMenuOpen(false)}>
              Membership
            </a>
            <a href="#transformation" onClick={() => setMenuOpen(false)}>
              Transformation
            </a>
            <a href="#products" onClick={() => setMenuOpen(false)}>
              Products
            </a>
            <a href="#facilities" onClick={() => setMenuOpen(false)}>
              Facilities
            </a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>
              Contact
            </a>
            <a href="/login">Member Login</a>
          </nav>

          <button className="mkButton" onClick={() => setJoin(true)}>
            JOIN NOW ↗
          </button>

          <button
            className="mkMenuButton"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            ☰
          </button>
        </div>
      </header>

      <section className="mkHero" id="home">
        <div className="mkWrap mkHeroCopy">
          <div className="mkEyebrow">TRAIN HARD. LIVE STRONG.</div>

          <h1>
            MK <span>GYM</span>
          </h1>

          <div className="mkTagline">
            MY LIFE. <em>MY STYLE.</em>
          </div>

          <p>
            Build strength. Improve your health. Push your limits.
            Start your fitness journey with the right guidance
            and a stronger mindset.
          </p>

          <div className="mkHeroActions">
            <a href="#membership" className="mkButton">
              Explore Membership ↗
            </a>

            <a href={`https://wa.me/${wa}`} className="mkButton outline">
              WhatsApp Us
            </a>
          </div>
        </div>

        <div className="mkHeroArt">
          <div className="mkHeroBadge">
            <strong>YOUR FITNESS.</strong>
            <div className="mkMuted">YOUR RULES.</div>
          </div>
        </div>
      </section>

      <div className="mkStats">
        <div className="mkStat">
          <b>01</b>
          <span>Stronger Body</span>
        </div>
        <div className="mkStat">
          <b>02</b>
          <span>Expert Guidance</span>
        </div>
        <div className="mkStat">
          <b>03</b>
          <span>Personal Training</span>
        </div>
        <div className="mkStat">
          <b>04</b>
          <span>Better Lifestyle</span>
        </div>
      </div>

      <section className="mkSection" id="membership">
        <div className="mkWrap">
          <div className="mkSectionHead">
            <div className="mkKicker">MEMBERSHIP PLANS</div>
            <h2>Choose Your Plan</h2>
            <p>Get started today. Your next version begins here.</p>
          </div>

          <div className="mkCards">
            {membershipPlans.map((p, i) => (
              <article
                className={`mkCard ${i === 1 ? "mkBest" : ""}`}
                key={p.name}
              >
                <div className="mkCardIcon">✦</div>
                <h3>{p.name}</h3>

                <PriceDisplay price={p.price} />

                <p className="mkMuted">
                  Gym membership plan. Contact us for details.
                </p>

                <button
                  className="mkButton"
                  onClick={() => selectPlan(p.name)}
                >
                  Select Plan ↗
                </button>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mkSection mkTransform" id="transformation">
        <div className="mkWrap">
          <div className="mkSectionHead">
            <div className="mkKicker">PERSONAL TRANSFORMATION</div>
            <h2>Transform Your Body</h2>
            <p>
              Focused plans for weight gain and weight loss goals.
            </p>
          </div>

          {transformationPlans.length > 0 ? (
            <div className="mkCards">
              {transformationPlans.map((p) => (
                <article className="mkCard" key={p.name}>
                  <div className="mkCardIcon">🏋️</div>
                  <h3>{p.name}</h3>

                  <PriceDisplay price={p.price} />

                  <p className="mkMuted">
                    Focused training plan. Ask our team for more details.
                  </p>

                  <button
                    className="mkButton"
                    onClick={() => selectPlan(p.name)}
                  >
                    Enquire Now ↗
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="mkPhotoCards">
              <article className="mkPhotoCard one">
                <div>
                  <h3>Strength Training</h3>
                  <p>Build strength and improve your fitness.</p>
                </div>
              </article>

              <article className="mkPhotoCard two">
                <div>
                  <h3>Fitness Transformation</h3>
                  <p>Stay consistent and work towards your goals.</p>
                </div>
              </article>
            </div>
          )}
        </div>
      </section>

      <section className="mkSection" id="products">
        <div className="mkWrap">
          <div className="mkSectionHead">
            <div className="mkKicker">SUPPLEMENTS & PRODUCTS</div>
            <h2>Fuel Your Performance</h2>
            <p>Ask us about product availability and purchases.</p>
          </div>

          <div className="mkContactPanel" style={{ textAlign: "center" }}>
            <div className="mkCardIcon">🥤</div>
            <h3>Fitness Essentials</h3>

            <p className="mkMuted">
              Contact MK GYM to enquire about available supplements,
              nutrition products and current stock.
            </p>

            <button
              className="mkButton"
              onClick={() =>
                whatsapp(
                  "Hello MK GYM! Please share details about available supplements and products."
                )
              }
            >
              Enquire About Products ↗
            </button>
          </div>
        </div>
      </section>

      <section className="mkSection" id="facilities">
        <div className="mkWrap">
          <div className="mkSectionHead">
            <div className="mkKicker">WHY MK GYM</div>
            <h2>Built For Your Goals</h2>
            <p>
              A place to work hard, stay consistent and grow stronger.
            </p>
          </div>

          <div className="mkFeatures">
            <div className="mkFeature">
              <b>🏋️</b>
              <span>Modern Equipment</span>
            </div>
            <div className="mkFeature">
              <b>👊</b>
              <span>Trainer Guidance</span>
            </div>
            <div className="mkFeature">
              <b>⚡</b>
              <span>Personal Training</span>
            </div>
            <div className="mkFeature">
              <b>❤️</b>
              <span>Fitness Lifestyle</span>
            </div>
            <div className="mkFeature">
              <b>🥗</b>
              <span>Nutrition Guidance</span>
            </div>
          </div>
        </div>
      </section>

      {services.length > 0 && (
        <section className="mkSection" id="services">
          <div className="mkWrap">
            <div className="mkSectionHead">
              <div className="mkKicker">GYM SERVICES</div>
              <h2>Explore Our Services</h2>
            </div>

            {services.map((s) => (
              <article className="mkServiceCard" key={s.id}>
                <div>
                  <h3>{s.name}</h3>
                  <p>{s.description}</p>
                </div>

                {s.price !== null && s.price !== undefined && (
                  <PriceDisplay price={s.price} />
                )}

                <button
                  className="mkButton"
                  onClick={() =>
                    whatsapp(
                      `Hello MK GYM! I want details about ${s.name}.`
                    )
                  }
                >
                  Enquire ↗
                </button>
              </article>
            ))}
          </div>
        </section>
      )}

      <section className="mkSection mkContact" id="contact">
        <div className="mkWrap mkContactGrid">
          <div>
            <div className="mkKicker">READY TO START?</div>

            <h2>
              Make Your Move.
              <br />
              Join MK GYM.
            </h2>

            <p className="mkMuted">
              Call or WhatsApp us to ask about plans, admission,
              timings and availability.
            </p>

            <div className="mkContactActions">
              <a className="mkButton" href="tel:7300146231">
                ☎ Call 7300146231
              </a>

              <a className="mkButton outline" href={`https://wa.me/${wa}`}>
                WhatsApp ↗
              </a>
            </div>
          </div>

          <div className="mkContactPanel">
            <h3>Apply for Membership</h3>

            <p className="mkMuted">
              Send your details directly to MK GYM on WhatsApp.
            </p>

            <button className="mkButton" onClick={() => setJoin(true)}>
              Apply for Membership ↗
            </button>
          </div>
        </div>
      </section>

      <footer className="mkFooter">
        <div className="mkWrap mkFooterInner">
          <div>
            <strong>MK GYM — MY LIFE. MY STYLE.</strong>
          </div>

          <div>
            Contact: 7300146231 ·{" "}
            <a href={`https://wa.me/${wa}`}>WhatsApp</a>
          </div>

          <a href="/login">Member Login</a>
        </div>
      </footer>

      <a
        className="mkFloatWa"
        href={`https://wa.me/${wa}`}
        target="_blank"
        rel="noreferrer"
      >
        ☎ WhatsApp
      </a>

      <nav className="mkMobileBar">
        <a href="#home">
          <span>⌂</span>Home
        </a>
        <a href="#membership">
          <span>▦</span>Plans
        </a>
        <a href="#transformation">
          <span>✦</span>Transform
        </a>
        <a href="#products">
          <span>◈</span>Shop
        </a>
        <a href="#contact">
          <span>☎</span>Contact
        </a>
      </nav>

      <div
        className={`mkModal ${join ? "show" : ""}`}
        onClick={(e) => {
          if (e.target === e.currentTarget) setJoin(false);
        }}
      >
        <form className="mkModalBox" onSubmit={submitJoin}>
          <button
            type="button"
            className="mkClose"
            onClick={() => setJoin(false)}
          >
            ×
          </button>

          <div className="mkKicker">MEMBERSHIP ENQUIRY</div>
          <h2>Apply for Membership</h2>

          <div className="mkField">
            <label>Your full name</label>
            <input
              required
              value={form.name}
              onChange={(e) =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Enter your name"
            />
          </div>

          <div className="mkField">
            <label>Mobile number</label>
            <input
              required
              pattern="[0-9]{10}"
              maxLength={10}
              inputMode="numeric"
              value={form.phone}
              onChange={(e) =>
                setForm({ ...form, phone: e.target.value })
              }
              placeholder="10-digit mobile number"
            />
          </div>

          <div className="mkField">
            <label>Interested in</label>
            <select
              value={form.plan}
              onChange={(e) =>
                setForm({ ...form, plan: e.target.value })
              }
            >
              {plans.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} - {formatPrice(p.price)}
                </option>
              ))}
            </select>
          </div>

          <button
            className="mkButton"
            type="submit"
            style={{ width: "100%" }}
          >
            Submit Application ↗
          </button>

          <p className="mkMuted">
            Your details will open in WhatsApp. Press Send there to
            complete your enquiry.
          </p>
        </form>
      </div>
    </main>
  );
}
