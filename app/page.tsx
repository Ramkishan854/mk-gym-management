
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

const defaultPlans = [
  { name: "1 Month", price: 450 },
  { name: "3 Months", price: 1200 },
  { name: "6 Months", price: 2100 },
  { name: "1 Year", price: 4800 },
  { name: "3 Months Transformation", price: 2000 },
  { name: "6 Months Transformation", price: 4000 },
];

const fallbackServices = [
  { name: "Personal Training", description: "Focused coaching and personalised workout guidance.", price: null },
  { name: "Weight Transformation", description: "Structured training for strength, fitness and body goals.", price: null },
  { name: "Pintola Oats", description: "Nutrition essentials for your daily fitness routine.", price: 520 },
  { name: "Creatine", description: "Ask us about available brands and pack sizes.", price: 530 },
];

export default function Home() {
  const [services, setServices] = useState<Service[]>([]);
  const [plans, setPlans] = useState<any[]>(defaultPlans);
  const [join, setJoin] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    place: "",
    plan: "1 Month",
  });

  const wa = process.env.NEXT_PUBLIC_GYM_WHATSAPP || "917300146231";
  const visibleServices = services.length ? services : fallbackServices;

  useEffect(() => {
    (async () => {
      try {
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
      } catch (error) {
        console.error("Homepage data error:", error);
      }
    })();
  }, []);

  function askWhatsApp(message: string) {
    window.open(
      `https://wa.me/${wa}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  }

  function sendJoin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const price = plans.find((p) => p.name === form.plan)?.price ?? "Confirm at gym";

    askWhatsApp(
      `Hello MK GYM! I want to enquire about membership.\n\nName: ${form.name}\nMobile: ${form.phone}\nPlace: ${form.place}\nPlan: ${form.plan}\nPrice: Rs. ${price}`
    );
  }

  return (
    <main className="mkSite">
      <style jsx global>{`
        :root {
          --orange: #F26A21;
          --orange2: #FF8A3D;
          --ink: #171717;
          --dark: #202020;
          --paper: #F5F2ED;
          --muted: #A7A39D;
        }

        * { box-sizing: border-box; }
        html { scroll-behavior: smooth; }
        body { margin: 0; background: var(--ink); }
        button, input, select { font: inherit; }
        button, a { -webkit-tap-highlight-color: transparent; }

        .mkSite {
          background: var(--paper);
          color: var(--ink);
          font-family: Arial, Helvetica, sans-serif;
          overflow: hidden;
        }

        .mkHeader {
          height: 78px;
          padding: 0 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: #171717;
          color: white;
          position: sticky;
          top: 0;
          z-index: 50;
          border-bottom: 1px solid #333;
        }

        .mkBrand {
          font-size: 27px;
          font-weight: 1000;
          letter-spacing: -2px;
          text-decoration: none;
          color: white;
        }

        .mkBrand span { color: var(--orange); }

        .mkBrand small {
          display: block;
          color: #aaa;
          font-size: 8px;
          letter-spacing: 4px;
          margin-top: 4px;
        }

        .mkLinks {
          display: flex;
          align-items: center;
          gap: 30px;
        }

        .mkLinks a {
          color: #ddd;
          text-decoration: none;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.3px;
          transition: .2s;
        }

        .mkLinks a:hover { color: var(--orange2); }

        .mkNavJoin {
          background: var(--orange);
          color: #171717 !important;
          padding: 15px 21px;
        }

        .mkMobileJoin { display: none; }

        .mkHero {
          min-height: 690px;
          height: min(790px, calc(100svh - 78px));
          display: flex;
          align-items: center;
          position: relative;
          isolation: isolate;
          padding: 70px 9%;
          color: white;
          background:
            linear-gradient(90deg,rgba(12,12,12,.96),rgba(12,12,12,.78) 38%,rgba(12,12,12,.16) 100%),
            linear-gradient(0deg,rgba(12,12,12,.55),transparent 50%),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=85") center/cover;
        }

        .mkHero:after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(115deg,rgba(242,106,33,.15),transparent 48%);
        }

        .mkHeroContent { max-width: 730px; }

        .mkEyebrow {
          color: var(--orange2);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 5px;
          margin: 0 0 25px;
        }

        .mkHero h1 {
          font-size: clamp(78px,12vw,155px);
          font-weight: 1000;
          line-height: .79;
          letter-spacing: -10px;
          margin: 0;
        }

        .mkHero h1 span {
          color: var(--orange);
          display: block;
        }

        .mkHero h2 {
          font-size: 14px;
          letter-spacing: 7px;
          margin: 35px 0 18px;
          color: #eee;
        }

        .mkHeroText {
          max-width: 430px;
          color: #d3d0cc;
          font-size: 15px;
          line-height: 1.9;
          margin-bottom: 32px;
        }

        .mkButton {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 20px;
          padding: 18px 27px;
          background: var(--orange);
          color: #171717;
          border: 1px solid var(--orange);
          text-decoration: none;
          font-size: 11px;
          font-weight: 1000;
          letter-spacing: 1.2px;
          cursor: pointer;
          transition: .25s;
        }

        .mkButton:hover {
          background: var(--orange2);
          transform: translateY(-3px);
          box-shadow: 0 12px 30px #f26a2140;
        }

        .mkHeroSide {
          position: absolute;
          right: 5%;
          bottom: 40px;
          writing-mode: vertical-rl;
          color: #eee;
          font-size: 9px;
          letter-spacing: 4px;
        }

        .mkTicker {
          background: var(--orange);
          color: #171717;
          padding: 20px 7%;
          display: flex;
          justify-content: space-between;
          gap: 20px;
          font-size: 12px;
          font-weight: 1000;
          letter-spacing: 2px;
        }

        .mkIntro {
          padding: 105px 9%;
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 65px;
          align-items: center;
          background: var(--paper);
        }

        .mkIntroImage {
          min-height: 480px;
          position: relative;
          background:
            linear-gradient(0deg,#0005,#0000),
            url("https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1100&q=85") center/cover;
        }

        .mkImageLabel {
          position: absolute;
          left: 22px;
          bottom: 22px;
          background: var(--orange);
          color: #171717;
          padding: 14px 18px;
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 2px;
        }

        .mkSectionTag {
          color: var(--orange);
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 4px;
        }

        .mkIntro h2 {
          font-size: clamp(38px,5vw,65px);
          line-height: .98;
          letter-spacing: -4px;
          margin: 20px 0;
        }

        .mkIntro h2 span { color: var(--orange); }

        .mkIntro p {
          color: #666;
          font-size: 15px;
          line-height: 2;
          max-width: 470px;
        }

        .mkIntroLine {
          width: 70px;
          height: 5px;
          background: var(--orange);
          margin: 28px 0;
        }

        .mkPrograms {
          padding: 100px 8%;
          color: white;
          background: #1b1b1b;
        }

        .mkSectionHead {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 30px;
          margin-bottom: 45px;
        }

        .mkSectionHead h2 {
          font-size: clamp(38px,5vw,65px);
          letter-spacing: -3px;
          line-height: .95;
          margin: 15px 0 0;
        }

        .mkSectionHead h2 span { color: var(--orange); }

        .mkSectionHead p {
          color: #aaa;
          max-width: 330px;
          font-size: 13px;
          line-height: 1.8;
        }

        .mkProgramGrid {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 18px;
        }

        .mkProgram {
          min-height: 380px;
          display: flex;
          flex-direction: column;
          justify-content: end;
          padding: 28px;
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background-size: cover;
          background-position: center;
        }

        .mkProgram:before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(0deg,#090909 0%,#090909b5 35%,#09090905 100%);
          transition: .3s;
        }

        .mkProgram:hover:before {
          background: linear-gradient(0deg,#090909 0%,#09090985 55%,#09090900 100%);
        }

        .mkProgram:nth-child(1) {
          background-image: url("https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=900&q=85");
        }

        .mkProgram:nth-child(2) {
          background-image: url("https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=900&q=85");
        }

        .mkProgram:nth-child(3) {
          background-image: url("https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?auto=format&fit=crop&w=900&q=85");
        }

        .mkProgram small {
          color: var(--orange2);
          font-weight: 900;
          letter-spacing: 3px;
          font-size: 10px;
        }

        .mkProgram h3 {
          font-size: 27px;
          margin: 13px 0 8px;
          letter-spacing: -1px;
        }

        .mkProgram p {
          color: #c5c5c5;
          font-size: 12px;
          line-height: 1.7;
          margin: 0;
        }

        .mkPlans {
          padding: 100px 8%;
          background: var(--paper);
        }

        .mkPlans .mkSectionHead { color: var(--ink); }

        .mkPlanGrid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 16px;
        }

        .mkPlan {
          padding: 30px;
          background: white;
          border-bottom: 4px solid #ddd;
          transition: .25s;
        }

        .mkPlan:hover {
          border-color: var(--orange);
          transform: translateY(-6px);
          box-shadow: 0 18px 35px #17171712;
        }

        .mkPlanTag {
          color: var(--orange);
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 2px;
        }

        .mkPlan h3 {
          font-size: 20px;
          min-height: 45px;
          margin: 25px 0;
        }

        .mkPrice {
          font-size: 39px;
          font-weight: 1000;
          letter-spacing: -2px;
          margin-bottom: 25px;
        }

        .mkPrice small {
          font-size: 10px;
          color: #888;
          letter-spacing: 0;
        }

        .mkPlan button {
          width: 100%;
          padding: 15px;
          border: 0;
          background: #1b1b1b;
          color: white;
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 1px;
          cursor: pointer;
          transition: .2s;
        }

        .mkPlan button:hover {
          background: var(--orange);
          color: #171717;
        }

        .mkServices {
          padding: 100px 8%;
          background: #eee9e2;
        }

        .mkServiceList { border-top: 1px solid #c9c2b9; }

        .mkService {
          display: grid;
          grid-template-columns: 65px 1fr auto auto;
          align-items: center;
          gap: 25px;
          padding: 25px 5px;
          border-bottom: 1px solid #c9c2b9;
          transition: .2s;
        }

        .mkService:hover { padding-left: 15px; }

        .mkServiceNum {
          color: var(--orange);
          font-weight: 1000;
          font-size: 13px;
        }

        .mkService h3 {
          font-size: 21px;
          margin: 0 0 7px;
        }

        .mkService p {
          margin: 0;
          color: #777;
          font-size: 12px;
          line-height: 1.6;
        }

        .mkService strong {
          font-size: 18px;
          white-space: nowrap;
        }

        .mkService button {
          border: 1px solid #1b1b1b;
          background: transparent;
          color: #1b1b1b;
          padding: 12px 15px;
          font-size: 9px;
          font-weight: 900;
          letter-spacing: .5px;
          cursor: pointer;
        }

        .mkService button:hover {
          background: var(--orange);
          border-color: var(--orange);
        }

        .mkJoinBanner {
          padding: 90px 9%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
          color: white;
          background:
            linear-gradient(90deg,#171717f5,#171717b5),
            url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1800&q=85") center/cover;
        }

        .mkJoinBanner small {
          color: var(--orange2);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 4px;
        }

        .mkJoinBanner h2 {
          font-size: clamp(38px,5vw,62px);
          letter-spacing: -3px;
          line-height: .98;
          margin: 17px 0;
        }

        .mkJoinBanner p {
          color: #ccc;
          font-size: 13px;
          line-height: 1.8;
          max-width: 500px;
        }

        .mkFooter {
          padding: 40px 8%;
          background: #141414;
          color: #aaa;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 25px;
          font-size: 11px;
          line-height: 1.8;
        }

        .mkFooter strong {
          display: block;
          color: white;
          font-size: 27px;
          letter-spacing: -1px;
        }

        .mkFooter strong span { color: var(--orange); }

        .mkFooter a {
          color: var(--orange2);
          font-weight: 900;
          text-decoration: none;
        }

        .mkBottomNav { display: none; }

        .mkModal {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: #000d;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 18px;
          backdrop-filter: blur(8px);
        }

        .mkForm {
          background: var(--paper);
          color: var(--ink);
          width: 100%;
          max-width: 460px;
          padding: 35px;
          position: relative;
          border-top: 6px solid var(--orange);
          max-height: 92svh;
          overflow-y: auto;
        }

        .mkForm h2 {
          font-size: 33px;
          margin: 10px 0 25px;
        }

        .mkForm label {
          display: block;
          font-size: 12px;
          font-weight: 800;
          margin: 15px 0;
        }

        .mkForm input, .mkForm select {
          display: block;
          width: 100%;
          margin-top: 8px;
          padding: 14px;
          background: white;
          color: #171717;
          border: 1px solid #ccc;
          outline: none;
          font-size: 15px;
        }

        .mkForm input:focus, .mkForm select:focus {
          border-color: var(--orange);
        }

        .mkFormSubmit { width: 100%; margin-top: 12px; }

        .mkFormNote {
          display: block;
          text-align: center;
          margin-top: 15px;
          color: #777;
          font-size: 10px;
          line-height: 1.7;
        }

        .mkClose {
          position: absolute;
          top: 9px;
          right: 15px;
          border: 0;
          background: none;
          font-size: 30px;
          cursor: pointer;
        }

        @media(max-width:850px) {
          .mkHeader { padding: 0 5%; }
          .mkLinks { gap: 15px; }
          .mkLinks a { font-size: 9px; }
          .mkIntro { gap: 35px; padding: 75px 6%; }
          .mkPlanGrid { grid-template-columns: repeat(2,1fr); }
          .mkPrograms,.mkPlans,.mkServices { padding: 75px 6%; }
        }

        @media(max-width:600px) {
          .mkSite { padding-bottom: 65px; }

          .mkHeader { height: 68px; padding: 0 19px; }
          .mkBrand { font-size: 24px; }
          .mkLinks { display: none; }

          .mkMobileJoin {
            display: block;
            padding: 12px 15px;
            background: var(--orange);
            color: #171717;
            font-size: 10px;
            font-weight: 1000;
            text-decoration: none;
          }

          .mkHero {
            height: auto;
            min-height: 690px;
            padding: 85px 24px 95px;
            background-position: 58% center;
            background-image:
              linear-gradient(90deg,#111d,#1119 65%,#1115),
              linear-gradient(0deg,#1119,transparent),
              url("https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=1100&q=85");
          }

          .mkEyebrow { font-size: 9px; letter-spacing: 3px; }
          .mkHero h1 { font-size: clamp(76px,19vw,105px); letter-spacing: -6px; }
          .mkHero h2 { font-size: 11px; letter-spacing: 4px; margin: 27px 0 17px; }
          .mkHeroText { font-size: 14px; max-width: 310px; }
          .mkHeroSide { right: 14px; bottom: 20px; font-size: 8px; }

          .mkTicker {
            padding: 17px 15px;
            gap: 12px;
            font-size: 8px;
            letter-spacing: .7px;
          }

          .mkIntro {
            grid-template-columns: 1fr;
            padding: 65px 22px;
            gap: 30px;
          }

          .mkIntroImage { min-height: 350px; order: 2; }
          .mkIntro h2 { font-size: 45px; }

          .mkPrograms,.mkPlans,.mkServices { padding: 68px 21px; }

          .mkSectionHead {
            display: block;
            margin-bottom: 30px;
          }

          .mkSectionHead h2 { font-size: 43px; }
          .mkSectionHead p { margin-top: 20px; }

          .mkProgramGrid { grid-template-columns: 1fr; gap: 12px; }
          .mkProgram { min-height: 310px; }

          .mkPlanGrid { grid-template-columns: 1fr; }
          .mkPlan { padding: 25px; }
          .mkPlan h3 { min-height: auto; }

          .mkService {
            grid-template-columns: 35px 1fr;
            gap: 12px;
            padding: 20px 0;
          }

          .mkService strong {
            grid-column: 2;
            font-size: 17px;
          }

          .mkService button {
            grid-column: 2;
            justify-self: start;
          }

          .mkService h3 { font-size: 18px; }

          .mkJoinBanner {
            padding: 65px 23px;
            display: block;
          }

          .mkJoinBanner h2 { font-size: 44px; }
          .mkJoinBanner .mkButton { margin-top: 18px; }

          .mkFooter {
            padding: 30px 22px;
            display: block;
          }

          .mkFooter a { display: inline-block; margin-top: 20px; }

          .mkBottomNav {
            display: grid;
            grid-template-columns: repeat(4,1fr);
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            height: 65px;
            z-index: 60;
            background: #171717;
            border-top: 1px solid #383838;
            padding-bottom: env(safe-area-inset-bottom);
          }

          .mkBottomNav a {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 5px;
            color: #ddd;
            text-decoration: none;
            font-size: 9px;
            font-weight: 800;
          }

          .mkBottomNav span {
            color: var(--orange);
            font-size: 19px;
          }

          .mkForm { padding: 30px 22px; }
        }
      `}</style>

      <header className="mkHeader">
        <a href="#home" className="mkBrand">
          MK <span>GYM.</span>
          <small>MY LIFE. MY STYLE.</small>
        </a>

        <nav className="mkLinks">
          <a href="#home">HOME</a>
          <a href="#about">ABOUT</a>
          <a href="#programs">TRAINING</a>
          <a href="#membership">MEMBERSHIP</a>
          <a href="/login">MEMBER LOGIN</a>
          <a href="#membership" className="mkNavJoin">JOIN NOW ↗</a>
        </nav>

        <a href="#membership" className="mkMobileJoin">JOIN NOW ↗</a>
      </header>

      <section className="mkHero" id="home">
        <div className="mkHeroContent">
          <p className="mkEyebrow">TRAIN HARDER. LIVE STRONGER.</p>
          <h1>NO <span>LIMITS.</span></h1>
          <h2>MY LIFE. MY STYLE.</h2>
          <p className="mkHeroText">
            Your goals deserve more than excuses. Build strength,
            improve your fitness and become a stronger version of yourself.
            Your journey starts here.
          </p>
          <button className="mkButton" onClick={() => setJoin(true)}>
            START YOUR JOURNEY <span>↗</span>
          </button>
        </div>
        <div className="mkHeroSide">STRENGTH IS BUILT HERE</div>
      </section>

      <div className="mkTicker">
        <span>STRENGTH</span>
        <span>✦</span>
        <span>DISCIPLINE</span>
        <span>✦</span>
        <span>PERFORMANCE</span>
        <span>✦</span>
        <span>RESULTS</span>
      </div>

      <section className="mkIntro" id="about">
        <div className="mkIntroImage">
          <div className="mkImageLabel">YOUR FITNESS. YOUR RULES.</div>
        </div>

        <div>
          <small className="mkSectionTag">WELCOME TO MK GYM</small>
          <h2>BUILT BY <span>DISCIPLINE.</span> DRIVEN BY YOU.</h2>
          <div className="mkIntroLine" />
          <p>
            Fitness is not just about lifting weights. It is about
            consistency, confidence and becoming better every day.
            At MK GYM, take the next step towards your fitness goals.
          </p>
          <p>
            Whether you are starting your journey or taking your training
            to the next level, make every workout count.
          </p>
          <button className="mkButton" onClick={() => setJoin(true)}>
            JOIN THE MOVEMENT ↗
          </button>
        </div>
      </section>

      <section className="mkPrograms" id="programs">
        <div className="mkSectionHead">
          <div>
            <small className="mkSectionTag">THE TRAINING FLOOR</small>
            <h2>FIND YOUR <span>STRENGTH.</span></h2>
          </div>
          <p>
            Set your target. Follow your routine. Put in the work.
            Every rep takes you closer to your goal.
          </p>
        </div>

        <div className="mkProgramGrid">
          <article className="mkProgram">
            <small>01 / STRENGTH</small>
            <h3>WEIGHT TRAINING</h3>
            <p>Build strength, improve form and train with purpose.</p>
          </article>
          <article className="mkProgram">
            <small>02 / FITNESS</small>
            <h3>BODY FITNESS</h3>
            <p>Work towards better stamina, conditioning and fitness.</p>
          </article>
          <article className="mkProgram">
            <small>03 / PERSONAL</small>
            <h3>YOUR TRANSFORMATION</h3>
            <p>Stay consistent and keep moving towards your goals.</p>
          </article>
        </div>
      </section>

      <section className="mkPlans" id="membership">
        <div className="mkSectionHead">
          <div>
            <small className="mkSectionTag">MEMBERSHIP OPTIONS</small>
            <h2>YOUR NEXT LEVEL <span>STARTS HERE.</span></h2>
          </div>
          <p>
            Choose the membership that suits your routine.
            Contact us for admission and plan details.
          </p>
        </div>

        <div className="mkPlanGrid">
          {plans.map((p: any, index: number) => (
            <article className="mkPlan" key={p.name}>
              <div className="mkPlanTag">
                MK GYM / {String(index + 1).padStart(2, "0")}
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
                SELECT THIS PLAN ↗
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="mkServices" id="services">
        <div className="mkSectionHead">
          <div>
            <small className="mkSectionTag">MORE THAN A WORKOUT</small>
            <h2>TRAINING & <span>FITNESS ESSENTIALS.</span></h2>
          </div>
          <p>
            Explore available services and fitness essentials.
            Ask our team for current availability.
          </p>
        </div>

        <div className="mkServiceList">
          {visibleServices.map((s: any, index: number) => (
            <article className="mkService" key={s.id || s.name}>
              <div className="mkServiceNum">
                {String(index + 1).padStart(2, "0")}
              </div>
              <div>
                <h3>{s.name}</h3>
                <p>{s.description}</p>
              </div>
              {s.price !== null && s.price !== undefined ? (
                <strong>₹{Number(s.price).toLocaleString("en-IN")}</strong>
              ) : (
                <strong>ENQUIRE</strong>
              )}
              <button onClick={() => askWhatsApp(
                `Hello MK GYM, I want details about ${s.name}. Please contact me.`
              )}>
                ASK ON WHATSAPP ↗
              </button>
            </article>
          ))}
        </div>
      </section>

      <section className="mkJoinBanner">
        <div>
          <small>IT'S YOUR TIME</small>
          <h2>STOP WAITING.<br />START TRAINING.</h2>
          <p>
            Take the first step today. Contact MK GYM and ask about
            membership, training and available services.
          </p>
        </div>
        <button className="mkButton" onClick={() => setJoin(true)}>
          JOIN MK GYM ↗
        </button>
      </section>

      <section className="mkJoinBanner" id="member" style={{ background: "#242424", paddingTop: 45, paddingBottom: 45 }}>
        <div>
          <small>MEMBER ACCESS</small>
          <h2 style={{ fontSize: "clamp(30px,4vw,44px)" }}>YOUR TRAINING. YOUR PROGRESS.</h2>
          <p>
            View your attendance, fee history and membership details
            through your secure member account.
          </p>
        </div>
        <a href="/login" className="mkButton">MEMBER LOGIN ↗</a>
      </section>

      <footer className="mkFooter">
        <div>
          <strong>MK <span>GYM.</span></strong>
          MY LIFE. MY STYLE.
        </div>
        <a href={`https://wa.me/${wa}`}>
          WHATSAPP: 7300146231 ↗
        </a>
      </footer>

      <nav className="mkBottomNav">
        <a href="#home"><span>⌂</span>Home</a>
        <a href="#programs"><span>✦</span>Training</a>
        <a href="#membership"><span>▣</span>Plans</a>
        <a href="/login"><span>♙</span>Login</a>
      </nav>

      {join && (
        <div className="mkModal" onClick={(e) => {
          if (e.target === e.currentTarget) setJoin(false);
        }}>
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
                onChange={(e) => setForm({ ...form, name: e.target.value })}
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
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="10-digit mobile number"
              />
            </label>

            <label>
              Place / City
              <input
                required
                value={form.place}
                onChange={(e) => setForm({ ...form, place: e.target.value })}
                placeholder="Enter your city"
              />
            </label>

            <label>
              Select plan
              <select
                value={form.plan}
                onChange={(e) => setForm({ ...form, plan: e.target.value })}
              >
                {plans.map((p: any) => (
                  <option key={p.name} value={p.name}>{p.name}</option>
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
