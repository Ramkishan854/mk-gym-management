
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

const photos = {
  hero: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?auto=format&fit=crop&w=2200&q=90",
  training: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=1200&q=90",
  strength: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?auto=format&fit=crop&w=1200&q=90",
  equipment: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?auto=format&fit=crop&w=1200&q=90",
};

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

  useEffect(() => {
    async function loadData() {
      try {
        const sb = createClient();

        const { data: serviceData } = await sb
          .from("services")
          .select("id,name,description,price,active")
          .eq("active", true)
          .order("sort_order");

        if (serviceData) setServices(serviceData);

        const { data: setting } = await sb
          .from("settings")
          .select("value")
          .eq("key", "membership_plans")
          .maybeSingle();

        if (setting?.value && Array.isArray(setting.value)) {
          setPlans(setting.value);
        }
      } catch (error) {
        console.error("Homepage data error:", error);
      }
    }

    loadData();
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
    const selected = plans.find((p) => p.name === form.plan);
    const price = selected?.price ?? "Please confirm";

    askWhatsApp(
      `Hello MK GYM! I want to enquire about membership.\n\nName: ${form.name}\nMobile: ${form.phone}\nPlace: ${form.place}\nPlan: ${form.plan}\nPrice: Rs. ${price}`
    );
  }

  return (
    <main className="mkNew">
      <style jsx global>{`
        .mkNew {
          --orange: #f47721;
          --orangeLight: #ff963e;
          --black: #171717;
          --dark: #202020;
          --cream: #f4f0e9;
          --grey: #a8a39c;
          background: var(--cream);
          color: var(--black);
          font-family: Arial, Helvetica, sans-serif;
          overflow: hidden;
        }

        .mkNew * { box-sizing: border-box; }
        .mkNew button, .mkNew input, .mkNew select { font: inherit; }
        .mkNew button, .mkNew a { -webkit-tap-highlight-color: transparent; }
        .mkNew a { text-decoration: none; }

        .mkTop {
          height: 76px;
          padding: 0 7%;
          background: #171717;
          display: flex;
          align-items: center;
          justify-content: space-between;
          color: white;
          position: sticky;
          top: 0;
          z-index: 30;
          border-bottom: 1px solid #373737;
        }

        .mkLogo {
          color: white;
          font-size: 29px;
          font-weight: 1000;
          letter-spacing: -2px;
          line-height: 1;
        }

        .mkLogo span { color: var(--orange); }

        .mkLogo small {
          display: block;
          font-size: 8px;
          letter-spacing: 4px;
          color: #aaa;
          margin-top: 7px;
        }

        .mkMenu {
          display: flex;
          align-items: center;
          gap: 30px;
        }

        .mkMenu a {
          color: #ddd;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .mkMenu a:hover { color: var(--orange); }

        .mkMenu .mkNavCta {
          padding: 15px 22px;
          background: var(--orange);
          color: #171717;
        }

        .mkMobileCta { display: none; }

        .mkHero {
          min-height: 720px;
          height: calc(100svh - 76px);
          max-height: 900px;
          display: flex;
          align-items: center;
          position: relative;
          padding: 7% 9%;
          isolation: isolate;
          color: white;
          background:
            linear-gradient(90deg, #101010 0%, #101010ed 28%, #1010108c 62%, #10101020 100%),
            linear-gradient(0deg, #10101085, transparent 60%),
            url("${photos.hero}") center/cover;
        }

        .mkHero:after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -1;
          background: linear-gradient(120deg, #f477211c, transparent 55%);
        }

        .mkHeroContent { max-width: 780px; }

        .mkOverline {
          color: var(--orangeLight);
          font-size: 11px;
          font-weight: 900;
          letter-spacing: 5px;
          margin-bottom: 28px;
        }

        .mkHero h1 {
          font-size: clamp(78px, 12vw, 160px);
          line-height: .78;
          letter-spacing: -10px;
          margin: 0;
          font-weight: 1000;
        }

        .mkHero h1 span {
          color: var(--orange);
          display: block;
        }

        .mkHero h2 {
          margin: 35px 0 15px;
          font-size: 14px;
          letter-spacing: 7px;
        }

        .mkHero p {
          max-width: 420px;
          color: #d1d1d1;
          font-size: 15px;
          line-height: 1.9;
        }

        .mkPrimary {
          margin-top: 23px;
          padding: 18px 27px;
          background: var(--orange);
          color: #171717;
          border: 0;
          font-size: 11px;
          font-weight: 1000;
          letter-spacing: 1.2px;
          cursor: pointer;
          transition: .2s;
        }

        .mkPrimary:hover {
          background: var(--orangeLight);
          transform: translateY(-3px);
        }

        .mkHeroMark {
          position: absolute;
          right: 5%;
          bottom: 45px;
          writing-mode: vertical-rl;
          font-size: 9px;
          letter-spacing: 4px;
          color: #eee;
        }

        .mkMovingLine {
          background: var(--orange);
          color: #171717;
          padding: 19px 5%;
          display: flex;
          justify-content: space-around;
          gap: 20px;
          font-weight: 1000;
          font-size: 11px;
          letter-spacing: 2px;
          flex-wrap: wrap;
        }

        .mkAbout {
          padding: 110px 9%;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          align-items: center;
          gap: 8%;
        }

        .mkAboutPhoto {
          height: 570px;
          background: url("${photos.training}") center/cover;
          position: relative;
        }

        .mkPhotoStamp {
          position: absolute;
          bottom: 0;
          right: 0;
          background: var(--orange);
          color: #171717;
          padding: 20px 25px;
          font-weight: 1000;
          font-size: 11px;
          letter-spacing: 2px;
        }

        .mkKicker {
          color: var(--orange);
          font-size: 10px;
          font-weight: 1000;
          letter-spacing: 4px;
        }

        .mkAbout h2 {
          font-size: clamp(42px, 5vw, 72px);
          line-height: .94;
          letter-spacing: -4px;
          margin: 22px 0;
        }

        .mkAbout h2 span { color: var(--orange); }

        .mkAbout p {
          color: #69645f;
          font-size: 15px;
          line-height: 2;
        }

        .mkBigNumber {
          color: var(--orange);
          font-size: 58px;
          font-weight: 1000;
          letter-spacing: -4px;
          margin-top: 30px;
        }

        .mkBigNumber small {
          display: block;
          color: #777;
          font-size: 10px;
          letter-spacing: 3px;
        }

        .mkTraining {
          background: #191919;
          color: white;
          padding: 100px 9%;
        }

        .mkTrainingHead {
          display: flex;
          align-items: end;
          justify-content: space-between;
          gap: 30px;
          margin-bottom: 55px;
        }

        .mkTraining h2 {
          font-size: clamp(42px, 6vw, 78px);
          line-height: .9;
          letter-spacing: -5px;
          margin: 17px 0 0;
        }

        .mkTraining h2 span { color: var(--orange); }

        .mkTrainingHead p {
          max-width: 330px;
          color: #aaa;
          font-size: 13px;
          line-height: 1.9;
        }

        .mkTrainingRows {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 55px;
        }

        .mkTrainingItem { min-width: 0; }

        .mkTrainingImage {
          height: 390px;
          background-size: cover;
          background-position: center;
          filter: saturate(.82);
        }

        .mkTrainingImage.one { background-image: url("${photos.strength}"); }
        .mkTrainingImage.two { background-image: url("${photos.equipment}"); }

        .mkTrainingItem h3 {
          font-size: 27px;
          margin: 24px 0 8px;
          letter-spacing: -1px;
        }

        .mkTrainingItem p {
          color: #aaa;
          font-size: 13px;
          line-height: 1.8;
          max-width: 450px;
        }

        .mkTrainingItem small {
          color: var(--orange);
          font-size: 10px;
          font-weight: 900;
          letter-spacing: 3px;
        }

        .mkMembership {
          padding: 110px 9%;
          background: var(--cream);
        }

        .mkMembershipHead {
          display: flex;
          justify-content: space-between;
          align-items: end;
          gap: 30px;
          margin-bottom: 45px;
        }

        .mkMembership h2 {
          font-size: clamp(42px, 6vw, 76px);
          line-height: .9;
          letter-spacing: -5px;
          margin: 18px 0 0;
        }

        .mkMembership h2 span { color: var(--orange); }

        .mkMembershipHead p {
          max-width: 300px;
          color: #777;
          font-size: 13px;
          line-height: 1.8;
        }

        .mkPriceList { border-top: 2px solid #171717; }

        .mkPriceRow {
          display: grid;
          grid-template-columns: 75px 1fr auto 155px;
          align-items: center;
          gap: 20px;
          padding: 26px 5px;
          border-bottom: 1px solid #c9c2b8;
          transition: .2s;
        }

        .mkPriceRow:hover {
          padding-left: 17px;
          background: #ebe5dc;
        }

        .mkPriceIndex {
          color: var(--orange);
          font-size: 13px;
          font-weight: 1000;
        }

        .mkPriceRow h3 {
          font-size: 22px;
          margin: 0;
          letter-spacing: -.5px;
        }

        .mkPriceAmount {
          font-size: 26px;
          font-weight: 1000;
          letter-spacing: -1px;
          white-space: nowrap;
        }

        .mkPriceRow button {
          border: 1px solid #171717;
          background: transparent;
          padding: 14px 12px;
          color: #171717;
          font-size: 9px;
          font-weight: 1000;
          letter-spacing: .5px;
          cursor: pointer;
        }

        .mkPriceRow button:hover {
          background: var(--orange);
          border-color: var(--orange);
        }

        .mkNoData {
          padding: 25px 0;
          color: #777;
          border-bottom: 1px solid #ccc;
          font-size: 14px;
        }

        .mkServices {
          background: #191919;
          color: white;
          padding: 105px 9%;
        }

        .mkServicesHead {
          margin-bottom: 45px;
        }

        .mkServices h2 {
          font-size: clamp(42px, 6vw, 76px);
          line-height: .9;
          letter-spacing: -5px;
          margin: 18px 0;
        }

        .mkServices h2 span { color: var(--orange); }

        .mkServicesHead p {
          color: #aaa;
          font-size: 13px;
          line-height: 1.8;
          max-width: 480px;
        }

        .mkServiceRow {
          display: grid;
          grid-template-columns: 75px 1fr auto;
          align-items: center;
          gap: 20px;
          padding: 25px 5px;
          border-top: 1px solid #484848;
        }

        .mkServiceRow:last-child { border-bottom: 1px solid #484848; }

        .mkServiceRow:hover { background: #222; }

        .mkServiceRow > span {
          color: var(--orange);
          font-weight: 1000;
          font-size: 13px;
        }

        .mkServiceRow h3 {
          margin: 0 0 7px;
          font-size: 22px;
        }

        .mkServiceRow p {
          margin: 0;
          color: #aaa;
          font-size: 12px;
          line-height: 1.7;
        }

        .mkServiceRow button {
          border: 0;
          border-bottom: 2px solid var(--orange);
          background: transparent;
          color: white;
          padding: 12px 0;
          font-size: 10px;
          font-weight: 900;
          cursor: pointer;
        }

        .mkFinal {
          min-height: 420px;
          padding: 85px 9%;
          color: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 30px;
          background:
            linear-gradient(90deg, #111 0%, #111e 55%, #1119),
            url("${photos.hero}") center/cover;
        }

        .mkFinal h2 {
          font-size: clamp(42px, 6vw, 76px);
          line-height: .9;
          letter-spacing: -4px;
          margin: 20px 0;
        }

        .mkFinal h2 span { color: var(--orange); }

        .mkFinal p {
          color: #ccc;
          font-size: 13px;
          line-height: 1.8;
          max-width: 440px;
        }

        .mkFooter {
          background: #111;
          color: #aaa;
          padding: 35px 9%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          font-size: 11px;
        }

        .mkFooter strong {
          color: white;
          font-size: 28px;
          letter-spacing: -2px;
        }

        .mkFooter strong span { color: var(--orange); }
        .mkFooter a { color: var(--orangeLight); font-weight: 900; }

        .mkLoginBand {
          padding: 40px 9%;
          background: #242424;
          color: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
        }

        .mkLoginBand h3 { margin: 0 0 7px; font-size: 23px; }
        .mkLoginBand p { color: #aaa; font-size: 12px; margin: 0; }

        .mkLoginBand a {
          color: var(--orange);
          font-size: 11px;
          font-weight: 1000;
          border-bottom: 1px solid var(--orange);
          padding: 10px 0;
        }

        .mkBottom {
          display: none;
        }

        .mkModal {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: #000d;
          display: grid;
          place-items: center;
          padding: 16px;
          backdrop-filter: blur(7px);
        }

        .mkForm {
          width: min(100%, 460px);
          max-height: 92svh;
          overflow-y: auto;
          background: var(--cream);
          color: #171717;
          padding: 32px;
          border-top: 6px solid var(--orange);
          position: relative;
        }

        .mkForm h2 {
          font-size: 34px;
          margin: 10px 0 24px;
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

        .mkForm .mkPrimary { width: 100%; }

        .mkClose {
          position: absolute;
          right: 13px;
          top: 8px;
          border: 0;
          background: none;
          font-size: 30px;
          cursor: pointer;
        }

        .mkFormNote {
          display: block;
          color: #777;
          font-size: 10px;
          line-height: 1.7;
          text-align: center;
          margin-top: 15px;
        }

        @media(max-width: 850px) {
          .mkMenu { gap: 15px; }
          .mkMenu a { font-size: 9px; }
          .mkAbout { padding: 80px 6%; gap: 5%; }
          .mkTraining, .mkMembership, .mkServices { padding: 80px 6%; }
        }

        @media(max-width: 600px) {
          .mkNew { padding-bottom: 65px; }
          .mkTop { height: 65px; padding: 0 18px; }
          .mkLogo { font-size: 25px; }
          .mkMenu { display: none; }

          .mkMobileCta {
            display: block;
            background: var(--orange);
            color: #171717;
            padding: 12px 15px;
            font-size: 10px;
            font-weight: 1000;
          }

          .mkHero {
            height: auto;
            min-height: 700px;
            padding: 80px 23px 95px;
            background-position: 57% center;
            background-image:
              linear-gradient(90deg, #101010ee, #10101088 75%, #10101055),
              linear-gradient(0deg, #10101099, transparent),
              url("${photos.hero}");
          }

          .mkOverline { font-size: 9px; letter-spacing: 3px; }
          .mkHero h1 { font-size: clamp(75px, 19vw, 105px); letter-spacing: -6px; }
          .mkHero h2 { font-size: 11px; letter-spacing: 4px; margin-top: 28px; }
          .mkHero p { font-size: 14px; max-width: 300px; }
          .mkHeroMark { right: 12px; bottom: 18px; font-size: 8px; }

          .mkMovingLine {
            padding: 16px 12px;
            font-size: 8px;
            gap: 12px;
            letter-spacing: .7px;
          }

          .mkAbout {
            display: flex;
            flex-direction: column;
            padding: 65px 22px;
            gap: 30px;
          }

          .mkAboutPhoto { height: 350px; width: 100%; order: 2; }
          .mkAbout h2 { font-size: 45px; }
          .mkAbout p { font-size: 14px; }

          .mkTraining, .mkMembership, .mkServices { padding: 70px 22px; }

          .mkTrainingHead, .mkMembershipHead {
            display: block;
            margin-bottom: 32px;
          }

          .mkTraining h2, .mkMembership h2, .mkServices h2 {
            font-size: 45px;
            letter-spacing: -3px;
          }

          .mkTrainingHead p, .mkMembershipHead p { margin-top: 20px; }

          .mkTrainingRows { grid-template-columns: 1fr; gap: 38px; }
          .mkTrainingImage { height: 300px; }
          .mkTrainingItem h3 { font-size: 23px; }

          .mkPriceRow {
            grid-template-columns: 32px 1fr auto;
            gap: 10px;
            padding: 22px 0;
          }

          .mkPriceRow h3 { font-size: 16px; }
          .mkPriceAmount { font-size: 19px; }
          .mkPriceRow button {
            grid-column: 2 / 4;
            justify-self: start;
            padding: 10px 12px;
            margin-top: 3px;
          }

          .mkServiceRow {
            grid-template-columns: 35px 1fr;
            gap: 12px;
            padding: 22px 0;
          }

          .mkServiceRow h3 { font-size: 18px; }
          .mkServiceRow button {
            grid-column: 2;
            justify-self: start;
          }

          .mkFinal {
            min-height: 420px;
            padding: 65px 23px;
            display: block;
          }

          .mkFinal h2 { font-size: 47px; }
          .mkFinal .mkPrimary { margin-top: 15px; }

          .mkLoginBand {
            padding: 30px 22px;
            display: block;
          }

          .mkLoginBand a {
            display: inline-block;
            margin-top: 17px;
          }

          .mkFooter {
            display: block;
            padding: 30px 22px;
            line-height: 2;
          }

          .mkFooter a { display: inline-block; margin-top: 15px; }

          .mkBottom {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            position: fixed;
            left: 0;
            right: 0;
            bottom: 0;
            height: 65px;
            z-index: 50;
            background: #171717;
            border-top: 1px solid #444;
            padding-bottom: env(safe-area-inset-bottom);
          }

          .mkBottom a {
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            gap: 5px;
            color: #ddd;
            font-size: 9px;
            font-weight: 800;
          }

          .mkBottom span { color: var(--orange); font-size: 19px; }
          .mkForm { padding: 28px 21px; }
        }
      `}</style>

      <header className="mkTop">
        <a href="#home" className="mkLogo">
          MK <span>GYM.</span>
          <small>MY LIFE. MY STYLE.</small>
        </a>

        <nav className="mkMenu">
          <a href="#home">HOME</a>
          <a href="#about">ABOUT</a>
          <a href="#training">TRAINING</a>
          <a href="#membership">MEMBERSHIP</a>
          <a href="/login">MEMBER LOGIN</a>
          <a href="#membership" className="mkNavCta">JOIN NOW ↗</a>
        </nav>

        <a href="#membership" className="mkMobileCta">JOIN NOW ↗</a>
      </header>

      <section className="mkHero" id="home">
        <div className="mkHeroContent">
          <div className="mkOverline">WELCOME TO THE STRONG SIDE</div>
          <h1>BUILT <span>STRONG.</span></h1>
          <h2>MY LIFE. MY STYLE.</h2>
          <p>
            No shortcuts. No excuses. Just hard work, consistency
            and a stronger version of you. Your fitness journey
            starts at MK GYM.
          </p>
          <button className="mkPrimary" onClick={() => setJoin(true)}>
            START YOUR JOURNEY &nbsp; ↗
          </button>
        </div>
        <div className="mkHeroMark">STRENGTH • DISCIPLINE • RESULTS</div>
      </section>

      <div className="mkMovingLine">
        <span>STRENGTH</span><span>✦</span>
        <span>DISCIPLINE</span><span>✦</span>
        <span>PERFORMANCE</span><span>✦</span>
        <span>NO EXCUSES</span>
      </div>

      <section className="mkAbout" id="about">
        <div className="mkAboutPhoto">
          <div className="mkPhotoStamp">YOUR TIME. YOUR TRANSFORMATION.</div>
        </div>

        <div>
          <div className="mkKicker">THE MK GYM EXPERIENCE</div>
          <h2>MORE THAN A <span>GYM.</span></h2>
          <p>
            Fitness is built one day at a time. Train with purpose,
            stay consistent and push beyond your limits.
          </p>
          <p>
            Whether you are beginning your fitness journey or
            improving your strength, make every workout count.
          </p>
          <div className="mkBigNumber">
            100%<small>COMMITMENT STARTS WITH YOU</small>
          </div>
        </div>
      </section>

      <section className="mkTraining" id="training">
        <div className="mkTrainingHead">
          <div>
            <div className="mkKicker">THE TRAINING FLOOR</div>
            <h2>TRAIN WITH <span>PURPOSE.</span></h2>
          </div>
          <p>
            Focus on your form. Challenge your limits.
            Build strength with every session.
          </p>
        </div>

        <div className="mkTrainingRows">
          <article className="mkTrainingItem">
            <div className="mkTrainingImage one" />
            <small>01 / STRENGTH</small>
            <h3>WEIGHT TRAINING</h3>
            <p>Build strength, improve your form and train with purpose.</p>
          </article>

          <article className="mkTrainingItem">
            <div className="mkTrainingImage two" />
            <small>02 / FITNESS</small>
            <h3>FITNESS & CONDITIONING</h3>
            <p>Work towards better stamina, fitness and consistency.</p>
          </article>
        </div>
      </section>

      <section className="mkMembership" id="membership">
        <div className="mkMembershipHead">
          <div>
            <div className="mkKicker">MEMBERSHIP OPTIONS</div>
            <h2>MAKE YOUR <span>MOVE.</span></h2>
          </div>
          <p>
            Choose your membership and take the next step.
            Select a plan to enquire directly on WhatsApp.
          </p>
        </div>

        <div className="mkPriceList">
          {plans.length ? plans.map((p: any, index: number) => (
            <div className="mkPriceRow" key={p.name}>
              <span className="mkPriceIndex">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3>{p.name}</h3>
              <div className="mkPriceAmount">
                ₹{Number(p.price).toLocaleString("en-IN")}
              </div>
              <button onClick={() => {
                setForm((f) => ({ ...f, plan: p.name }));
                setJoin(true);
              }}>
                ENQUIRE NOW ↗
              </button>
            </div>
          )) : (
            <div className="mkNoData">Membership plans will be updated soon. Contact the gym for details.</div>
          )}
        </div>
      </section>

      <section className="mkServices" id="services">
        <div className="mkServicesHead">
          <div className="mkKicker">WHAT'S AVAILABLE AT MK GYM</div>
          <h2>YOUR FITNESS. <span>YOUR WAY.</span></h2>
          <p>
            Explore gym services and available fitness essentials.
            Contact us for details and availability.
          </p>
        </div>

        {services.length ? services.map((s, index) => (
          <article className="mkServiceRow" key={s.id}>
            <span>{String(index + 1).padStart(2, "0")}</span>
            <div>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
            </div>
            <button onClick={() => askWhatsApp(
              `Hello MK GYM, I want details about ${s.name}. Please contact me.`
            )}>
              ASK DETAILS ↗
            </button>
          </article>
        )) : (
          <div className="mkNoData">
            Services will be updated soon. Contact MK GYM for information.
          </div>
        )}
      </section>

      <section className="mkFinal">
        <div>
          <div className="mkKicker">YOUR TIME IS NOW</div>
          <h2>STOP WAITING.<br /><span>START TRAINING.</span></h2>
          <p>
            Take the first step towards your fitness goals.
            Contact MK GYM for membership and admission details.
          </p>
        </div>
        <button className="mkPrimary" onClick={() => setJoin(true)}>
          JOIN MK GYM ↗
        </button>
      </section>

      <section className="mkLoginBand">
        <div>
          <h3>ALREADY A MEMBER?</h3>
          <p>Access your attendance, membership and fee details.</p>
        </div>
        <a href="/login">MEMBER LOGIN ↗</a>
      </section>

      <footer className="mkFooter">
        <div>
          <strong>MK <span>GYM.</span></strong><br />
          MY LIFE. MY STYLE.
        </div>
        <a href={`https://wa.me/${wa}`}>WHATSAPP: 7300146231 ↗</a>
      </footer>

      <nav className="mkBottom">
        <a href="#home"><span>⌂</span>Home</a>
        <a href="#training"><span>✦</span>Training</a>
        <a href="#membership"><span>₹</span>Plans</a>
        <a href="/login"><span>♙</span>Login</a>
      </nav>

      {join && (
        <div className="mkModal" onClick={(e) => {
          if (e.target === e.currentTarget) setJoin(false);
        }}>
          <form className="mkForm" onSubmit={sendJoin}>
            <button type="button" className="mkClose" onClick={() => setJoin(false)}>×</button>
            <div className="mkKicker">MEMBERSHIP ENQUIRY</div>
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

            <button className="mkPrimary" type="submit">
              CONTINUE ON WHATSAPP ↗
            </button>

            <small className="mkFormNote">
              Your details will be filled into WhatsApp. Press Send there to complete your enquiry.
            </small>
          </form>
        </div>
      )}
    </main>
  );
}
