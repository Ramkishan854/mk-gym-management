
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import jsPDF from "jspdf";

export default function Member() {
  const [profile, setProfile] = useState<any>(null);
  const [food, setFood] = useState<any[]>([]);
  const [fees, setFees] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [message, setMessage] = useState("Loading your records...");

  useEffect(() => {
    (async () => {
      const sb = createClient();
      const { data: { user } } = await sb.auth.getUser();

      if (!user) {
        location.href = "/login";
        return;
      }

      const { data: m, error } = await sb
        .from("members")
        .select("*")
        .eq("auth_user_id", user.id)
        .maybeSingle();

      if (error || !m) {
        setMessage("Member account not found. Contact gym owner.");
        return;
      }

      setProfile(m);
      setMessage("");

      const [f, p, a] = await Promise.all([
        sb.from("consumption")
          .select("*")
          .eq("member_id", m.id)
          .order("consumed_at", { ascending: false }),

        sb.from("payments")
          .select("*")
          .eq("member_id", m.id)
          .order("paid_at", { ascending: false }),

        sb.from("attendance")
          .select("*")
          .eq("member_id", m.id)
          .order("check_in", { ascending: false }),
      ]);

      if (f.error) setMessage("Could not load product consumption: " + f.error.message);
      setFood(f.data || []);
      setFees(p.data || []);
      setAttendance(a.data || []);
    })();
  }, []);

  const totalProduct = food.reduce(
    (s, x) => s + Number(x.amount || 0), 0
  );

  const productPaid = food.reduce(
    (s, x) => s + Number(x.paid_amount || 0), 0
  );

  const productDue = Math.max(0, totalProduct - productPaid);

  function downloadPdf() {
    if (!profile) return;

    const pdf = new jsPDF();
    let y = 18;

    pdf.setFontSize(18);
    pdf.text("MK GYM - MEMBER RECORD", 14, y);

    y += 10;
    pdf.setFontSize(11);
    pdf.text(`Name: ${profile.full_name}`, 14, y);

    y += 7;
    pdf.text(`Membership: ${profile.plan_name || "-"}`, 14, y);

    y += 7;
    pdf.text(`Gym Fee Paid: Rs ${profile.paid_amount} | Due: Rs ${profile.due_amount}`, 14, y);

    y += 10;
    pdf.setFontSize(14);
    pdf.text("Product / Consumption Account", 14, y);

    y += 8;
    pdf.setFontSize(10);

    pdf.text(`Total: Rs ${totalProduct} | Paid: Rs ${productPaid} | Due: Rs ${productDue}`, 14, y);

    y += 10;

    food.forEach((x) => {
      if (y > 275) {
        pdf.addPage();
        y = 18;
      }

      const due = Math.max(
        0,
        Number(x.amount || 0) - Number(x.paid_amount || 0)
      );

      pdf.text(
        `${new Date(x.consumed_at).toLocaleDateString()} | ${x.item_name} | ${x.quantity} ${x.unit} | Total Rs ${x.amount} | Paid Rs ${x.paid_amount || 0} | Due Rs ${due}`,
        14,
        y
      );

      y += 7;
    });

    y += 8;
    pdf.setFontSize(14);
    pdf.text("Gym Fee Payment History", 14, y);

    y += 8;
    pdf.setFontSize(10);

    fees.forEach((x) => {
      if (y > 275) {
        pdf.addPage();
        y = 18;
      }

      pdf.text(
        `${new Date(x.paid_at).toLocaleDateString()} | Rs ${x.amount}`,
        14,
        y
      );

      y += 7;
    });

    pdf.save("MK-GYM-My-Records.pdf");
  }

  async function logout() {
    const sb = createClient();
    await sb.auth.signOut();
    location.href = "/";
  }

  return (
    <main className="adminShell">
      <header className="adminTop">
        <a className="brand" href="/">
          MK <b>GYM</b>
          <small>MEMBER PORTAL</small>
        </a>
        <button className="outlineBtn" onClick={logout}>Logout</button>
      </header>

      <section className="adminContent">
        <p className="eyebrow">PRIVATE · VIEW ONLY</p>
        <h1>My Gym Records</h1>

        {message && <p className="notice">{message}</p>}

        {profile && (
          <>
            <div className="stats">
              <div>
                <small>Member</small>
                <strong>{profile.full_name}</strong>
              </div>
              <div>
                <small>Gym Fees Paid</small>
                <strong>₹{profile.paid_amount}</strong>
              </div>
              <div>
                <small>Gym Fees Due</small>
                <strong>₹{profile.due_amount}</strong>
              </div>
              <div>
                <small>Membership Plan</small>
                <strong>{profile.plan_name || "-"}</strong>
              </div>
            </div>

            <h2>My Products & Consumption Account</h2>

            <div className="stats">
              <div>
                <small>Total Product Value</small>
                <strong>₹{totalProduct}</strong>
              </div>
              <div>
                <small>Product Payments</small>
                <strong style={{ color: "#28a86b" }}>₹{productPaid}</strong>
              </div>
              <div>
                <small>Remaining Product Due</small>
                <strong style={{ color: "#e34c4c" }}>₹{productDue}</strong>
              </div>
            </div>

            {productDue > 0 && (
              <p className="notice">
                Your product / consumption balance of ₹{productDue} is pending.
                Please contact the gym owner to make payment.
              </p>
            )}

            <h2>Product & Consumption History</h2>

            <DataTable
              headers={["Date", "Product / Item", "Quantity", "Total", "Paid", "Due", "Status"]}
              rows={food.map((x) => {
                const due = Math.max(
                  0,
                  Number(x.amount || 0) - Number(x.paid_amount || 0)
                );

                return [
                  new Date(x.consumed_at).toLocaleDateString("en-IN"),
                  x.item_name,
                  `${x.quantity} ${x.unit}`,
                  `₹${x.amount}`,
                  `₹${x.paid_amount || 0}`,
                  `₹${due}`,
                  due > 0 ? "Pending" : "Paid",
                ];
              })}
            />

            <h2>Gym Fee Payment History</h2>

            <DataTable
              headers={["Date", "Amount"]}
              rows={fees.map((x) => [
                new Date(x.paid_at).toLocaleDateString("en-IN"),
                `₹${x.amount}`,
              ])}
            />

            <h2>Attendance History</h2>

            <DataTable
              headers={["Check In", "Check Out"]}
              rows={attendance.map((x) => [
                new Date(x.check_in).toLocaleString(),
                x.check_out
                  ? new Date(x.check_out).toLocaleString()
                  : "Not checked out",
              ])}
            />

            <button className="goldBtn" onClick={downloadPdf}>
              DOWNLOAD MY RECORDS PDF
            </button>
          </>
        )}
      </section>
    </main>
  );
}

function DataTable({
  headers,
  rows,
}: {
  headers: string[];
  rows: any[][];
}) {
  return (
    <div className="tableWrap">
      <table>
        <thead>
          <tr>
            {headers.map((h) => <th key={h}>{h}</th>)}
          </tr>
        </thead>
        <tbody>
          {rows.length ? rows.map((r, i) => (
            <tr key={i}>
              {r.map((v, j) => <td key={j}>{v}</td>)}
            </tr>
          )) : (
            <tr>
              <td colSpan={headers.length}>No records yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
