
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

  const defaultServices = [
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

  const visibleServices = services.length ? services : defaultServices;

  return (
    <main className="mk">
      <style jsx global>{`
        :root {
          --graphite: #171b22;
          --deep: #10141a;
          --steel: #343d49;
          --silver: #aeb7c2;
          --ice: #f4f6f8;
          --muted: #929ba8;
          --line: rgba(174, 183, 194, 0.2);
        }

        * {
          box-sizing: border-box;
        }

        html {
          scroll-behavior: smooth;
        }

        body {
          margin: 0;
          background: var(--deep);
          color: var(--ice);
          font-family: Arial, Helvetica, sans-serif;
        }

        .mk {
          background: var(--deep);
          color: var(--ice);
          min-height: 100vh;
          overflow: hidden;
          padding-bottom: 0;
        }

        .mkHeader {
          height: 82px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: rgba(16, 20, 26, .97);
          border-bottom: 1px solid var(--line);
          position: sticky;
          top: 0;
          z-index: 50;
          backdrop-filter: blur(15px);
        }

        .mkLogo {
          color: var(--ice);
          text-decoration: none;
          font-size: 27px;
          font-weight: 950;
          letter-spacing: -1.5px;
        }

        .mkLogo span {
          color: var(--silver);
        }

        .mkLogo small {
          display: block;
          color: var(--muted);
          font-size: 9px;
          letter-spacing: 4px;
          margin-top: 4px;
        }

        .mkLinks {
          display: flex;
          align-items: center;
          gap: 30px;
        }

        .mkLinks a {
          color: #c3cad2;
          text-decoration: none;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 1px;
          transition: .2s;
        }

        .mkLinks a:hover {
          color: white;
        }

        .mkLinks .mkJoinLink {
          border: 1px solid var(--silver);
          padding: 13px 19px;
          color: var(--ice);
        }

        .mkLinks .mkJoinLink:hover {
          background: var(--ice);
          color: var(--deep);
        }

        .mkMobileJoin {
          display: none;
        }

        .mkHero {
          min-height: 720px;
          position: relative;
          display: flex;
          align-items: center;
          padding: 90px 9%;
          background:
            linear-gradient(90deg, rgba(13,17,23,.98) 0%, rgba(13,17,23,.88) 43%, rgba(13,17,23,.20) 100%),
            url("https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=2000&q=90")
            center 40% / cover no-repeat;
        }

        .mkHeroContent {
          max-width: 700px;
          position: relative;
          z-index: 2;
        }

        .mkOverline {
          color: var(--silver);
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 5px;
          margin: 0 0 26px;
          text-transform: uppercase;
        }

        .mkHero h1 {
          font-size: clamp(76px, 11vw, 145px);
          line-height: .84;
          letter-spacing: -9px;
          font-weight: 950;
          margin: 0;
        }

        .mkHero h1 span {
          display: block;
          color: var(--silver);
        }

        .mkHero h2 {
          font-size: 15px;
          letter-spacing: 7px;
          color: #d3d9df;
          margin: 35px 0 20px;
          font-weight: 700;
        }

        .mkHeroText {
          color: #b4bdc8;
          max-width: 440px;
          font-size: 16px;
          line-height: 1.9;
          margin-bottom: 35px;
        }

        .mkButton {
          display: inline-flex;
          justify-content: center;
          align-items: center;
          gap: 20px;
          padding: 18px 29px;
          background: var(--ice);
          color: var(--deep);
          border: 1px solid var(--ice);
          font-size: 12px;
          font-weight: 900;
          letter-spacing: 1.5px;
          text-decoration: none;
          cursor: pointer;
          transition: .25s;
        }

        .mkButton:hover {
          background: transparent;
          color: var(--ice);
        }

        .mkHeroLabel {
          position: absolute;
          right: 5%;
          bottom: 40px;
          color: #d0d7df;
          font-size: 10px;
          letter-spacing: 4px;
          writing-mode: vertical-rl;
        }

        .mkIntro {
          background: var(--ice);
          color: var(--graphite);
          padding: 45px 8%;
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: 30px;
        }

        .mkIntroItem {
          border-right: 1px solid #d7dce2;
          padding-right: 25px;
        }

        .mkIntroItem:last-child {
          border: 0;
        }

        .mkIntroItem strong {
          display: block;
          font-size: 28px;
          font-weight: 950;
          letter-spacing: -1px;
        }

        .mkIntroItem span {
          display: block;
          color: #687382;
          margin-top: 8px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .mkSection {
          padding: 105px 8%;
          background: var(--ice);
          color: var(--graphite);
        }

        .mkSectionDark {
          background: var(--graphite);
          color: var(--ice);
        }

        .mkHeading {
          max-width: 700px;
          margin-bottom: 48px;
        }

        .mkHeading small {
          color: #687382;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 4px;
        }

        .mkSectionDark .mkHeading small {
          color: var(--silver);
        }

        .mkHeading h2 {
          font-size: clamp(36px, 5vw, 61px);
          line-height: 1;
          letter-spacing: -3px;
          margin: 17px 0;
          font-weight: 950;
        }

        .mkHeading p {
          color: #75808e;
          font-size: 15px;
          line-height: 1.8;
          max-width: 530px;
        }

        .mkSectionDark .mkHeading p {
          color: #aeb7c2;
        }

        .mkPlanGrid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 18px;
        }

        .mkPlan {
          background: white;
          border: 1px solid #dce1e7;
          padding: 32px;
          position: relative;
          transition: .25s;
        }

        .mkPlan:hover {
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(23, 27, 34, .10);
        }

        .mkPlanTag {
          font-size: 9px;
          letter-spacing: 2px;
          font-weight: 900;
          color: #77818e;
          text-transform: uppercase;
        }

        .mkPlan h3 {
          font-size: 20px;
          margin: 22px 0;
          min-height: 48px;
          color: var(--graphite);
        }

        .mkPrice {
          font-size: 37px;
          font-weight: 950;
          letter-spacing: -2px;
          color: var(--graphite);
          margin-bottom: 25px;
        }

        .mkPrice small {
          font-size: 11px;
          letter-spacing: 0;
          font-weight: 600;
          color: #8993a0;
        }

        .mkPlan button {
          width: 100%;
          padding: 15px;
          border: 1px solid var(--steel);
          background: var(--graphite);
          color: white;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .2s;
        }

        .mkPlan button:hover {
          background: white;
          color: var(--graphite);
        }

        .mkServiceGrid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .mkService {
          background: #222a35;
          border: 1px solid rgba(174,183,194,.16);
          padding: 32px;
          min-height: 235px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          transition: .25s;
        }

        .mkService:hover {
          background: #2b3542;
          border-color: rgba(174,183,194,.55);
        }

        .mkServiceNumber {
          color: #8995a4;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 3px;
          margin-bottom: 23px;
        }

        .mkService h3 {
          font-size: 23px;
          margin: 0 0 12px;
        }

        .mkService p {
          color: #aeb7c2;
          font-size: 14px;
          line-height: 1.8;
          flex: 1;
        }

        .mkService strong {
          color: var(--ice);
          font-size: 19px;
          margin: 10px 0;
        }

        .mkService button {
          margin-top: 17px;
          background: transparent;
          color: var(--ice);
          border: 1px solid #697584;
          padding: 13px 16px;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .2s;
        }

        .mkService button:hover {
          background: var(--ice);
          color: var(--deep);
        }

        .mkMember {
          display: grid;
          grid-template-columns: 1.2fr .8fr;
          align-items: center;
          gap: 35px;
          padding: 85px 9%;
          background:
            linear-gradient(90deg, rgba(16,20,26,.98), rgba(16,20,26,.76)),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1600&q=85")
            center / cover;
        }

        .mkMember small {
          color: var(--silver);
          font-size: 10px;
          letter-spacing: 4px;
          font-weight: 900;
        }

        .mkMember h2 {
          font-size: clamp(35px, 5vw, 57px);
          letter-spacing: -3px;
          margin: 17px 0;
        }

        .mkMember p {
          color: #b4bdc8;
          line-height: 1.8;
          max-width: 500px;
        }

        .mkMemberAction {
          justify-self: end;
        }

        .mkFooter {
          padding: 35px 8%;
          background: #0b0e13;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 20px;
          color: #9ba5b1;
          font-size: 11px;
          letter-spacing: 1px;
        }

        .mkFooter a {
          color: var(--ice);
          text-decoration: none;
        }

        .mkBottomNav {
          display: none;
        }

        .mkModal {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(5, 8, 12, .85);
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 20px;
          backdrop-filter: blur(9px);
          overflow-y: auto;
        }

        .mkForm {
          background: var(--ice);
          color: var(--graphite);
          width: 100%;
          max-width: 460px;
          padding: 35px;
          position: relative;
          border-top: 5px solid var(--silver);
          max-height: 92vh;
          overflow-y: auto;
        }

        .mkForm h2 {
          font-size: 32px;
          margin: 10px 0 25px;
        }

        .mkForm label {
          display: block;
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
          border: 1px solid #cbd2db;
          background: white;
          color: var(--graphite);
          outline: none;
          font-size: 15px;
        }

        .mkForm input:focus,
        .mkForm select:focus {
          border-color: #687382;
        }

        .mkFormSubmit {
          width: 100%;
          margin-top: 12px;
        }

        .mkFormNote {
          display: block;
          margin-top: 15px;
          text-align: center;
          color: #718096;
          font-size: 11px;
          line-height: 1.6;
        }

        .mkClose {
          position: absolute;
          top: 10px;
          right: 15px;
          background: transparent;
          border: 0;
          color: var(--graphite);
          font-size: 30px;
          cursor: pointer;
        }

        @media(max-width: 850px) {
          .mkHeader {
            padding: 0 5%;
          }

          .mkLinks {
            gap: 16px;
          }

          .mkLinks a {
            font-size: 9px;
          }

          .mkHero {
            min-height: 660px;
            padding: 80px 7%;
          }

          .mkPlanGrid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 600px) {
          .mk {
            padding-bottom: 68px;
          }

          .mkHeader {
            height: 72px;
            padding: 0 20px;
          }

          .mkLogo {
            font-size: 24px;
          }

          .mkLogo small {
            font-size: 8px;
          }

          .mkLinks {
            display: none;
          }

          .mkMobileJoin {
            display: block;
            color: var(--ice);
            border: 1px solid var(--silver);
            padding: 11px 14px;
            font-size: 10px;
            font-weight: 900;
            text-decoration: none;
            letter-spacing: 1px;
          }

          .mkHero {
            min-height: 690px;
            padding: 65px 24px 85px;
            align-items: center;
            background:
              linear-gradient(90deg, rgba(13,17,23,.93), rgba(13,17,23,.55)),
              linear-gradient(0deg, rgba(13,17,23,.55), transparent),
              url("https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1000&q=85")
              58% center / cover no-repeat;
          }

          .mkOverline {
            font-size: 9px;
            letter-spacing: 3px;
            line-height: 1.8;
          }

          .mkHero h1 {
            font-size: clamp(75px, 19vw, 105px);
            letter-spacing: -6px;
          }

          .mkHero h2 {
            font-size: 12px;
            letter-spacing: 4px;
            margin: 28px 0 16px;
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

          .mkIntro {
            padding: 28px 17px;
            gap: 8px;
          }

          .mkIntroItem {
            padding-right: 7px;
          }

          .mkIntroItem strong {
            font-size: 21px;
          }

          .mkIntroItem span {
            font-size: 7px;
            letter-spacing: .8px;
          }

          .mkSection {
            padding: 68px 22px;
          }

          .mkHeading {
            margin-bottom: 32px;
          }

          .mkHeading h2 {
            font-size: 39px;
            letter-spacing: -2px;
          }

          .mkPlanGrid {
            grid-template-columns: 1fr;
            gap: 12px;
          }

          .mkPlan {
            padding: 25px;
          }

          .mkPlan h3 {
            min-height: auto;
          }

          .mkServiceGrid {
            grid-template-columns: 1fr;
          }

          .mkService {
            padding: 27px;
          }

          .mkMember {
            grid-template-columns: 1fr;
            padding: 65px 24px;
            gap: 25px;
          }

          .mkMemberAction {
            justify-self: start;
          }

          .mkFooter {
            padding: 27px 22px;
            flex-direction: column;
            align-items: flex-start;
            line-height: 1.7;
          }

          .mkBottomNav {
            position: fixed;
            bottom: 0;
            left: 0;
            right: 0;
            z-index: 60;
            height: 68px;
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            background: #10141a;
            border-top: 1px solid rgba(174,183,194,.25);
            padding-bottom: env(safe-area-inset-bottom);
          }

          .mkBottomNav a {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 4px;
            color: #c0c8d1;
            text-decoration: none;
            font-size: 9px;
            font-weight: 700;
          }

          .mkBottomNav span {
            color: var(--silver);
            font-size: 19px;
          }

          .mkForm {
            padding: 30px 22px;
          }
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
          <a href="#membership" className="mkJoinLink">JOIN NOW ↗</a>
        </nav>

        <a href="#membership" className="mkMobileJoin">JOIN NOW ↗</a>
      </header>

      <section className="mkHero" id="home">
        <div className="mkHeroContent">
          <p className="mkOverline">STRENGTH · FOCUS · PERFORMANCE</p>
          <h1>MK <span>GYM.</span></h1>
          <h2>MY LIFE. MY STYLE.</h2>
          <p className="mkHeroText">
            Build strength. Challenge your limits. Train with purpose.
            Your next level begins with one decision.
          </p>
          <button className="mkButton" onClick={() => setJoin(true)}>
            START YOUR JOURNEY <span>↗</span>
          </button>
        </div>
        <div className="mkHeroLabel">STRENGTH IS BUILT HERE</div>
      </section>

      <section className="mkIntro">
        <div className="mkIntroItem">
          <strong>01 / TRAIN</strong>
          <span>SHOW UP WITH PURPOSE</span>
        </div>
        <div className="mkIntroItem">
          <strong>02 / BUILD</strong>
          <span>GET STRONGER EVERY DAY</span>
        </div>
        <div className="mkIntroItem">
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

      <section className="mkSection mkSectionDark" id="services">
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
                <strong>₹{Number(s.price).toLocaleString("en-IN")}</strong>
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
        <div>MK GYM · MY LIFE. MY STYLE.</div>
        <a href={`https://wa.me/${wa}`}>WHATSAPP: 7300146231 ↗</a>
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

            <p className="mkOverline">MEMBERSHIP ENQUIRY</p>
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

            <button className="mkButton mkFormSubmit" type="submit">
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
