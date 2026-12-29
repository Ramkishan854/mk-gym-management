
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

    const message = `MK GYM Admission Enquiry
Name: ${form.name}
Mobile: ${form.phone}
Place: ${form.place}
Plan: ${form.plan}
Price: ₹${price}`;

    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function askService(name: string) {
    const message = `Hello MK GYM, I want details about: ${name}. Please contact me.`;

    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  const defaultServices = [
    {
      name: "Personal Training",
      description: "Personalised fitness guidance and expert support.",
      price: null,
    },
    {
      name: "Weight Transformation",
      description: "Structured weight gain and weight loss guidance.",
      price: null,
    },
    {
      name: "Pintola Oats",
      description: "Nutrition and gym essentials.",
      price: 520,
    },
    {
      name: "Creatine",
      description: "Ask about available brands and pack sizes.",
      price: 530,
    },
  ];

  const visibleServices = services.length ? services : defaultServices;

  return (
    <main className="mkSite">
      <style jsx global>{`
        :root {
          --mk-navy: #101c2c;
          --mk-navy-deep: #0b1421;
          --mk-gold: #c6a66b;
          --mk-gold-light: #e1c995;
          --mk-ivory: #f3efe6;
          --mk-grey: #718096;
          --mk-white: #ffffff;
        }

        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: var(--mk-navy);
          color: var(--mk-ivory);
          font-family: Arial, Helvetica, sans-serif;
        }

        .mkSite {
          background: var(--mk-navy);
          color: var(--mk-ivory);
          min-height: 100vh;
          overflow: hidden;
          padding-bottom: 0;
        }

        .mkHeader {
          height: 88px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 0 7%;
          background: rgba(16, 28, 44, 0.97);
          border-bottom: 1px solid rgba(198, 166, 107, 0.25);
          position: sticky;
          top: 0;
          z-index: 30;
          backdrop-filter: blur(16px);
        }

        .mkBrand {
          color: var(--mk-ivory);
          text-decoration: none;
          font-size: 29px;
          font-weight: 900;
          letter-spacing: -1.5px;
        }

        .mkBrand span {
          color: var(--mk-gold);
        }

        .mkBrand small {
          display: block;
          color: var(--mk-gold);
          font-size: 10px;
          letter-spacing: 5px;
          margin-top: 5px;
          font-weight: 700;
        }

        .mkNavLinks {
          display: flex;
          align-items: center;
          gap: 34px;
        }

        .mkNavLinks a {
          color: #d5d9df;
          text-decoration: none;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: 1px;
          transition: color 0.2s;
        }

        .mkNavLinks a:hover {
          color: var(--mk-gold);
        }

        .mkHeaderJoin {
          border: 1px solid var(--mk-gold);
          color: var(--mk-gold) !important;
          padding: 14px 22px;
          border-radius: 3px;
        }

        .mkHeaderJoin:hover {
          background: var(--mk-gold);
          color: var(--mk-navy) !important;
        }

        .mkHero {
          min-height: 690px;
          position: relative;
          display: flex;
          align-items: center;
          padding: 90px 9%;
          background:
            linear-gradient(90deg, rgba(9, 18, 30, 0.96) 0%, rgba(9, 18, 30, 0.82) 48%, rgba(9, 18, 30, 0.25) 100%),
            linear-gradient(0deg, rgba(16, 28, 44, 0.5), transparent 45%),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2000&q=90")
            center 48% / cover no-repeat;
          border-bottom: 1px solid rgba(198, 166, 107, 0.25);
        }

        .mkHeroContent {
          max-width: 760px;
          position: relative;
          z-index: 2;
        }

        .mkEyebrow {
          color: var(--mk-gold);
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 5px;
          text-transform: uppercase;
          margin: 0 0 24px;
        }

        .mkHero h1 {
          font-size: clamp(65px, 10vw, 125px);
          line-height: 0.95;
          letter-spacing: -7px;
          margin: 0;
          color: var(--mk-ivory);
          font-weight: 900;
        }

        .mkHero h1 span {
          color: var(--mk-gold);
        }

        .mkHero h2 {
          font-size: clamp(19px, 3vw, 30px);
          letter-spacing: 7px;
          margin: 26px 0;
          color: var(--mk-ivory);
        }

        .mkHeroText {
          max-width: 530px;
          font-size: 18px;
          line-height: 1.9;
          color: #d4d9e0;
          margin-bottom: 34px;
        }

        .mkGoldBtn {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 16px;
          border: 0;
          border-radius: 3px;
          background: linear-gradient(135deg, #e1c995, #b99250);
          color: #101c2c;
          padding: 19px 32px;
          font-size: 14px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          text-decoration: none;
          transition: transform 0.2s, box-shadow 0.2s;
        }

        .mkGoldBtn:hover {
          transform: translateY(-3px);
          box-shadow: 0 12px 30px rgba(198, 166, 107, 0.25);
        }

        .mkHeroTag {
          position: absolute;
          right: 5%;
          bottom: 45px;
          writing-mode: vertical-rl;
          color: var(--mk-gold);
          font-size: 10px;
          letter-spacing: 5px;
          font-weight: 800;
        }

        .mkStats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          background: #142338;
          border-bottom: 1px solid rgba(198, 166, 107, 0.2);
          padding: 32px 8%;
        }

        .mkStat {
          text-align: center;
          padding: 10px;
          border-right: 1px solid rgba(198, 166, 107, 0.22);
        }

        .mkStat:last-child {
          border: 0;
        }

        .mkStat strong {
          display: block;
          color: var(--mk-gold);
          font-size: 29px;
          font-weight: 900;
        }

        .mkStat span {
          display: block;
          color: #b7c0cb;
          font-size: 11px;
          letter-spacing: 2px;
          margin-top: 8px;
          text-transform: uppercase;
        }

        .mkSection {
          padding: 100px 8%;
          background: var(--mk-ivory);
          color: var(--mk-navy);
        }

        .mkSection.dark {
          background: #142338;
          color: var(--mk-ivory);
        }

        .mkSectionHeading {
          max-width: 700px;
          margin-bottom: 45px;
        }

        .mkSectionHeading .mkEyebrow {
          margin-bottom: 16px;
        }

        .mkSectionHeading h2 {
          font-size: clamp(34px, 5vw, 58px);
          letter-spacing: -2px;
          margin: 0 0 15px;
          line-height: 1.1;
        }

        .mkSectionHeading p:last-child {
          color: #718096;
          font-size: 16px;
          line-height: 1.7;
        }

        .dark .mkSectionHeading p:last-child {
          color: #aab5c3;
        }

        .mkCards {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 20px;
        }

        .mkPlanCard {
          background: #fff;
          border: 1px solid #e6dfd1;
          padding: 32px 26px;
          position: relative;
          transition: transform 0.25s, box-shadow 0.25s;
        }

        .mkPlanCard:hover {
          transform: translateY(-7px);
          box-shadow: 0 18px 38px rgba(16, 28, 44, 0.12);
        }

        .mkPlanCard h3 {
          font-size: 18px;
          margin: 0 0 25px;
          color: var(--mk-navy);
        }

        .mkPlanPrice {
          color: #a98243;
          font-size: 34px;
          font-weight: 900;
          margin-bottom: 26px;
        }

        .mkPlanPrice small {
          font-size: 13px;
          color: #718096;
          font-weight: 500;
        }

        .mkPlanCard button,
        .mkServiceCard button {
          width: 100%;
          border: 1px solid var(--mk-gold);
          background: transparent;
          color: var(--mk-navy);
          padding: 14px 12px;
          cursor: pointer;
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 1px;
          transition: background 0.2s, color 0.2s;
        }

        .mkPlanCard button:hover {
          background: var(--mk-navy);
          color: var(--mk-gold);
        }

        .mkServiceCard {
          background: #1b2c42;
          border: 1px solid rgba(198, 166, 107, 0.2);
          padding: 30px;
          min-height: 240px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
        }

        .mkServiceNumber {
          color: var(--mk-gold);
          font-size: 12px;
          letter-spacing: 2px;
          margin-bottom: 24px;
        }

        .mkServiceCard h3 {
          font-size: 21px;
          margin: 0 0 12px;
          color: var(--mk-ivory);
        }

        .mkServiceCard p {
          color: #b5bfcc;
          font-size: 14px;
          line-height: 1.7;
          flex: 1;
        }

        .mkServiceCard strong {
          color: var(--mk-gold-light);
          font-size: 20px;
          margin: 10px 0 18px;
        }

        .mkServiceCard button {
          color: var(--mk-gold);
          border-color: rgba(198, 166, 107, 0.6);
          margin-top: 16px;
        }

        .mkServiceCard button:hover {
          background: var(--mk-gold);
          color: var(--mk-navy);
        }

        .mkMemberBanner {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 30px;
          padding: 65px 8%;
          background:
            linear-gradient(100deg, rgba(16, 28, 44, 0.97), rgba(16, 28, 44, 0.85)),
            url("https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=1600&q=85")
            center / cover;
          border-top: 1px solid rgba(198, 166, 107, 0.25);
          border-bottom: 1px solid rgba(198, 166, 107, 0.25);
        }

        .mkMemberBanner h2 {
          font-size: clamp(30px, 4vw, 48px);
          margin: 0 0 12px;
        }

        .mkMemberBanner p:last-child {
          color: #c0cad5;
          line-height: 1.7;
        }

        .mkOutlineBtn {
          color: var(--mk-gold);
          border: 1px solid var(--mk-gold);
          padding: 17px 24px;
          text-decoration: none;
          font-weight: 800;
          font-size: 12px;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .mkOutlineBtn:hover {
          background: var(--mk-gold);
          color: var(--mk-navy);
        }

        .mkFooter {
          padding: 35px 8%;
          background: #0b1421;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          color: #aeb8c5;
          font-size: 12px;
          letter-spacing: 1px;
        }

        .mkFooter a {
          color: var(--mk-gold);
          text-decoration: none;
        }

        .mkBottomNav {
          display: none;
        }

        .mkModal {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(4, 10, 18, 0.82);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(8px);
          overflow-y: auto;
        }

        .mkFormBox {
          background: var(--mk-ivory);
          color: var(--mk-navy);
          width: 100%;
          max-width: 470px;
          padding: 38px;
          position: relative;
          border-top: 4px solid var(--mk-gold);
          max-height: 92vh;
          overflow-y: auto;
        }

        .mkFormBox h2 {
          font-size: 32px;
          margin: 0 0 25px;
        }

        .mkFormBox label {
          display: block;
          margin: 15px 0;
          font-size: 12px;
          font-weight: 800;
          color: #455267;
        }

        .mkFormBox input,
        .mkFormBox select {
          width: 100%;
          margin-top: 8px;
          padding: 13px;
          border: 1px solid #d8d1c4;
          background: white;
          color: var(--mk-navy);
          outline: none;
          font-size: 15px;
          border-radius: 2px;
        }

        .mkFormBox input:focus,
        .mkFormBox select:focus {
          border-color: var(--mk-gold);
        }

        .mkFormBox .mkGoldBtn {
          width: 100%;
          margin-top: 14px;
        }

        .mkFormBox > small {
          display: block;
          color: #718096;
          text-align: center;
          margin-top: 15px;
          line-height: 1.6;
        }

        .mkClose {
          position: absolute;
          right: 15px;
          top: 12px;
          border: 0;
          background: transparent;
          color: var(--mk-navy);
          font-size: 30px;
          cursor: pointer;
        }

        @media (max-width: 800px) {
          .mkHeader {
            height: 76px;
            padding: 0 5%;
          }

          .mkBrand {
            font-size: 25px;
          }

          .mkBrand small {
            font-size: 8px;
            letter-spacing: 3px;
          }

          .mkNavLinks {
            gap: 14px;
          }

          .mkNavLinks a {
            font-size: 10px;
          }

          .mkHero {
            min-height: 670px;
            padding: 75px 6%;
            background-position: 58% center;
          }

          .mkHero h1 {
            letter-spacing: -4px;
          }

          .mkHero h2 {
            letter-spacing: 4px;
          }

          .mkSection {
            padding: 75px 6%;
          }

          .mkCards {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 560px) {
          .mkSite {
            padding-bottom: 67px;
          }

          .mkHeader {
            height: 76px;
            padding: 0 20px;
          }

          .mkNavLinks {
            display: none;
          }

          .mkHero {
            min-height: 690px;
            padding: 65px 24px 85px;
            align-items: center;
            background:
              linear-gradient(90deg, rgba(9, 18, 30, 0.91), rgba(9, 18, 30, 0.54)),
              linear-gradient(0deg, rgba(9, 18, 30, 0.6), transparent),
              url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1000&q=85")
              57% center / cover no-repeat;
          }

          .mkEyebrow {
            font-size: 10px;
            letter-spacing: 3px;
            line-height: 1.8;
          }

          .mkHero h1 {
            font-size: clamp(61px, 17vw, 88px);
            letter-spacing: -4px;
          }

          .mkHero h2 {
            font-size: 18px;
            letter-spacing: 3px;
            margin: 22px 0;
          }

          .mkHeroText {
            font-size: 16px;
            line-height: 1.8;
            max-width: 360px;
          }

          .mkGoldBtn {
            padding: 17px 25px;
            font-size: 13px;
          }

          .mkHeroTag {
            right: 15px;
            bottom: 28px;
            font-size: 8px;
          }

          .mkStats {
            padding: 22px 8px;
          }

          .mkStat {
            padding: 6px 3px;
          }

          .mkStat strong {
            font-size: 21px;
          }

          .mkStat span {
            font-size: 8px;
            letter-spacing: 1px;
            line-height: 1.5;
          }

          .mkSection {
            padding: 65px 22px;
          }

          .mkSectionHeading {
            margin-bottom: 30px;
          }

          .mkSectionHeading h2 {
            font-size: 36px;
          }

          .mkCards {
            grid-template-columns: 1fr;
            gap: 14px;
          }

          .mkPlanCard {
            padding: 26px;
          }

          .mkServiceCard {
            min-height: 220px;
          }

          .mkMemberBanner {
            padding: 55px 24px;
            align-items: flex-start;
            flex-direction: column;
          }

          .mkFooter {
            padding: 28px 22px;
            flex-direction: column;
            align-items: flex-start;
            line-height: 1.7;
          }

          .mkBottomNav {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 40;
            height: 67px;
            background: #0b1421;
            border-top: 1px solid rgba(198, 166, 107, 0.3);
            padding-bottom: env(safe-area-inset-bottom);
          }

          .mkBottomNav a {
            color: #c5cbd3;
            text-decoration: none;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 4px;
            font-size: 10px;
            font-weight: 600;
          }

          .mkBottomNav span {
            font-size: 19px;
            color: var(--mk-gold);
          }

          .mkFormBox {
            padding: 30px 22px;
          }
        }
      `}</style>

      <header className="mkHeader">
        <a className="mkBrand" href="#home">
          MK <span>GYM</span>
          <small>MY LIFE. MY STYLE.</small>
        </a>

        <nav className="mkNavLinks">
          <a href="#home">HOME</a>
          <a href="#membership">MEMBERSHIP</a>
          <a href="#supplements">SERVICES</a>
          <a href="/login">MEMBER LOGIN</a>
          <a className="mkHeaderJoin" href="#membership">
            JOIN THE GYM ↗
          </a>
        </nav>

        <a className="mkHeaderJoin mkNavLinksMobile" href="#membership">
          JOIN NOW ↗
        </a>
      </header>

      <section className="mkHero" id="home">
        <div className="mkHeroContent">
          <p className="mkEyebrow">
            DISCIPLINE · STRENGTH · RESULTS
          </p>

          <h1>
            MK <span>GYM</span>
          </h1>

          <h2>MY LIFE. MY STYLE.</h2>

          <p className="mkHeroText">
            No shortcuts. No excuses. Just focused training,
            expert guidance and a stronger version of you.
          </p>

          <button
            className="mkGoldBtn"
            onClick={() => setJoin(true)}
          >
            JOIN NOW <span>↗</span>
          </button>
        </div>

        <div className="mkHeroTag">BUILT BY DISCIPLINE</div>
      </section>

      <section className="mkStats">
        <div className="mkStat">
          <strong>01</strong>
          <span>Discipline</span>
        </div>
        <div className="mkStat">
          <strong>02</strong>
          <span>Strength</span>
        </div>
        <div className="mkStat">
          <strong>03</strong>
          <span>Results</span>
        </div>
      </section>

      <section className="mkSection" id="membership">
        <div className="mkSectionHeading">
          <p className="mkEyebrow">TRAIN WITH PURPOSE</p>
          <h2>Choose Your Membership</h2>
          <p>
            Your fitness journey starts with one decision.
            Choose the membership that fits your goals.
          </p>
        </div>

        <div className="mkCards">
          {plans.map((p: any) => (
            <article className="mkPlanCard" key={p.name}>
              <h3>{p.name}</h3>

              <div className="mkPlanPrice">
                ₹{Number(p.price).toLocaleString("en-IN")}
                <small> / plan</small>
              </div>

              <button
                onClick={() => {
                  setForm((f) => ({ ...f, plan: p.name }));
                  setJoin(true);
                }}
              >
                SELECT THIS PLAN ↗
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="mkSection dark" id="supplements">
        <div className="mkSectionHeading">
          <p className="mkEyebrow">FUEL YOUR TRAINING</p>
          <h2>Services & Supplements</h2>
          <p>
            Get the guidance and essentials that support your
            fitness journey. Contact us for availability and details.
          </p>
        </div>

        <div className="mkCards">
          {visibleServices.map((s: any, index: number) => (
            <article className="mkServiceCard" key={s.id || s.name}>
              <div className="mkServiceNumber">
                SERVICE / {String(index + 1).padStart(2, "0")}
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

      <section className="mkMemberBanner" id="member">
        <div>
          <p className="mkEyebrow">YOUR PERSONAL SPACE</p>
          <h2>Your Fitness Records</h2>
          <p>
            View your own attendance, fee history and nutrition
            records securely through your member account.
          </p>
        </div>

        <a className="mkOutlineBtn" href="/login">
          MEMBER LOGIN ↗
        </a>
      </section>

      <footer className="mkFooter">
        <div>MK GYM · MY LIFE. MY STYLE.</div>
        <a href={`https://wa.me/${wa}`}>
          WhatsApp: 7300146231
        </a>
      </footer>

      <nav className="mkBottomNav">
        <a href="#home">
          <span>⌂</span>
          Home
        </a>
        <a href="#supplements">
          <span>✦</span>
          Services
        </a>
        <a href="#membership">
          <span>▣</span>
          Membership
        </a>
        <a href="/login">
          <span>♙</span>
          Member Login
        </a>
      </nav>

      {join && (
        <div className="mkModal">
          <form className="mkFormBox" onSubmit={sendJoin}>
            <button
              type="button"
              className="mkClose"
              onClick={() => setJoin(false)}
            >
              ×
            </button>

            <p className="mkEyebrow">START YOUR JOURNEY</p>
            <h2>Join MK GYM</h2>

            <label>
              Full name
              <input
                required
                value={form.name}
                onChange={(e) =>
                  setForm({ ...form, name: e.target.value })
                }
                placeholder="Enter your full name"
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

            <button className="mkGoldBtn" type="submit">
              SUBMIT ON WHATSAPP ↗
            </button>

            <small>
              WhatsApp opens with your details filled in.
              Press Send there to complete your enquiry.
            </small>
          </form>
        </div>
      )}
    </main>
  );
}
