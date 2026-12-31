
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";

type RecordItem = {
  id: string;
  member_id: string;
  item_name: string;
  quantity: number;
  unit: string;
  amount: number;
  paid_amount: number;
  consumed_at: string;
  members?: { full_name: string; phone: string };
};

export default function ConsumptionDues() {
  const sb = createClient();
  const [rows, setRows] = useState<RecordItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [filter, setFilter] = useState("due");
  const [saving, setSaving] = useState("");

  async function load() {
    setLoading(true);

    const { data: { user } } = await sb.auth.getUser();

    if (!user) {
      location.href = "/login";
      return;
    }

    const { data: profile } = await sb
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || !["owner", "staff"].includes(profile.role)) {
      setMessage("Access denied. Owner or staff login required.");
      setLoading(false);
      return;
    }

    const { data, error } = await sb
      .from("consumption")
      .select("*,members(full_name,phone)")
      .order("consumed_at", { ascending: false });

    if (error) {
      setMessage(error.message);
    } else {
      setRows((data || []) as RecordItem[]);
    }

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function dueOf(r: RecordItem) {
    return Math.max(
      0,
      Number(r.amount || 0) - Number(r.paid_amount || 0)
    );
  }

  async function collect(r: RecordItem) {
    const due = dueOf(r);

    if (due <= 0) return;

    const raw = prompt(
      `Member: ${r.members?.full_name || "Member"}\nProduct: ${r.item_name}\nTotal: ₹${r.amount}\nAlready paid: ₹${r.paid_amount || 0}\nRemaining due: ₹${due}\n\nEnter amount received:`
    );

    if (raw === null || raw.trim() === "") return;

    const amount = Number(raw);

    if (!Number.isFinite(amount) || amount <= 0 || amount > due) {
      setMessage(`Payment must be between ₹1 and ₹${due}.`);
      return;
    }

    const method = prompt("Payment method: Cash / UPI / Other", "Cash");

    if (!method) return;

    setSaving(r.id);
    setMessage("");

    const { error } = await sb.rpc("collect_consumption_payment", {
      p_consumption_id: r.id,
      p_amount: amount,
      p_payment_method: method,
      p_note: `Payment for ${r.item_name}`,
    });

    if (error) {
      setMessage(error.message);
    } else {
      setMessage(`₹${amount} received successfully.`);
      await load();
    }

    setSaving("");
  }

  async function logout() {
    await sb.auth.signOut();
    location.href = "/login";
  }

  const pending = rows.filter((r) => dueOf(r) > 0);
  const paid = rows.filter((r) => dueOf(r) === 0);

  const visible =
    filter === "due" ? pending :
    filter === "paid" ? paid : rows;

  const totalDue = pending.reduce((s, r) => s + dueOf(r), 0);
  const totalValue = rows.reduce((s, r) => s + Number(r.amount || 0), 0);
  const totalPaid = rows.reduce((s, r) => s + Number(r.paid_amount || 0), 0);

  if (loading) {
    return <main className="adminShell"><p>Loading...</p></main>;
  }

  return (
    <main className="adminShell">
      <header className="adminTop">
        <a href="/admin" className="brand">
          MK <b>GYM</b>
          <small>CONSUMPTION ACCOUNT</small>
        </a>
        <button className="outlineBtn" onClick={logout}>Logout</button>
      </header>

      <section className="adminContent">
        <a href="/admin" className="outlineBtn">
          ← Admin Dashboard
        </a>

        <p className="eyebrow" style={{ marginTop: 25 }}>
          MEMBER PRODUCT ACCOUNTS
        </p>

        <h1>Consumption & Product Due</h1>

        {message && (
          <p className="notice">
            {message}
            <button onClick={() => setMessage("")}>×</button>
          </p>
        )}

        <div className="stats">
          <div>
            <small>Total Product Value</small>
            <strong>₹{totalValue.toLocaleString("en-IN")}</strong>
          </div>
          <div>
            <small>Total Collected</small>
            <strong style={{ color: "#28a86b" }}>
              ₹{totalPaid.toLocaleString("en-IN")}
            </strong>
          </div>
          <div>
            <small>Total Outstanding Due</small>
            <strong style={{ color: "#e34c4c" }}>
              ₹{totalDue.toLocaleString("en-IN")}
            </strong>
          </div>
          <div>
            <small>Pending Entries</small>
            <strong>{pending.length}</strong>
          </div>
        </div>

        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", margin: "24px 0" }}>
          <button className={filter === "due" ? "goldBtn" : "outlineBtn"} onClick={() => setFilter("due")}>
            Pending Due
          </button>
          <button className={filter === "paid" ? "goldBtn" : "outlineBtn"} onClick={() => setFilter("paid")}>
            Fully Paid
          </button>
          <button className={filter === "all" ? "goldBtn" : "outlineBtn"} onClick={() => setFilter("all")}>
            All Records
          </button>
          <button className="outlineBtn" onClick={load}>Refresh</button>
        </div>

        <div className="tableWrap">
          <table>
            <thead>
              <tr>
                <th>Member</th>
                <th>Product / Item</th>
                <th>Date</th>
                <th>Total</th>
                <th>Paid</th>
                <th>Due</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {visible.length ? visible.map((r) => {
                const due = dueOf(r);

                return (
                  <tr key={r.id}>
                    <td>
                      <strong>{r.members?.full_name || "Member"}</strong>
                      <br />
                      <small>{r.members?.phone || ""}</small>
                    </td>
                    <td>
                      {r.item_name}
                      <br />
                      <small>{r.quantity} {r.unit}</small>
                    </td>
                    <td>{new Date(r.consumed_at).toLocaleDateString("en-IN")}</td>
                    <td>₹{r.amount}</td>
                    <td style={{ color: "#28a86b" }}>₹{r.paid_amount || 0}</td>
                    <td style={{ color: due > 0 ? "#e34c4c" : "#28a86b" }}>
                      <strong>₹{due}</strong>
                    </td>
                    <td>
                      {due > 0 ? (
                        <button
                          className="goldBtn"
                          disabled={saving === r.id}
                          onClick={() => collect(r)}
                        >
                          {saving === r.id ? "Saving..." : "Collect Payment"}
                        </button>
                      ) : (
                        <span style={{ color: "#28a86b" }}>Paid ✓</span>
                      )}
                    </td>
                  </tr>
                );
              }) : (
                <tr><td colSpan={7}>No records found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
