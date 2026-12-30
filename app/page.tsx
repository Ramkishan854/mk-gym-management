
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

const gymPhotos = {
  hero: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=90",
  training: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=85",
  transformation: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=900&q=85",
};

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

  const wa = process.env.NEXT_PUBLIC_GYM_WHATSAPP || "917300146231";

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
            setForm((old) => ({ ...old, plan: setting.value[0].name }));
          }
        }

        const { data: serviceData } = await sb
          .from("services")
          .select("id,name,description,price,active")
          .eq("active", true)
          .order("sort_order");

        if (serviceData) setServices(serviceData);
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
      <style jsx global>{`
        .mkHome {
          --orange: #f47721;
          --orange2: #ff963e;
          --bg: #090b0b;
          --panel: #141717;
          --panel2: #1c2020;
          --white: #f6f6f4;
          --muted: #a6aaa8;
          --line: #303535;
          background: var(--bg);
          color: var(--white);
          font-family: Inter, Arial, sans-serif;
          overflow: hidden;
        }

        .mkHome * { box-sizing: border-box; }
        .mkHome a { color: inherit; text-decoration: none; }
        .mkHome button, .mkHome input, .mkHome select { font: inherit; }
        .mkHome button { cursor: pointer; }
        .mkWrap { width: min(1180px, 92%); margin: auto; }

        .mkTop {
          position: sticky;
          top: 0;
          z-index: 40;
          background: #090b0bf2;
          backdrop-filter: blur(15px);
          border-bottom: 1px solid #292e2e;
        }

        .mkNav {
          height: 76px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .mkBrand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 28px;
          font-weight: 1000;
          font-style: italic;
          letter-spacing: -1px;
        }

        .mkBrandMark {
          width: 43px;
          height: 43px;
          border: 2px solid var(--orange);
          border-radius: 50%;
          display: grid;
          place-items: center;
          color: var(--orange);
          font-size: 13px;
          font-style: normal;
        }

        .mkBrand b { color: var(--orange); }
        .mkBrand small {
          display: block;
          text-align: right;
          font-size: 9px;
          letter-spacing: 2px;
          color: #ddd;
          font-style: normal;
        }

        .mkNavLinks {
          display: flex;
          align-items: center;
          gap: 24px;
          font-size: 12px;
          color: #ddd;
        }

        .mkNavLinks a:hover { color: var(--orange); }

        .mkButton {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          border: 0;
          border-radius: 30px;
          background: var(--orange);
          color: #111 !important;
          padding: 13px 21px;
          font-size: 12px;
          font-weight: 900;
          box-shadow: 0 8px 25px #f4772135;
          transition: .2s;
        }

        .mkButton:hover {
          background: var(--orange2);
          transform: translateY(-2px);
        }

        .mkButton.outline {
          background: transparent;
          color: white !important;
          border: 1px solid #777;
          box-shadow: none;
        }

        .mkMenuButton {
          display: none;
          background: transparent;
          border: 1px solid #555;
          border-radius: 9px;
          color: white;
          padding: 9px 12px;
          font-size: 20px;
        }

        .mkHero {
          min-height: 580px;
          display: grid;
          grid-template-columns: 1.02fr .98fr;
          align-items: center;
          position: relative;
          overflow: hidden;
          background: radial-gradient(ellipse at 80% 40%, #39291e 0%, #15110e 35%, #090b0b 70%);
        }

        .mkHero:after {
          content: "";
          position: absolute;
          inset: 0;
          background: linear-gradient(90deg, #090b0b 0%, #090b0be8 40%, transparent 100%);
          pointer-events: none;
        }

        .mkHeroCopy {
          position: relative;
          z-index: 2;
          padding: 70px 0;
        }

        .mkEyebrow {
          color: var(--orange2);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .mkHero h1 {
          font-size: clamp(48px, 7vw, 88px);
          line-height: .92;
          letter-spacing: -4px;
          margin: 18px 0 12px;
          font-weight: 1000;
          font-style: italic;
        }

        .mkHero h1 span { color: var(--orange); }

        .mkTagline {
          font-size: clamp(20px, 3vw, 30px);
          font-weight: 900;
          font-style: italic;
          letter-spacing: 1px;
        }

        .mkTagline em { color: var(--orange); font-style: normal; }

        .mkHeroCopy > p {
          color: #c3c4c2;
          max-width: 480px;
          line-height: 1.7;
          font-size: 14px;
        }

        .mkHeroActions {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
          margin-top: 27px;
        }

        .mkHeroArt {
          height: 510px;
          position: relative;
          z-index: 1;
          background:
            url("${gymPhotos.hero}") center/cover no-repeat;
          mask-image: linear-gradient(90deg, transparent 0%, #000 18%, #000 100%);
        }

        .mkHeroBadge {
          position: absolute;
          bottom: 28px;
          right: 0;
          background: #101212e8;
          border: 1px solid #555;
          padding: 15px 18px;
          border-radius: 12px;
          z-index: 3;
        }

        .mkHeroBadge strong {
          color: var(--orange2);
          font-size: 20px;
        }

        .mkStats {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          border-block: 1px solid var(--line);
          background: #101313;
        }

        .mkStat {
          text-align: center;
          padding: 20px 10px;
          border-right: 1px solid var(--line);
        }

        .mkStat:last-child { border: 0; }
        .mkStat b {
          display: block;
          color: var(--orange);
          font-size: 23px;
        }

        .mkStat span { color: var(--muted); font-size: 12px; }

        .mkSection { padding: 76px 0; }

        .mkSectionHead {
          text-align: center;
          margin-bottom: 34px;
        }

        .mkKicker {
          color: var(--orange);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 2px;
        }

        .mkSection h2 {
          font-size: clamp(29px, 4vw, 43px);
          margin: 9px 0;
          font-style: italic;
        }

        .mkSectionHead p {
          color: var(--muted);
          margin: 0;
          font-size: 14px;
        }

        .mkCards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 15px;
        }

        .mkCard {
          background: linear-gradient(145deg, #191d1d, #0e1111);
          border: 1px solid #383d3d;
          border-radius: 17px;
          padding: 22px;
          position: relative;
          overflow: hidden;
          transition: .2s;
        }

        .mkCard:hover {
          border-color: var(--orange);
          transform: translateY(-4px);
        }

        .mkCard h3 { margin: 13px 0 7px; font-size: 18px; }
        .mkCardIcon { font-size: 25px; color: var(--orange); }

        .mkPrice {
          font-size: 34px;
          font-weight: 1000;
          color: var(--orange);
          margin: 12px 0;
        }

        .mkMuted {
          color: var(--muted);
          font-size: 13px;
          line-height: 1.6;
        }

        .mkCard .mkButton { width: 100%; margin-top: 13px; padding: 11px; }

        .mkBest {
          border-color: var(--orange);
          box-shadow: 0 0 28px #f477211c;
        }

        .mkBest:before {
          content: "POPULAR";
          position: absolute;
          right: -26px;
          top: 17px;
          transform: rotate(35deg);
          background: var(--orange);
          color: #111;
          font-size: 9px;
          font-weight: 1000;
          padding: 5px 34px;
        }

        .mkTransform {
          background: linear-gradient(120deg, #21160f, #0b0d0d 65%);
          border-block: 1px solid #382a20;
        }

        .mkTransform .mkCard { padding: 26px; }
        .mkTransform .mkPrice { color: var(--orange2); }

        .mkTick {
          color: var(--orange);
          font-weight: 900;
          margin-right: 8px;
        }

        .mkPhotoCards {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 18px;
        }

        .mkPhotoCard {
          min-height: 280px;
          border-radius: 17px;
          overflow: hidden;
          position: relative;
          display: flex;
          align-items: end;
          padding: 25px;
          background-size: cover;
          background-position: center;
          isolation: isolate;
        }

        .mkPhotoCard:before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(0deg, #080b0bf2, #080b0b05 85%);
        }

        .mkPhotoCard.one { background-image: url("${gymPhotos.training}"); }
        .mkPhotoCard.two { background-image: url("${gymPhotos.transformation}"); }

        .mkPhotoCard h3 {
          font-size: 25px;
          margin: 0 0 7px;
        }

        .mkPhotoCard p {
          margin: 0;
          color: #ddd;
          font-size: 13px;
          line-height: 1.6;
        }

        .mkFeatures {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 12px;
        }

        .mkFeature {
          border: 1px solid var(--line);
          border-radius: 13px;
          padding: 20px 12px;
          text-align: center;
          background: #111414;
        }

        .mkFeature b {
          display: block;
          font-size: 27px;
          margin-bottom: 9px;
        }

        .mkFeature span { font-size: 12px; color: #ccc; }

        .mkContact {
          background: linear-gradient(120deg, #21160f, #101313);
          border-block: 1px solid #49301e;
        }

        .mkContactGrid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 25px;
          align-items: center;
        }

        .mkContactPanel {
          padding: 25px;
          border: 1px solid #393d3d;
          border-radius: 18px;
          background: #0b0e0e;
        }

        .mkContactPanel h3 { font-size: 24px; margin: 0 0 10px; }
        .mkContactActions { display: flex; gap: 10px; flex-wrap: wrap; margin-top: 18px; }

        .mkServiceCard {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          padding: 20px 0;
          border-bottom: 1px solid var(--line);
        }

        .mkServiceCard h3 { margin: 0 0 6px; font-size: 17px; }
        .mkServiceCard p { margin: 0; color: var(--muted); font-size: 13px; }

        .mkServiceCard strong { color: var(--orange); white-space: nowrap; }

        .mkFooter {
          padding: 30px 0;
          color: #999;
          font-size: 12px;
          border-top: 1px solid var(--line);
        }

        .mkFooterInner {
          display: flex;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .mkFooter a { color: var(--orange2); font-weight: 900; }

        .mkFloatWa {
          position: fixed;
          right: 17px;
          bottom: 18px;
          z-index: 30;
          background: #1fbf66;
          color: white !important;
          border-radius: 50px;
          padding: 13px 17px;
          font-weight: 900;
          box-shadow: 0 8px 25px #0008;
        }

        .mkMobileBar { display: none; }

        .mkModal {
          display: none;
          position: fixed;
          inset: 0;
          background: #000c;
          z-index: 70;
          align-items: center;
          justify-content: center;
          padding: 15px;
        }

        .mkModal.show { display: flex; }

        .mkModalBox {
          background: #111515;
          border: 1px solid #484c4c;
          border-top: 4px solid var(--orange);
          border-radius: 18px;
          width: min(430px, 100%);
          padding: 25px;
          max-height: 92svh;
          overflow-y: auto;
          position: relative;
        }

        .mkModalBox h2 { margin-top: 0; }

        .mkField { display: grid; gap: 6px; margin: 12px 0; }
        .mkField label { font-size: 12px; color: #bbb; }

        .mkField input, .mkField select {
          width: 100%;
          background: #080a0a;
          color: white;
          border: 1px solid #444;
          border-radius: 9px;
          padding: 12px;
          outline: none;
        }

        .mkField input:focus, .mkField select:focus { border-color: var(--orange); }

        .mkClose {
          position: absolute;
          right: 13px;
          top: 8px;
          border: 0;
          background: none;
          color: white;
          font-size: 28px;
        }

        @media(max-width: 850px) {
          .mkNavLinks {
            display: none;
            position: absolute;
            top: 76px;
            left: 0;
            right: 0;
            background: #0b0d0d;
            border-bottom: 1px solid #333;
            padding: 20px;
            flex-direction: column;
            align-items: stretch;
          }

          .mkNavLinks.open { display: flex; }
          .mkMenuButton { display: block; }
          .mkNav > .mkButton { display: none; }

          .mkHero { grid-template-columns: 1fr; min-height: unset; }
          .mkHeroCopy { padding: 40px 0 30px; }
          .mkHeroArt {
            height: 330px;
            grid-row: 1;
            mask-image: linear-gradient(180deg, #000 65%, transparent);
          }

          .mkHero:after { background: linear-gradient(0deg, #090b0b 0%, transparent 65%); }
          .mkHero h1 { font-size: 62px; }
          .mkCards { grid-template-columns: repeat(2, 1fr); }
          .mkFeatures { grid-template-columns: repeat(3, 1fr); }
          .mkStats { grid-template-columns: repeat(2, 1fr); }
          .mkStat:nth-child(2) { border-right: 0; }
          .mkStat:nth-child(-n+2) { border-bottom: 1px solid var(--line); }
          .mkContactGrid { grid-template-columns: 1fr; }
          .mkSection { padding: 58px 0; }
        }

        @media(max-width: 480px) {
          .mkWrap { width: 91%; }
          .mkBrand { font-size: 24px; }
          .mkBrandMark { width: 38px; height: 38px; }
          .mkHero h1 { font-size: 53px; letter-spacing: -3px; }
          .mkHeroArt { height: 260px; }
          .mkHeroCopy { padding-top: 28px; }
          .mkHeroCopy > p { font-size: 14px; }
          .mkHeroActions .mkButton { flex: 1; }
          .mkCards { gap: 9px; }
          .mkCard { padding: 16px 13px; }
          .mkCard h3 { font-size: 15px; }
          .mkPrice { font-size: 27px; }
          .mkCard .mkButton { font-size: 10px; padding: 10px 6px; }
          .mkPhotoCards { grid-template-columns: 1fr; }
          .mkPhotoCard { min-height: 250px; }
          .mkFeatures { grid-template-columns: repeat(2, 1fr); }
          .mkServiceCard { align-items: flex-start; flex-wrap: wrap; }
          .mkServiceCard button { margin-left: auto; }
          .mkFooterInner { display: block; line-height: 2; }
          .mkMobileBar {
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 35;
            background: #090b0bf5;
            border-top: 1px solid #393d3d;
            padding: 9px 3px calc(9px + env(safe-area-inset-bottom));
          }

          .mkMobileBar a {
            display: flex;
            flex-direction: column;
            align-items: center;
            gap: 3px;
            color: #ccc;
            font-size: 9px;
          }

          .mkMobileBar span { color: var(--orange); font-size: 18px; }
          .mkFloatWa { bottom: 78px; right: 12px; }
          .mkModalBox { padding: 22px; }
        }
      `}</style>

      <header className="mkTop">
        <div className="mkWrap mkNav">
          <a href="#home" className="mkBrand">
            <span className="mkBrandMark">MK</span>
            <span>MK <b>GYM</b><small>MY LIFE. MY STYLE.</small></span>
          </a>

          <nav className={`mkNavLinks ${menuOpen ? "open" : ""}`}>
            <a href="#home" onClick={() => setMenuOpen(false)}>Home</a>
            <a href="#membership" onClick={() => setMenuOpen(false)}>Membership</a>
            <a href="#transformation" onClick={() => setMenuOpen(false)}>Transformation</a>
            <a href="#products" onClick={() => setMenuOpen(false)}>Products</a>
            <a href="#facilities" onClick={() => setMenuOpen(false)}>Facilities</a>
            <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
            <a href="/login">Owner Login</a>
          </nav>

          <button className="mkButton" onClick={() => setJoin(true)}>JOIN NOW ↗</button>
          <button className="mkMenuButton" onClick={() => setMenuOpen(!menuOpen)}>
            ☰
          </button>
        </div>
      </header>

      <section className="mkHero" id="home">
        <div className="mkWrap mkHeroCopy">
          <div className="mkEyebrow">TRAIN HARD. LIVE STRONG.</div>
          <h1>MK <span>GYM</span></h1>
          <div className="mkTagline">MY LIFE. <em>MY STYLE.</em></div>
          <p>
            Build strength. Improve your health. Push your limits.
            Start your fitness journey with the right guidance
            and a stronger mindset.
          </p>
          <div className="mkHeroActions">
            <a href="#membership" className="mkButton">Explore Membership ↗</a>
            <a href={`https://wa.me/${wa}`} className="mkButton outline">WhatsApp Us</a>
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
        <div className="mkStat"><b>01</b><span>Stronger Body</span></div>
        <div className="mkStat"><b>02</b><span>Expert Guidance</span></div>
        <div className="mkStat"><b>03</b><span>Personal Training</span></div>
        <div className="mkStat"><b>04</b><span>Better Lifestyle</span></div>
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
              <article className={`mkCard ${i === 1 ? "mkBest" : ""}`} key={p.name}>
                <div className="mkCardIcon">✦</div>
                <h3>{p.name}</h3>
                <div className="mkPrice">₹{Number(p.price).toLocaleString("en-IN")}</div>
                <p className="mkMuted">Gym membership plan. Contact us for details.</p>
                <button className="mkButton" onClick={() => selectPlan(p.name)}>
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
            <p>Focused plans for weight gain and weight loss goals.</p>
          </div>

          {transformationPlans.length > 0 ? (
            <div className="mkCards">
              {transformationPlans.map((p) => (
                <article className="mkCard" key={p.name}>
                  <div className="mkCardIcon">🏋️</div>
                  <h3>{p.name}</h3>
                  <div className="mkPrice">₹{Number(p.price).toLocaleString("en-IN")}</div>
                  <p className="mkMuted">
                    Focused training plan. Ask our team for more details.
                  </p>
                  <button className="mkButton" onClick={() => selectPlan(p.name)}>
                    Enquire Now ↗
                  </button>
                </article>
              ))}
            </div>
          ) : (
            <div className="mkPhotoCards">
              <article className="mkPhotoCard one">
                <div><h3>Strength Training</h3><p>Build strength and improve your fitness.</p></div>
              </article>
              <article className="mkPhotoCard two">
                <div><h3>Fitness Transformation</h3><p>Stay consistent and work towards your goals.</p></div>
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
            <button className="mkButton" onClick={() => whatsapp("Hello MK GYM! Please share details about available supplements and products.")}>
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
            <p>A place to work hard, stay consistent and grow stronger.</p>
          </div>

          <div className="mkFeatures">
            <div className="mkFeature"><b>🏋️</b><span>Modern Equipment</span></div>
            <div className="mkFeature"><b>👊</b><span>Trainer Guidance</span></div>
            <div className="mkFeature"><b>⚡</b><span>Personal Training</span></div>
            <div className="mkFeature"><b>❤️</b><span>Fitness Lifestyle</span></div>
            <div className="mkFeature"><b>🥗</b><span>Nutrition Guidance</span></div>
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
                  <strong>₹{Number(s.price).toLocaleString("en-IN")}</strong>
                )}
                <button
                  className="mkButton"
                  onClick={() => whatsapp(`Hello MK GYM! I want details about ${s.name}.`)}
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
            <h2>Make Your Move.<br />Join MK GYM.</h2>
            <p className="mkMuted">
              Call or WhatsApp us to ask about plans, admission,
              timings and availability.
            </p>
            <div className="mkContactActions">
              <a className="mkButton" href="tel:7300146231">☎ Call 7300146231</a>
              <a className="mkButton outline" href={`https://wa.me/${wa}`}>WhatsApp ↗</a>
            </div>
          </div>

          <div className="mkContactPanel">
            <h3>Apply for Membership</h3>
            <p className="mkMuted">Send your details directly to MK GYM on WhatsApp.</p>
            <button className="mkButton" onClick={() => setJoin(true)}>
              Apply for Membership ↗
            </button>
          </div>
        </div>
      </section>

      <footer className="mkFooter">
        <div className="mkWrap mkFooterInner">
          <div><strong>MK GYM — MY LIFE. MY STYLE.</strong></div>
          <div>Contact: 7300146231 · <a href={`https://wa.me/${wa}`}>WhatsApp</a></div>
          <a href="/login">Owner Login</a>
        </div>
      </footer>

      <a className="mkFloatWa" href={`https://wa.me/${wa}`} target="_blank" rel="noreferrer">
        ☎ WhatsApp
      </a>

      <nav className="mkMobileBar">
        <a href="#home"><span>⌂</span>Home</a>
        <a href="#membership"><span>▦</span>Plans</a>
        <a href="#transformation"><span>✦</span>Transform</a>
        <a href="#products"><span>◈</span>Shop</a>
        <a href="#contact"><span>☎</span>Contact</a>
      </nav>

      <div className={`mkModal ${join ? "show" : ""}`} onClick={(e) => {
        if (e.target === e.currentTarget) setJoin(false);
      }}>
        <form className="mkModalBox" onSubmit={submitJoin}>
          <button type="button" className="mkClose" onClick={() => setJoin(false)}>×</button>
          <div className="mkKicker">MEMBERSHIP ENQUIRY</div>
          <h2>Apply for Membership</h2>

          <div className="mkField">
            <label>Your full name</label>
            <input
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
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
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              placeholder="10-digit mobile number"
            />
          </div>

          <div className="mkField">
            <label>Interested in</label>
            <select
              value={form.plan}
              onChange={(e) => setForm({ ...form, plan: e.target.value })}
            >
              {plans.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.name} - ₹{Number(p.price).toLocaleString("en-IN")}
                </option>
              ))}
            </select>
          </div>

          <button className="mkButton" type="submit" style={{ width: "100%" }}>
            Submit Application ↗
          </button>
          <p className="mkMuted">
            Your details will open in WhatsApp. Press Send there to complete your enquiry.
          </p>
        </form>
      </div>
    </main>
  );
}
