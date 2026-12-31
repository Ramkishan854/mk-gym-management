
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function Login() {
  const [mode, setMode] = useState<"admin" | "member">("member");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const sb = createClient();

  async function adminLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const { error } = await sb.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (error) {
      setError(error.message);
      setBusy(false);
      return;
    }

    window.location.href = "/admin";
  }

  async function memberLogin(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setBusy(true);

    const digits = phone.replace(/\D/g, "");
    const tenDigitPhone = digits.startsWith("91")
      ? digits.slice(2)
      : digits;

    if (!/^[6-9]\d{9}$/.test(tenDigitPhone)) {
      setError("Please enter a valid 10-digit mobile number.");
      setBusy(false);
      return;
    }

    const internalEmail = `mk${tenDigitPhone}@mkgym-login.com`;

    const { error } = await sb.auth.signInWithPassword({
      email: internalEmail,
      password,
    });

    if (error) {
      setError("Invalid mobile number or password.");
      setBusy(false);
      return;
    }

    window.location.href = "/member";
  }

  return (
    <main className="authPage">
      <div className="authCard">

        <div className="brand">
          MK <b>GYM</b>
          <small>MY LIFE. MY STYLE.</small>
        </div>

        <div>
          <h1>Welcome Back</h1>
          <p className="muted">
            Login to your MK GYM account
          </p>
        </div>

        <div className="tabs">
          <button
            type="button"
            className={mode === "admin" ? "selected" : ""}
            onClick={() => {
              setMode("admin");
              setError("");
              setPassword("");
            }}
          >
            Admin Login
          </button>

          <button
            type="button"
            className={mode === "member" ? "selected" : ""}
            onClick={() => {
              setMode("member");
              setError("");
              setPassword("");
            }}
          >
            Member Login
          </button>
        </div>

        {mode === "admin" ? (
          <form onSubmit={adminLogin}>
            <label>
              Admin Email
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
              />
            </label>

            <label>
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter admin password"
              />
            </label>

            <button
              type="submit"
              className="goldBtn"
              disabled={busy}
            >
              {busy ? "Logging in..." : "LOGIN AS ADMIN"}
            </button>
          </form>
        ) : (
          <form onSubmit={memberLogin}>
            <label>
              Mobile Number
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                maxLength={13}
              />
            </label>

            <label>
              Password
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter member password"
              />
            </label>

            <button
              type="submit"
              className="goldBtn"
              disabled={busy}
            >
              {busy ? "Logging in..." : "LOGIN AS MEMBER"}
            </button>

            <small>
              Login details gym admin se prapt karein.
            </small>
          </form>
        )}

        {error && (
          <div className="error">{error}</div>
        )}

        <a href="/" className="backLink">
          ← Back to MK GYM Website
        </a>

      </div>
    </main>
  );
}
