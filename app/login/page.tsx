
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase-browser";

export default function Login() {
  const [mode, setMode] = useState<"admin" | "member">("admin");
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
    <main className="min-h-screen flex items-center justify-center bg-[#080d16] px-4 py-10 text-white">
      <div className="w-full max-w-md rounded-2xl border border-white/10 bg-[#111a29] p-7 shadow-2xl">
        <div className="mb-7 text-center">
          <h1 className="text-3xl font-black tracking-wider">
            MK <span className="text-orange-500">GYM</span>
          </h1>
          <p className="mt-2 text-sm text-gray-400">
            MY LIFE. MY STYLE.
          </p>
          <p className="mt-5 text-lg font-semibold">
            Welcome Back
          </p>
          <p className="text-sm text-gray-400">
            Login to your account
          </p>
        </div>

        <div className="mb-6 grid grid-cols-2 rounded-xl bg-[#080d16] p-1">
          <button
            type="button"
            onClick={() => {
              setMode("admin");
              setError("");
            }}
            className={`rounded-lg py-3 text-sm font-bold ${
              mode === "admin"
                ? "bg-orange-500 text-white"
                : "text-gray-400"
            }`}
          >
            Admin Login
          </button>

          <button
            type="button"
            onClick={() => {
              setMode("member");
              setError("");
            }}
            className={`rounded-lg py-3 text-sm font-bold ${
              mode === "member"
                ? "bg-orange-500 text-white"
                : "text-gray-400"
            }`}
          >
            Member Login
          </button>
        </div>

        {mode === "admin" ? (
          <form onSubmit={adminLogin} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Admin Email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter admin email"
                className="w-full rounded-lg border border-white/10 bg-[#080d16] px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border border-white/10 bg-[#080d16] px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {busy ? "Logging in..." : "Login as Admin"}
            </button>
          </form>
        ) : (
          <form onSubmit={memberLogin} className="space-y-4">
            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Mobile Number
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Enter 10-digit mobile number"
                maxLength={13}
                className="w-full rounded-lg border border-white/10 bg-[#080d16] px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-gray-300">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full rounded-lg border border-white/10 bg-[#080d16] px-4 py-3 outline-none focus:border-orange-500"
              />
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full rounded-lg bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600 disabled:opacity-50"
            >
              {busy ? "Logging in..." : "Login as Member"}
            </button>

            <p className="text-center text-xs text-gray-500">
              Login details gym admin se prapt karein.
            </p>
          </form>
        )}

        {error && (
          <div className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 p-3 text-sm text-red-300">
            {error}
          </div>
        )}

        <p className="mt-7 text-center text-xs text-gray-500">
          MK GYM Management System
        </p>
      </div>
    </main>
  );
}
