
"use client";

import {useState} from "react";
import {createClient} from "@/lib/supabase-browser";

export default function Login(){

 const [mode,setMode]=useState<"admin"|"member">("admin");
 const [email,setEmail]=useState("");
 const [password,setPassword]=useState("");
 const [phone,setPhone]=useState("");
 const [error,setError]=useState("");
 const [busy,setBusy]=useState(false);

 async function adminLogin(e:React.FormEvent){
  e.preventDefault();
  setBusy(true);
  setError("");

  const sb=createClient();

  const {error}=await sb.auth.signInWithPassword({
   email,
   password
  });

  if(error){
   setError(error.message);
   setBusy(false);
   return;
  }

  location.href="/admin";
 }

 async function memberLogin(e:React.FormEvent){
  e.preventDefault();
  setBusy(true);
  setError("");

  const cleanPhone=phone.replace(/\D/g,"");

  const formattedPhone=cleanPhone.startsWith("91")
   ? `+${cleanPhone}`
   : `+91${cleanPhone}`;

  if(!/^\+91[6-9]\d{9}$/.test(formattedPhone)){
   setError("Please enter a valid 10 digit Indian mobile number.");
   setBusy(false);
   return;
  }

  const sb=createClient();

  const {error}=await sb.auth.signInWithPassword({
   phone:formattedPhone,
   password
  });

  if(error){
   setError(error.message);
   setBusy(false);
   return;
  }

  location.href="/member";
 }

 return (
  <main className="authPage">
   <div className="authCard">

    <a href="/" className="brand">
     MK <b>GYM</b>
     <small>MY LIFE. MY STYLE.</small>
    </a>

    <p className="eyebrow">SECURE ACCESS</p>

    <div className="tabs">
     <button
      type="button"
      className={mode==="admin"?"selected":""}
      onClick={()=>{
       setMode("admin");
       setError("");
      }}
     >
      OWNER / STAFF
     </button>

     <button
      type="button"
      className={mode==="member"?"selected":""}
      onClick={()=>{
       setMode("member");
       setError("");
      }}
     >
      MEMBER
     </button>
    </div>

    {mode==="admin"?(
     <form onSubmit={adminLogin}>
      <h1>Admin Login</h1>

      <label>
       Email
       <input
        type="email"
        required
        value={email}
        onChange={e=>setEmail(e.target.value)}
       />
      </label>

      <label>
       Password
       <input
        type="password"
        required
        value={password}
        onChange={e=>setPassword(e.target.value)}
       />
      </label>

      <button className="goldBtn" disabled={busy}>
       {busy?"PLEASE WAIT":"LOGIN TO DASHBOARD"}
      </button>
     </form>
    ):(
     <form onSubmit={memberLogin}>
      <h1>Member Login</h1>

      <label>
       Registered mobile number
       <input
        type="tel"
        required
        value={phone}
        onChange={e=>setPhone(e.target.value)}
        placeholder="10 digit mobile number"
       />
      </label>

      <label>
       Password
       <input
        type="password"
        required
        value={password}
        onChange={e=>setPassword(e.target.value)}
        placeholder="Enter your password"
       />
      </label>

      <button className="goldBtn" disabled={busy}>
       {busy?"PLEASE WAIT":"LOGIN TO MEMBER DASHBOARD"}
      </button>

      <small>
       Login using the mobile number and password provided by MK GYM.
       No SMS OTP required.
      </small>
     </form>
    )}

    {error&&<p className="error">{error}</p>}

    <a href="/" className="backLink">← Back to website</a>

   </div>
  </main>
 );
}
