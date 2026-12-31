
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Target = {
  id: number;
  x: number;
  y: number;
  danger: boolean;
};

export default function MKGymGame() {
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(30);
  const [score, setScore] = useState(0);
  const [best, setBest] = useState(0);
  const [target, setTarget] = useState<Target>({
    id: 1, x: 50, y: 50, danger: false,
  });
  const [message, setMessage] = useState("Ready for the challenge?");

  useEffect(() => {
    try {
      setBest(Number(localStorage.getItem("mk-gym-game-best") || 0));
    } catch {}
  }, []);

  useEffect(() => {
    if (!playing || time <= 0) return;

    const timer = window.setTimeout(() => {
      setTime((old) => Math.max(0, old - 1));
    }, 1000);

    return () => window.clearTimeout(timer);
  }, [playing, time]);

  useEffect(() => {
    if (!playing || time !== 0) return;

    setPlaying(false);
    setMessage("Time's up! Great effort!");

    const newBest = Math.max(best, score);
    setBest(newBest);

    try {
      localStorage.setItem("mk-gym-game-best", String(newBest));
    } catch {}
  }, [playing, time, score, best]);

  function newTarget() {
    setTarget({
      id: Date.now() + Math.random(),
      x: 9 + Math.random() * 76,
      y: 9 + Math.random() * 70,
      danger: Math.random() < 0.23,
    });
  }

  function startGame() {
    setScore(0);
    setTime(30);
    setMessage("Tap orange energy. Avoid red danger!");
    setTarget({ id: Date.now(), x: 50, y: 50, danger: false });
    setPlaying(true);
  }

  function hitTarget() {
    if (!playing) return;

    if (target.danger) {
      setScore((old) => Math.max(0, old - 2));
      setMessage("Oops! Danger ball. Try again!");
    } else {
      setScore((old) => old + 1);
      setMessage("Great tap! Keep going!");
    }

    newTarget();
  }

  return (
    <main style={{
      minHeight: "100svh",
      background: "radial-gradient(circle at top,#302015,#080b0c 65%)",
      color: "white",
      padding: "25px 15px",
      fontFamily: "Arial,sans-serif",
    }}>
      <div style={{
        width: "min(100%,520px)",
        margin: "auto",
        padding: 20,
        background: "linear-gradient(145deg,#202626,#0b0e0e)",
        border: "1px solid #f47721",
        borderRadius: 22,
        boxShadow: "0 20px 60px #000",
      }}>
        <Link href="/" style={{
          color: "#ff963e",
          textDecoration: "none",
          fontWeight: 800,
          fontSize: 13,
        }}>
          ← BACK TO MK GYM
        </Link>

        <p style={{
          color: "#ff963e",
          fontSize: 11,
          fontWeight: 900,
          letterSpacing: 3,
          marginTop: 25,
        }}>
          MK GYM ARCADE
        </p>

        <h1 style={{
          fontSize: 30,
          fontStyle: "italic",
          margin: "8px 0",
        }}>
          CATCH THE ENERGY!
        </h1>

        <p style={{ color: "#bbb", fontSize: 13 }}>
          {message}
        </p>

        <div style={{
          display: "grid",
          gridTemplateColumns: "repeat(3,1fr)",
          gap: 9,
          margin: "20px 0",
        }}>
          {[
            ["SCORE", score],
            ["TIME", `${time}s`],
            ["BEST", best],
          ].map(([label, value]) => (
            <div key={String(label)} style={{
              background: "#111616",
              border: "1px solid #343b3b",
              borderRadius: 12,
              padding: 12,
            }}>
              <small style={{ color: "#aaa" }}>{label}</small>
              <div style={{
                fontSize: 25,
                fontWeight: 900,
                color: label === "BEST" ? "#f2c46d" : "#ff963e",
              }}>
                {value}
              </div>
            </div>
          ))}
        </div>

        <div style={{
          height: 310,
          maxHeight: "45vh",
          minHeight: 230,
          position: "relative",
          overflow: "hidden",
          borderRadius: 16,
          border: "1px solid #454545",
          background: "radial-gradient(circle,#29302d,#101414)",
          touchAction: "manipulation",
        }}>
          {playing ? (
            <button
              key={target.id}
              type="button"
              onClick={hitTarget}
              aria-label={target.danger ? "Avoid danger ball" : "Catch energy"}
              style={{
                position: "absolute",
                left: `${target.x}%`,
                top: `${target.y}%`,
                transform: "translate(-50%,-50%)",
                width: 66,
                height: 66,
                borderRadius: "50%",
                border: target.danger
                  ? "2px solid #ff5b5b"
                  : "2px solid #ffc06a",
                background: target.danger
                  ? "radial-gradient(circle,#ff7777,#8b1717)"
                  : "radial-gradient(circle,#ffe5a3,#f47721 65%,#8d360b)",
                boxShadow: "0 0 24px #ff963e99",
                fontSize: 30,
                cursor: "pointer",
              }}
            >
              {target.danger ? "⛔" : "⚡"}
            </button>
          ) : (
            <div style={{
              position: "absolute",
              inset: 0,
              display: "grid",
              placeItems: "center",
              textAlign: "center",
              padding: 20,
            }}>
              <div>
                <div style={{ fontSize: 60 }}>⚡</div>
                <b>30-SECOND CHALLENGE</b>
                <p style={{ color: "#aaa", fontSize: 12 }}>
                  Orange energy ko tap karo. Red danger se bacho.
                </p>
              </div>
            </div>
          )}
        </div>

        <button
          type="button"
          onClick={startGame}
          style={{
            width: "100%",
            minHeight: 52,
            marginTop: 18,
            border: 0,
            borderRadius: 12,
            background: "linear-gradient(135deg,#ff963e,#f47721)",
            color: "#17100a",
            fontWeight: 900,
            fontSize: 15,
            cursor: "pointer",
          }}
        >
          {playing ? "RESTART GAME ↻" : "START GAME ▶"}
        </button>

        <p style={{
          color: "#888",
          fontSize: 11,
          textAlign: "center",
          marginTop: 15,
        }}>
          Fun for everyone · No signup required
        </p>
      </div>
    </main>
  );
}
