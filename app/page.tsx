
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type Service = {
  id: string;
  name: string;
  description: string;
  price: number | null;
  active: boolean;
};

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [plans, setPlans] = useState<any[]>([
    { name: "1 Month", price: 450 },
    { name: "3 Months", price: 1200 },
    { name: "6 Months", price: 2100 },
    { name: "1 Year", price: 4800 },
    { name: "3 Months Transformation", price: 2000 },
    { name: "6 Months Transformation", price: 4000 },
  ]);

  const [join, setJoin] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    place: "",
    plan: "1 Month",
  });

  const wa = process.env.NEXT_PUBLIC_GYM_WHATSAPP || "917300146231";

  useEffect(() => {
    (async () => {
      const sb = createClient();

      const { data } = await sb
        .from("services")
        .select("id,name,description,price,active")
        .eq("active", true)
        .order("sort_order");

      if (data?.length) setServices(data);

      const { data: setting } = await sb
        .from("settings")
        .select("value")
        .eq("key", "membership_plans")
        .maybeSingle();

      if (setting?.value) setPlans(setting.value);
    })();
  }, []);

  function sendJoin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const price =
      plans.find((p) => p.name === form.plan)?.price ?? "Confirm at gym";

    const message = `MK GYM ADMISSION ENQUIRY
Name: ${form.name}
Mobile: ${form.phone}
Place: ${form.place}
Plan: ${form.plan}
Price: Rs. ${price}`;

    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function askService(name: string) {
    const message = `Hello MK GYM, I want details about ${name}. Please contact me.`;

    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const fallbackServices = [
    {
      name: "Personal Training",
      description: "Personalised fitness guidance and professional training support.",
      price: null,
    },
    {
      name: "Weight Transformation",
      description: "Structured weight gain and weight loss guidance.",
      price: null,
    },
    {
      name: "Pintola Oats",
      description: "Nutrition essentials for your fitness journey.",
      price: 520,
    },
    {
      name: "Creatine",
      description: "Ask us about available brands and pack sizes.",
      price: 530,
    },
  ];

  const visibleServices = services.length ? services : fallbackServices;

  return (
    <main className="mk">
      <style jsx global>{`
        :root {
          --white: #FEF9F5;
          --lime: #AFFA01;
          --soft: #CFED8A;
          --black: #050505;
          --line: rgba(175,250,1,.25);
        }

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }

        .mk {
          min-height: 100vh;
          background: var(--black);
          color: var(--white);
          font-family: Arial, Helvetica, sans-serif;
          overflow: hidden;
        }

        .mkHeader {
          height: 78px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #050505;
          border-bottom: 1px solid var(--line);
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .mkLogo {
          color: var(--white);
          text-decoration: none;
          font-size: 29px;
          font-weight: 1000;
          letter-spacing: -2px;
        }

        .mkLogo span { color: var(--lime); }

        .mkLogo small {
          display: block;
          color: #aaa;
          font-size: 9px;
          letter-spacing: 4px;
          margin-top: 4px;
        }

        .mkLinks {
          display: flex;
          align-items: center;
          gap: 27px;
        }

        .mkLinks a {
          color: #ddd;
          text-decoration: none;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
        }

        .mkLinks a:hover { color: var(--lime); }

        .mkLinks .mkHeaderJoin {
          background: var(--lime);
          color: #080808;
          padding: 14px 19px;
        }

        .mkMobileJoin { display: none; }

        /* HERO WITH MALE GYM WORKOUT PHOTO */

        .mkHero {
          min-height: 720px;
          position: relative;
          display: flex;
          align-items: center;
          padding: 90px 9%;
          isolation: isolate;
          background-image:
            linear-gradient(90deg,
              rgba(0,0,0,.97) 0%,
              rgba(0,0,0,.88) 36%,
              rgba(0,0,0,.48) 72%,
              rgba(0,0,0,.35) 100%),
            linear-gradient(0deg,rgba(0,0,0,.55),transparent 55%),
            url("https://images.unsplash.com/photo-1661439193765-392d81462003?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=85&w=2200");

          background-size: cover;
          background-position: center 40%;
          background-repeat: no-repeat;
        }

        .mkHero:after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(
            120deg,
            rgba(175,250,1,.09),
            transparent 45%
          );
          pointer-events: none;
        }

        .mkHeroContent {
          max-width: 700px;
          position: relative;
          z-index: 2;
        }

        .mkEyebrow {
          color: var(--lime);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 5px;
          margin: 0 0 27px;
        }

        .mkHero h1 {
          font-size: clamp(80px,12vw,150px);
          line-height: .82;
          letter-spacing: -10px;
          font-weight: 1000;
          margin: 0;
          text-shadow: 0 5px 30px #000;
        }

        .mkHero h1 span {
          display: block;
          color: var(--lime);
        }

        .mkHero h2 {
          color: var(--soft);
          font-size: 14px;
          letter-spacing: 7px;
          margin: 36px 0 20px;
        }

        .mkHeroText {
          color: #ddd;
          max-width: 440px;
          font-size: 15px;
          line-height: 1.9;
          margin-bottom: 35px;
        }

        .mkButton {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          padding: 18px 28px;
          background: var(--lime);
          border: 1px solid var(--lime);
          color: #080808;
          text-decoration: none;
          font-size: 11px;
          font-weight: 1000;
          letter-spacing: 1.5px;
          cursor: pointer;
          transition: .2s;
        }

        .mkButton:hover {
          background: var(--soft);
          transform: translateY(-3px);
        }

        .mkHeroLabel {
          position: absolute;
          right: 5%;
          bottom: 35px;
          color: var(--lime);
          font-size: 9px;
          letter-spacing: 4px;
          writing-mode: vertical-rl;
        }

        .mkStrip {
          background: var(--lime);
          color: #080808;
          padding: 23px 7%;
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 20px;
        }

        .mkStripItem {
          border-right: 1px solid rgba(0,0,0,.25);
          padding-right: 20px;
        }

        .mkStripItem:last-child { border: 0; }

        .mkStripItem strong {
          display: block;
          font-size: 23px;
          font-weight: 1000;
        }

        .mkStripItem span {
          display: block;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 2px;
          margin-top: 6px;
        }

        .mkSection {
          padding: 100px 8%;
          background: var(--black);
          color: var(--white);
        }

        .mkSectionAlt { background: #101010; }

        .mkHeading {
          max-width: 700px;
          margin-bottom: 45px;
        }

        .mkHeading small {
          color: var(--lime);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 4px;
        }

        .mkHeading h2 {
          font-size: clamp(37px,5vw,62px);
          line-height: 1;
          letter-spacing: -3px;
          margin: 18px 0;
          font-weight: 1000;
        }

        .mkHeading p {
          color: #aaa;
          font-size: 14px;
          line-height: 1.9;
          max-width: 540px;
        }

        .mkPlanGrid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 17px;
        }

        .mkPlan {
          background: linear-gradient(145deg,#202020,#111);
          border: 1px solid rgba(255,255,255,.10);
          padding: 31px;
          position: relative;
          transition: .25s;
          overflow: hidden;
        }

        .mkPlan:before {
          content: "";
          position: absolute;
          left: 0;
          top: 0;
          height: 3px;
          width: 100%;
          background: var(--lime);
        }

        .mkPlan:hover {
          transform: translateY(-6px);
          border-color: var(--lime);
          box-shadow: 0 15px 35px rgba(0,0,0,.3);
        }

        .mkPlanTag {
          color: var(--lime);
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 900;
        }

        .mkPlan h3 {
          color: var(--white);
          font-size: 19px;
          margin: 24px 0;
          min-height: 45px;
        }

        .mkPrice {
          color: var(--lime);
          font-size: 38px;
          font-weight: 1000;
          letter-spacing: -2px;
          margin-bottom: 27px;
        }

        .mkPrice small {
          color: #999;
          font-size: 10px;
          letter-spacing: 0;
          font-weight: 600;
        }

        .mkPlan button {
          width: 100%;
          padding: 15px;
          background: var(--lime);
          color: #080808;
          border: 1px solid var(--lime);
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .mkPlan button:hover { background: var(--soft); }

        .mkServiceGrid {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 16px;
        }

        .mkService {
          background: #1c1c1c;
          border: 1px solid rgba(175,250,1,.15);
          padding: 32px;
          min-height: 240px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          transition: .25s;
        }

        .mkService:hover {
          border-color: var(--lime);
          transform: translateY(-4px);
        }

        .mkServiceNumber {
          color: var(--soft);
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 3px;
          margin-bottom: 23px;
        }

        .mkService h3 {
          color: var(--white);
          font-size: 22px;
          margin: 0 0 12px;
        }

        .mkService p {
          color: #aaa;
          font-size: 13px;
          line-height: 1.8;
          flex: 1;
        }

        .mkService strong {
          color: var(--lime);
          font-size: 19px;
          margin: 10px 0;
        }

        .mkService button {
          margin-top: 18px;
          background: transparent;
          color: var(--lime);
          border: 1px solid var(--lime);
          padding: 13px 16px;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
        }

        .mkService button:hover {
          background: var(--lime);
          color: #080808;
        }

        .mkMember {
          padding: 85px 9%;
          display: grid;
          grid-template-columns: 1.2fr .8fr;
          align-items: center;
          gap: 35px;
          background: linear-gradient(120deg,#111,#1c1c1c,#111);
          border-top: 1px solid var(--line);
          border-bottom: 1px solid var(--line);
        }

        .mkMember small {
          color: var(--lime);
          font-size: 10px;
          letter-spacing: 4px;
          font-weight: 900;
        }

        .mkMember h2 {
          color: var(--white);
          font-size: clamp(36px,5vw,57px);
          letter-spacing: -3px;
          margin: 17px 0;
          line-height: 1;
        }

        .mkMember p {
          color: #aaa;
          line-height: 1.9;
          max-width: 500px;
          font-size: 14px;
        }

        .mkMemberAction { justify-self: end; }

        /* FOOTER - NO GIRL PHOTO */

        .mkFooter {
          background: #050505;
          border-top: 1px solid var(--line);
          padding: 38px 8%;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          color: #999;
          font-size: 10px;
          letter-spacing: 1.5px;
        }

        .mkFooter strong {
          color: var(--lime);
          font-size: 21px;
          display: block;
          margin-bottom: 7px;
        }

        .mkFooter a {
          color: var(--lime);
          text-decoration: none;
          font-weight: 900;
        }

        .mkBottomNav { display: none; }

        .mkModal {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(0,0,0,.90);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(10px);
          overflow-y: auto;
        }

        .mkForm {
          background: #171717;
          color: var(--white);
          width: 100%;
          max-width: 460px;
          padding: 35px;
          position: relative;
          border: 1px solid var(--lime);
          border-top: 5px solid var(--lime);
          max-height: 92vh;
          overflow-y: auto;
        }

        .mkForm h2 {
          color: var(--lime);
          font-size: 32px;
          margin: 10px 0 25px;
        }

        .mkForm label {
          display: block;
          color: var(--white);
          font-size: 12px;
          font-weight: 800;
          margin: 15px 0;
        }

        .mkForm input,
        .mkForm select {
          display: block;
          width: 100%;
          margin-top: 8px;
          padding: 14px;
          border: 1px solid #444;
          background: #080808;
          color: var(--white);
          outline: none;
          font-size: 15px;
        }

        .mkForm input:focus,
        .mkForm select:focus { border-color: var(--lime); }

        .mkFormSubmit { width: 100%; margin-top: 12px; }

        .mkFormNote {
          display: block;
          margin-top: 15px;
          text-align: center;
          color: #999;
          font-size: 10px;
          line-height: 1.7;
        }

        .mkClose {
          position: absolute;
          top: 10px;
          right: 15px;
          background: transparent;
          border: 0;
          color: var(--lime);
          font-size: 30px;
          cursor: pointer;
        }

        @media(max-width:850px) {
          .mkHeader { padding: 0 5%; }
          .mkLinks { gap: 15px; }
          .mkLinks a { font-size: 9px; }
          .mkHero { min-height: 640px; padding: 80px 7%; }
          .mkPlanGrid { grid-template-columns: repeat(2,minmax(0,1fr)); }
        }

        @media(max-width:600px) {
          .mk { padding-bottom: 68px; }

          .mkHeader {
            height: 72px;
            padding: 0 20px;
          }

          .mkLogo { font-size: 25px; }
          .mkLogo small { font-size: 8px; }
          .mkLinks { display: none; }

          .mkMobileJoin {
            display: block;
            color: #080808;
            background: var(--lime);
            padding: 12px 15px;
            text-decoration: none;
            font-size: 10px;
            font-weight: 1000;
            letter-spacing: 1px;
          }

          .mkHero {
            min-height: 660px;
            padding: 65px 24px 85px;
            background-position: 58% center;
            background-image:
              linear-gradient(90deg,
                rgba(0,0,0,.92),
                rgba(0,0,0,.66) 65%,
                rgba(0,0,0,.40)),
              linear-gradient(0deg,rgba(0,0,0,.5),transparent),
              url("https://images.unsplash.com/photo-1661439193765-392d81462003?auto=format&fit=crop&fm=jpg&ixid=NHwxMjA3fDA%3D&ixlib=rb-4.1.0&q=85&w=1500");
          }

          .mkEyebrow {
            font-size: 9px;
            letter-spacing: 3px;
            line-height: 1.8;
          }

          .mkHero h1 {
            font-size: clamp(76px,19vw,105px);
            letter-spacing: -6px;
          }

          .mkHero h2 {
            font-size: 11px;
            letter-spacing: 4px;
            margin: 28px 0 17px;
          }

          .mkHeroText {
            font-size: 14px;
            line-height: 1.9;
            max-width: 310px;
          }

          .mkHeroLabel {
            right: 15px;
            bottom: 25px;
            font-size: 8px;
          }

          .mkStrip {
            padding: 24px 15px;
            gap: 8px;
          }

          .mkStripItem { padding-right: 7px; }
          .mkStripItem strong { font-size: 17px; }

          .mkStripItem span {
            font-size: 7px;
            letter-spacing: .5px;
            line-height: 1.5;
          }

          .mkSection { padding: 68px 21px; }
          .mkHeading { margin-bottom: 32px; }

          .mkHeading h2 {
            font-size: 39px;
            letter-spacing: -2px;
          }

          .mkPlanGrid,
          .mkServiceGrid {
            grid-template-columns: 1fr;
          }

          .mkPlan { padding: 26px; }
          .mkPlan h3 { min-height: auto; }
          .mkService { padding: 27px; }

          .mkMember {
            grid-template-columns: 1fr;
            padding: 65px 24px;
            gap: 25px;
          }

          .mkMemberAction { justify-self: start; }

          .mkFooter {
            padding: 30px 22px;
            flex-direction: column;
            align-items: flex-start;
            line-height: 1.8;
          }

          .mkBottomNav {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 60;
            height: 68px;
            display: grid;
            grid-template-columns: repeat(4,1fr);
            background: #050505;
            border-top: 1px solid var(--line);
            padding-bottom: env(safe-area-inset-bottom);
          }

          .mkBottomNav a {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 4px;
            color: #ccc;
            text-decoration: none;
            font-size: 9px;
            font-weight: 800;
          }

          .mkBottomNav span {
            color: var(--lime);
            font-size: 19px;
          }

          .mkForm { padding: 30px 22px; }
        }
      `}</style>

      <header className="mkHeader">
        <a href="#home" className="mkLogo">
          MK <span>GYM</span>
          <small>MY LIFE. MY STYLE.</small>
        </a>

        <nav className="mkLinks">
          <a href="#home">HOME</a>
          <a href="#membership">MEMBERSHIP</a>
          <a href="#services">SERVICES</a>
          <a href="/login">MEMBER LOGIN</a>
          <a href="#membership" className="mkHeaderJoin">JOIN NOW ↗</a>
        </nav>

        <a href="#membership" className="mkMobileJoin">JOIN NOW ↗</a>
      </header>

      <section className="mkHero" id="home">
        <div className="mkHeroContent">
          <p className="mkEyebrow">
            STRENGTH · FOCUS · PERFORMANCE
          </p>

          <h1>MK <span>GYM.</span></h1>

          <h2>MY LIFE. MY STYLE.</h2>

          <p className="mkHeroText">
            Build strength. Challenge your limits. Train with purpose.
            Your next level begins with one decision.
          </p>

          <button
            className="mkButton"
            onClick={() => setJoin(true)}
          >
            START YOUR JOURNEY <span>↗</span>
          </button>
        </div>

        <div className="mkHeroLabel">
          STRENGTH IS BUILT HERE
        </div>
      </section>

      <section className="mkStrip">
        <div className="mkStripItem">
          <strong>01 / TRAIN</strong>
          <span>SHOW UP WITH PURPOSE</span>
        </div>

        <div className="mkStripItem">
          <strong>02 / BUILD</strong>
          <span>GET STRONGER EVERY DAY</span>
        </div>

        <div className="mkStripItem">
          <strong>03 / ACHIEVE</strong>
          <span>MAKE YOUR PROGRESS COUNT</span>
        </div>
      </section>

      <section className="mkSection" id="membership">
        <div className="mkHeading">
          <small>MEMBERSHIP / 01</small>
          <h2>INVEST IN YOUR STRENGTH.</h2>
          <p>
            Choose your training duration and take the first step
            towards a stronger version of yourself.
          </p>
        </div>

        <div className="mkPlanGrid">
          {plans.map((p: any, index: number) => (
            <article className="mkPlan" key={p.name}>
              <div className="mkPlanTag">
                MEMBERSHIP / {String(index + 1).padStart(2, "0")}
              </div>

              <h3>{p.name}</h3>

              <div className="mkPrice">
                ₹{Number(p.price).toLocaleString("en-IN")}
                <small> / plan</small>
              </div>

              <button
                onClick={() => {
                  setForm((f) => ({ ...f, plan: p.name }));
                  setJoin(true);
                }}
              >
                CHOOSE MEMBERSHIP ↗
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="mkSection mkSectionAlt" id="services">
        <div className="mkHeading">
          <small>TRAINING / 02</small>
          <h2>BUILT FOR YOUR GOALS.</h2>
          <p>
            Training support and fitness essentials to help you
            stay focused on your journey.
          </p>
        </div>

        <div className="mkServiceGrid">
          {visibleServices.map((s: any, index: number) => (
            <article className="mkService" key={s.id || s.name}>
              <div className="mkServiceNumber">
                MK / SERVICE {String(index + 1).padStart(2, "0")}
              </div>

              <h3>{s.name}</h3>
              <p>{s.description}</p>

              {s.price !== null && s.price !== undefined && (
                <strong>
                  ₹{Number(s.price).toLocaleString("en-IN")}
                </strong>
              )}

              <button onClick={() => askService(s.name)}>
                ENQUIRE ON WHATSAPP ↗
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="mkMember" id="member">
        <div>
          <small>MEMBER ACCESS / 03</small>
          <h2>YOUR TRAINING. YOUR PROGRESS.</h2>
          <p>
            Access your personal attendance, fee history and
            nutrition records securely through your member account.
          </p>
        </div>

        <div className="mkMemberAction">
          <a href="/login" className="mkButton">
            MEMBER LOGIN ↗
          </a>
        </div>
      </section>

      <footer className="mkFooter">
        <div>
          <strong>MK GYM.</strong>
          MY LIFE. MY STYLE.
        </div>

        <a href={`https://wa.me/${wa}`}>
          WHATSAPP: 7300146231 ↗
        </a>
      </footer>

      <nav className="mkBottomNav">
        <a href="#home"><span>⌂</span>Home</a>
        <a href="#services"><span>✦</span>Services</a>
        <a href="#membership"><span>▣</span>Plans</a>
        <a href="/login"><span>♙</span>Login</a>
      </nav>

      {join && (
        <div className="mkModal">
          <form className="mkForm" onSubmit={sendJoin}>
            <button
              type="button"
              className="mkClose"
              onClick={() => setJoin(false)}
            >
              ×
            </button>

            <p className="mkEyebrow">MEMBERSHIP ENQUIRY</p>
            <h2>JOIN MK GYM.</h2>

            <label>
              Full name
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter your name"
              />
            </label>

            <label>
              Mobile number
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
            </label>

            <label>
              Place / City
              <input
                required
                value={form.place}
                onChange={(e) =>
                  setForm({ ...form, place: e.target.value })
                }
                placeholder="Enter your city"
              />
            </label>

            <label>
              Select plan
              <select
                value={form.plan}
                onChange={(e) =>
                  setForm({ ...form, plan: e.target.value })
                }
              >
                {plans.map((p: any) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </label>

            <button
              className="mkButton mkFormSubmit"
              type="submit"
            >
              CONTINUE ON WHATSAPP ↗
            </button>

            <small className="mkFormNote">
              Your details will be filled into WhatsApp.
              Press Send there to complete your enquiry.
            </small>
          </form>
        </div>
      )}
    </main>
  );
}
