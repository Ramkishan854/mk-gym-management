 "use client";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type Service = {id:string;name:string;description:string;price:number|null;active:boolean};
export default function Home() {
  const [services,setServices]=useState<Service[]>([]);
  const [plans,setPlans]=useState<any[]>([
    {name:"1 Month",price:450},{name:"3 Months",price:1200},{name:"6 Months",price:2100},{name:"1 Year",price:4800},
    {name:"3 Months Transformation",price:2000},{name:"6 Months Transformation",price:4000}
  ]);
  const [join,setJoin]=useState(false);
  const [form,setForm]=useState({name:"",phone:"",place:"",plan:"1 Month"});
  const wa=process.env.NEXT_PUBLIC_GYM_WHATSAPP||"917300146231";
  useEffect(()=>{(async()=>{
    const sb=createClient();
    const {data}=await sb.from("services").select("id,name,description,price,active").eq("active",true).order("sort_order");
    if(data?.length)setServices(data);
    const {data:setting}=await sb.from("settings").select("value").eq("key","membership_plans").maybeSingle();
    if(setting?.value) setPlans(setting.value);
  })()},[]);
  function sendJoin(e:React.FormEvent){e.preventDefault();const price=plans.find(p=>p.name===form.plan)?.price??"Confirm at gym";
    const message=`MK GYM Admission Enquiry\nName: ${form.name}\nMobile: ${form.phone}\nPlace: ${form.place}\nPlan: ${form.plan}\nPrice: ₹${price}`;
    window.open(`https://wa.me/${wa}?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");}
  function askService(name:string){const message=`Hello MK GYM, I want details about: ${name}. Please contact me.`;window.open(`https://wa.me/${wa}?text=${encodeURIComponent(message)}`,"_blank","noopener,noreferrer");}
  return <main>
    <header className="siteHeader"><a className="brand" href="#">MK <b>GYM</b><small>MY LIFE. MY STYLE.</small></a><a className="headerJoin" href="#membership">JOIN THE GYM ↗</a></header>
    <section className="hero" id="home"><div className="heroCopy"><p className="eyebrow">DISCIPLINE · STRENGTH · RESULTS</p><h1>MK <span>GYM</span></h1><h2>MY LIFE. MY STYLE.</h2><p>No shortcuts. No excuses. Just focused training, expert guidance and a stronger version of you.</p><button className="goldBtn" onClick={()=>setJoin(true)}>JOIN NOW ↗</button></div><div className="verticalMark">BUILT BY DISCIPLINE</div></section>
    <section className="section" id="membership"><p className="eyebrow">TRAIN WITH PURPOSE</p><h2>Membership Plans</h2><p className="muted">Choose a plan that fits your fitness journey.</p><div className="cards">{plans.map((p:any)=><article className="tile" key={p.name}><h3>{p.name}</h3><strong>₹{Number(p.price).toLocaleString("en-IN")}</strong><button onClick={()=>{setForm(f=>({...f,plan:p.name}));setJoin(true)}}>JOIN NOW ↗</button></article>)}</div></section>
    <section className="section dark" id="supplements"><p className="eyebrow">FUEL YOUR TRAINING</p><h2>Services & Supplements</h2><div className="cards">{services.length?services.map(s=><article className="tile" key={s.id}><h3>{s.name}</h3><p>{s.description}</p>{s.price!==null&&<strong>₹{s.price}</strong>}<button onClick={()=>askService(s.name)}>ENQUIRE ON WHATSAPP ↗</button></article>):[
      {name:"Personal Training",description:"Personalised fitness guidance.",price:null},{name:"Weight Gain / Weight Loss",description:"Transformation plans and progress support.",price:null},{name:"Pintola Oats",description:"Nutrition and gym essentials.",price:520},{name:"Creatine",description:"Ask about available brands and pack sizes.",price:530}
    ].map(s=><article className="tile" key={s.name}><h3>{s.name}</h3><p>{s.description}</p>{s.price!==null&&<strong>₹{s.price}</strong>}<button onClick={()=>askService(s.name)}>ENQUIRE ON WHATSAPP ↗</button></article>)}</div></section>
    <section className="section memberPromo" id="member"><div><p className="eyebrow">YOUR PERSONAL SPACE</p><h2>Your Fitness Records</h2><p className="muted">View your own attendance, fee history and nutrition records securely.</p></div><a className="outlineBtn" href="/login">MEMBER LOGIN ↗</a></section>
    <footer>MK GYM · MY LIFE. MY STYLE. <a href={`https://wa.me/${wa}`}>WhatsApp: 7300146231</a></footer>
    <nav className="bottomNav"><a href="#home"><span>⌂</span>Home</a><a href="#supplements"><span>✦</span>Supplements</a><a href="#membership"><span>▣</span>Membership</a><a href="/login"><span>♙</span>Member Login</a></nav>
    {join&&<div className="modal"><form className="formBox" onSubmit={sendJoin}><button type="button" className="close" onClick={()=>setJoin(false)}>×</button><p className="eyebrow">START YOUR JOURNEY</p><h2>Join MK GYM</h2><label>Full name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>Mobile number<input required pattern="[0-9]{10}" maxLength={10} inputMode="numeric" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})}/></label><label>Place / City<input required value={form.place} onChange={e=>setForm({...form,place:e.target.value})}/></label><label>Select plan<select value={form.plan} onChange={e=>setForm({...form,plan:e.target.value})}>{plans.map((p:any)=><option key={p.name}>{p.name}</option>)}</select></label><button className="goldBtn">SUBMIT ON WHATSAPP ↗</button><small>WhatsApp opens with your details filled in. Press Send there.</small></form></div>}
  </main>;
}
