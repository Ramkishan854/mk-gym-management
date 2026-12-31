"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase-browser";
import type { Member } from "@/lib/types";

const tabs = [
  "Overview",
  "Members",
  "Attendance",
  "Fees",
  "Inventory",
  "Consumption",
  "Services",
  "Settings",
];

export default function Admin() {
  const [tab, setTab] = useState("Overview");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState("");

  const [members, setMembers] = useState<Member[]>([]);
  const [inventory, setInventory] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [consumption, setConsumption] = useState<any[]>([]);

  const [savingMember, setSavingMember] = useState(false);
  const [deletingMember, setDeletingMember] = useState("");

  const [memberForm, setMemberForm] = useState({
    full_name: "",
    phone: "",
    place: "",
    plan_name: "1 Month",
    plan_amount: "450",
    paid_amount: "0",
    expiry_date: "",
    password: "",
  });

  const [itemForm, setItemForm] = useState({
    item_name: "",
    category: "Supplement",
    quantity: "0",
    unit: "pcs",
    buy_price: "0",
    sell_price: "0",
    low_stock_at: "2",
  });

  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Service",
  });

  const [selectedMember, setSelectedMember] = useState("");
  const [payAmount, setPayAmount] = useState("");
  const [consumeItem, setConsumeItem] = useState("");
  const [consumeQty, setConsumeQty] = useState("1");
  const [consumeAmount, setConsumeAmount] = useState("0");

  const sb = createClient();

  async function load() {
    setLoading(true);

    const {
      data: { user },
    } = await sb.auth.getUser();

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
      setMsg(
        "Access denied. This account is not authorised as gym owner or staff."
      );
      await sb.auth.signOut();
      setLoading(false);
      return;
    }

    setRole(profile.role);

    const [m, i, s, a, p, c] = await Promise.all([
      sb.from("members").select("*").order("created_at", { ascending: false }),
      sb.from("inventory").select("*").order("item_name"),
      sb.from("services").select("*").order("sort_order"),
      sb
        .from("attendance")
        .select("*,members(full_name,phone)")
        .order("check_in", { ascending: false })
        .limit(100),
      sb
        .from("payments")
        .select("*,members(full_name)")
        .order("paid_at", { ascending: false })
        .limit(100),
      sb
        .from("consumption")
        .select("*,members(full_name)")
        .order("consumed_at", { ascending: false })
        .limit(100),
    ]);

    setMembers(m.data ?? []);
    setInventory(i.data ?? []);
    setServices(s.data ?? []);
    setAttendance(a.data ?? []);
    setPayments(p.data ?? []);
    setConsumption(c.data ?? []);

    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function logout() {
    await sb.auth.signOut();
    location.href = "/";
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();

    if (memberForm.password.length < 8) {
      setMsg("Password must contain at least 8 characters.");
      return;
    }

    setSavingMember(true);
    setMsg("");

    try {
      const response = await fetch("/api/admin/create-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(memberForm),
      });

      const result = await response.json();

      if (!response.ok) {
        setMsg(result.error || "Unable to create member account.");
        setSavingMember(false);
        return;
      }

      setMsg("Member and login account created successfully.");

      setMemberForm({
        full_name: "",
        phone: "",
        place: "",
        plan_name: "1 Month",
        plan_amount: "450",
        paid_amount: "0",
        expiry_date: "",
        password: "",
      });

      await load();
    } catch {
      setMsg("Network error. Please try again.");
    }

    setSavingMember(false);
  }

  async function removeMember(id: string) {
    const member = members.find((m) => m.id === id);

    if (!member) return;

    if (
      !confirm(
        `Remove ${member.full_name} from active members?\n\nTheir record and history will remain saved.`
      )
    ) {
      return;
    }

    setMsg("");

    const { error } = await sb
      .from("members")
      .update({ status: "removed" })
      .eq("id", id);

    if (error) {
      setMsg(error.message);
      return;
    }

    setMsg(`${member.full_name} has been marked as removed.`);
    await load();
  }

  async function deleteMember(id: string) {
    const member = members.find((m) => m.id === id);

    if (!member) return;

    const confirmed = confirm(
      `PERMANENT DELETE\n\nAre you sure you want to permanently delete ${member.full_name}?\n\nTheir member record and login account will be deleted. This cannot be undone.\n\nMembers with payment, attendance or consumption history cannot be deleted.`
    );

    if (!confirmed) return;

    setDeletingMember(id);
    setMsg("");

    try {
      const response = await fetch("/api/admin/delete-member", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ member_id: id }),
      });

      const result = await response.json();

      if (!response.ok) {
        setMsg(result.error || "Unable to delete this member.");
        setDeletingMember("");
        return;
      }

      setMsg(result.message || "Member permanently deleted.");
      await load();
    } catch {
      setMsg("Network error. Please try again.");
    }

    setDeletingMember("");
  }

  async function attendanceAction(
    memberId: string,
    action: "in" | "out"
  ) {
    if (action === "in") {
      const { error } = await sb
        .from("attendance")
        .insert({ member_id: memberId });

      setMsg(error?.message || "Check-in recorded.");
    } else {
      const open = attendance.find(
        (x) => x.member_id === memberId && !x.check_out
      );

      if (!open) {
        setMsg("No open check-in found.");
        return;
      }

      const { error } = await sb
        .from("attendance")
        .update({ check_out: new Date().toISOString() })
        .eq("id", open.id);

      setMsg(error?.message || "Check-out recorded.");
    }

    await load();
  }

  async function addPayment(e: React.FormEvent) {
    e.preventDefault();

    const m = members.find((x) => x.id === selectedMember);

    if (!m) return;

    const amount = Number(payAmount);

    const { error } = await sb
      .from("payments")
      .insert({ member_id: m.id, amount });

    if (!error) {
      await sb
        .from("members")
        .update({
          paid_amount: Number(m.paid_amount) + amount,
          due_amount: Math.max(0, Number(m.due_amount) - amount),
        })
        .eq("id", m.id);
    }

    setMsg(error?.message || "Payment saved.");
    setPayAmount("");
    await load();
  }

  async function addItem(e: React.FormEvent) {
    e.preventDefault();

    const { error } = await sb.from("inventory").insert({
      ...itemForm,
      quantity: Number(itemForm.quantity),
      buy_price: Number(itemForm.buy_price),
      sell_price: Number(itemForm.sell_price),
      low_stock_at: Number(itemForm.low_stock_at),
    });

    setMsg(error?.message || "Stock item added.");
    await load();
  }

  async function stockMove(item: any, kind: "in" | "out") {
    const raw = prompt(
      kind === "in"
        ? "Quantity purchased / received:"
        : "Quantity sold / issued:"
    );

    if (!raw) return;

    const qty = Number(raw);

    if (!Number.isFinite(qty) || qty <= 0) {
      setMsg("Enter a valid quantity.");
      return;
    }

    if (kind === "out" && qty > Number(item.quantity)) {
      setMsg("Not enough stock.");
      return;
    }

    const { error } = await sb.rpc("move_inventory", {
      p_inventory_id: item.id,
      p_type: kind,
      p_quantity: qty,
      p_unit_cost: Number(item.buy_price),
      p_note: kind === "in" ? "Stock received" : "Stock issued",
    });

    setMsg(error?.message || "Stock movement saved.");
    await load();
  }

  async function addService(e: React.FormEvent) {
    e.preventDefault();

    const { error } = await sb.from("services").insert({
      ...serviceForm,
      price: serviceForm.price ? Number(serviceForm.price) : null,
      active: true,
    });

    setMsg(error?.message || "Service added.");
    setServiceForm({
      name: "",
      description: "",
      price: "",
      category: "Service",
    });

    await load();
  }

  async function recordConsumption(e: React.FormEvent) {
    e.preventDefault();

    const item = inventory.find((x) => x.id === consumeItem);

    if (!item || !selectedMember) return;

    const qty = Number(consumeQty);

    if (qty <= 0 || qty > Number(item.quantity)) {
      setMsg("Invalid quantity or insufficient stock.");
      return;
    }

    const { error: stockError } = await sb.rpc("move_inventory", {
      p_inventory_id: item.id,
      p_type: "out",
      p_quantity: qty,
      p_unit_cost: Number(item.buy_price),
      p_note: "Issued to member",
    });

    if (stockError) {
      setMsg(stockError.message);
      return;
    }

    const { error } = await sb.from("consumption").insert({
      member_id: selectedMember,
      inventory_id: item.id,
      item_name: item.item_name,
      quantity: qty,
      unit: item.unit,
      amount: Number(consumeAmount),
    });

    setMsg(error?.message || "Member consumption recorded.");
    await load();
  }

  const due = members.filter(
    (m) => Number(m.due_amount) > 0 && m.status === "active"
  );

  function reminderLink(m: Member) {
    const phone = m.phone.replace(/\D/g, "");

    const text = `Hello ${m.full_name}, MK GYM fee reminder: ₹${m.due_amount} is pending. Please contact us to clear your dues. Thank you.`;

    return `https://wa.me/91${phone}?text=${encodeURIComponent(text)}`;
  }

  if (loading) {
    return (
      <main className="adminShell">
        <p>Loading secure dashboard…</p>
      </main>
    );
  }

  return (
    <main className="adminShell">
      <header className="adminTop">
        <a className="brand" href="/">
          MK <b>GYM</b>
          <small>ADMIN DASHBOARD</small>
        </a>

        <div>
          <a className="outlineBtn" href="/">
            View Website
          </a>{" "}
          <button className="goldBtn smallBtn" onClick={logout}>
            Logout
          </button>
        </div>
      </header>

      <div className="adminTabs">
        {tabs.map((t) => (
          <button
            className={tab === t ? "active" : ""}
            onClick={() => setTab(t)}
            key={t}
          >
            {t}
          </button>
        ))}
      </div>

      <section className="adminContent">
        <p className="eyebrow">{role.toUpperCase()} CONTROL PANEL</p>

        <h1>
          {tab === "Overview"
            ? "Gym Overview"
            : tab === "Members"
              ? "Gym Member Management"
              : tab === "Attendance"
                ? "Attendance Register"
                : tab === "Fees"
                  ? "Fees & Due Payments"
                  : tab === "Inventory"
                    ? "Stock / Inventory Management"
                    : tab === "Consumption"
                      ? "Member Food & Supplement Records"
                      : tab === "Services"
                        ? "Website Services Management"
                        : "Gym Settings"}
        </h1>

        {msg && (
          <p className="notice">
            {msg}
            <button onClick={() => setMsg("")}>×</button>
          </p>
        )}

        {tab === "Overview" && (
          <>
            <div className="stats">
              <div>
                <small>Total active members</small>
                <strong>
                  {members.filter((m) => m.status === "active").length}
                </strong>
              </div>

              <div>
                <small>Total fee due</small>
                <strong>
                  ₹{due.reduce((s, m) => s + Number(m.due_amount), 0)}
                </strong>
              </div>

              <div>
                <small>Inventory items</small>
                <strong>{inventory.length}</strong>
              </div>

              <div>
                <small>Low stock items</small>
                <strong>
                  {
                    inventory.filter(
                      (i) => Number(i.quantity) <= Number(i.low_stock_at)
                    ).length
                  }
                </strong>
              </div>
            </div>

            <h2>Fee reminders pending</h2>

            {due.length ? (
              due.map((m) => (
                <p className="listRow" key={m.id}>
                  {m.full_name} · Due ₹{m.due_amount}{" "}
                  <a target="_blank" href={reminderLink(m)}>
                    Send WhatsApp reminder ↗
                  </a>
                </p>
              ))
            ) : (
              <p>No outstanding fee dues.</p>
            )}
          </>
        )}

        {tab === "Members" && (
          <>
            <form className="inlineForm" onSubmit={addMember}>
              <h2>Add gym member</h2>

              <input
                required
                placeholder="Full name"
                value={memberForm.full_name}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    full_name: e.target.value,
                  })
                }
              />

              <input
                required
                type="tel"
                placeholder="Mobile"
                value={memberForm.phone}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    phone: e.target.value,
                  })
                }
              />

              <input
                placeholder="Place"
                value={memberForm.place}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    place: e.target.value,
                  })
                }
              />

              <select
                value={memberForm.plan_name}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    plan_name: e.target.value,
                  })
                }
              >
                <option>1 Month</option>
                <option>3 Months</option>
                <option>6 Months</option>
                <option>1 Year</option>
                <option>3 Months Transformation</option>
                <option>6 Months Transformation</option>
              </select>

              <input
                type="number"
                min="0"
                placeholder="Plan amount"
                value={memberForm.plan_amount}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    plan_amount: e.target.value,
                  })
                }
              />

              <input
                type="number"
                min="0"
                placeholder="Paid now"
                value={memberForm.paid_amount}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    paid_amount: e.target.value,
                  })
                }
              />

              <input
                type="date"
                value={memberForm.expiry_date}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    expiry_date: e.target.value,
                  })
                }
              />

              <input
                type="password"
                required
                minLength={8}
                placeholder="Member login password (min 8 characters)"
                value={memberForm.password}
                onChange={(e) =>
                  setMemberForm({
                    ...memberForm,
                    password: e.target.value,
                  })
                }
              />

              <button className="goldBtn" disabled={savingMember}>
                {savingMember ? "CREATING ACCOUNT..." : "ADD MEMBER"}
              </button>
            </form>

            <DataTable
              headers={[
                "Name",
                "Mobile",
                "Plan",
                "Paid",
                "Due",
                "Status",
                "Actions",
              ]}
              rows={members.map((m) => [
                m.full_name,
                m.phone,
                m.plan_name || "-",
                `₹${m.paid_amount}`,
                `₹${m.due_amount}`,
                m.status,
                <div
                  key={m.id}
                  style={{
                    display: "flex",
                    gap: "8px",
                    flexWrap: "wrap",
                    alignItems: "center",
                  }}
                >
                  {m.status !== "removed" && (
                    <button
                      type="button"
                      onClick={() => removeMember(m.id)}
                    >
                      Remove
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={deletingMember === m.id}
                    onClick={() => deleteMember(m.id)}
                    style={{
                      border: "1px solid #b42318",
                      color: "#b42318",
                      background: "transparent",
                      padding: "7px 10px",
                      borderRadius: "6px",
                      cursor:
                        deletingMember === m.id ? "not-allowed" : "pointer",
                      opacity: deletingMember === m.id ? 0.6 : 1,
                    }}
                  >
                    {deletingMember === m.id
                      ? "Deleting..."
                      : "Delete Permanently"}
                  </button>
                </div>,
              ])}
            />

            <p className="muted">
              Remove keeps the member record. Permanent deletion is allowed
              only when the member has no payment, attendance or consumption
              history.
            </p>
          </>
        )}

        {tab === "Attendance" && (
          <>
            <div className="inlineForm">
              <select
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
              >
                <option value="">Select member</option>
                {members
                  .filter((m) => m.status === "active")
                  .map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.full_name} — {m.phone}
                    </option>
                  ))}
              </select>

              <button
                className="goldBtn"
                disabled={!selectedMember}
                onClick={() => attendanceAction(selectedMember, "in")}
              >
                CHECK IN
              </button>

              <button
                className="outlineBtn"
                disabled={!selectedMember}
                onClick={() => attendanceAction(selectedMember, "out")}
              >
                CHECK OUT
              </button>
            </div>

            <DataTable
              headers={["Member", "Check in", "Check out"]}
              rows={attendance.map((a) => [
                a.members?.full_name || "-",
                new Date(a.check_in).toLocaleString(),
                a.check_out
                  ? new Date(a.check_out).toLocaleString()
                  : "Still in gym",
              ])}
            />
          </>
        )}

        {tab === "Fees" && (
          <>
            <form className="inlineForm" onSubmit={addPayment}>
              <select
                required
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
              >
                <option value="">Select member</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name} (Due ₹{m.due_amount})
                  </option>
                ))}
              </select>

              <input
                required
                type="number"
                min="1"
                placeholder="Payment amount"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
              />

              <button className="goldBtn">RECORD PAYMENT</button>
            </form>

            <h2>Outstanding dues</h2>

            {due.map((m) => (
              <p className="listRow" key={m.id}>
                {m.full_name} · ₹{m.due_amount} due{" "}
                <a target="_blank" href={reminderLink(m)}>
                  WhatsApp reminder ↗
                </a>
              </p>
            ))}

            <DataTable
              headers={["Member", "Amount", "Paid at"]}
              rows={payments.map((p) => [
                p.members?.full_name || "-",
                `₹${p.amount}`,
                new Date(p.paid_at).toLocaleString(),
              ])}
            />
          </>
        )}

        {tab === "Inventory" && (
          <>
            <form className="inlineForm" onSubmit={addItem}>
              <h2>Add stock item</h2>

              <input
                required
                placeholder="Item name"
                value={itemForm.item_name}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    item_name: e.target.value,
                  })
                }
              />

              <select
                value={itemForm.category}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    category: e.target.value,
                  })
                }
              >
                <option>Supplement</option>
                <option>Food</option>
                <option>Equipment</option>
                <option>Other</option>
              </select>

              <input
                type="number"
                step="0.001"
                placeholder="Opening qty"
                value={itemForm.quantity}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    quantity: e.target.value,
                  })
                }
              />

              <input
                placeholder="Unit"
                value={itemForm.unit}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    unit: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Buy price"
                value={itemForm.buy_price}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    buy_price: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Sell price"
                value={itemForm.sell_price}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    sell_price: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Low stock alert at"
                value={itemForm.low_stock_at}
                onChange={(e) =>
                  setItemForm({
                    ...itemForm,
                    low_stock_at: e.target.value,
                  })
                }
              />

              <button className="goldBtn">ADD ITEM</button>
            </form>

            <DataTable
              headers={[
                "Item",
                "Category",
                "Available",
                "Unit",
                "Buy",
                "Sell",
                "Stock movement",
              ]}
              rows={inventory.map((i) => [
                i.item_name,
                i.category,
                i.quantity,
                i.unit,
                `₹${i.buy_price}`,
                `₹${i.sell_price}`,
                <>
                  <button onClick={() => stockMove(i, "in")}>
                    Stock In +
                  </button>{" "}
                  <button onClick={() => stockMove(i, "out")}>
                    Stock Out −
                  </button>
                </>,
              ])}
            />
          </>
        )}

        {tab === "Consumption" && (
          <>
            <form className="inlineForm" onSubmit={recordConsumption}>
              <h2>Issue item to member</h2>

              <select
                required
                value={selectedMember}
                onChange={(e) => setSelectedMember(e.target.value)}
              >
                <option value="">Select member</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.full_name}
                  </option>
                ))}
              </select>

              <select
                required
                value={consumeItem}
                onChange={(e) => setConsumeItem(e.target.value)}
              >
                <option value="">Select item</option>
                {inventory.map((i) => (
                  <option key={i.id} value={i.id}>
                    {i.item_name} ({i.quantity} {i.unit})
                  </option>
                ))}
              </select>

              <input
                type="number"
                min="0.001"
                step="0.001"
                value={consumeQty}
                onChange={(e) => setConsumeQty(e.target.value)}
                placeholder="Quantity"
              />

              <input
                type="number"
                min="0"
                value={consumeAmount}
                onChange={(e) => setConsumeAmount(e.target.value)}
                placeholder="Amount charged"
              />

              <button className="goldBtn">SAVE MEMBER ISSUE</button>
            </form>

            <div style={{ margin: "18px 0 24px" }}>
              <a className="goldBtn" href="/admin/consumption-dues">
                VIEW ALL PRODUCT DUES →
              </a>
            </div>

            <DataTable
              headers={["Member", "Item", "Quantity", "Amount", "Date"]}
              rows={consumption.map((c) => [
                c.members?.full_name || "-",
                c.item_name,
                `${c.quantity} ${c.unit}`,
                `₹${c.amount}`,
                new Date(c.consumed_at).toLocaleString(),
              ])}
            />
          </>
        )}

        {tab === "Services" && (
          <>
            <form className="inlineForm" onSubmit={addService}>
              <h2>Add website service / product</h2>

              <input
                required
                placeholder="Name"
                value={serviceForm.name}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    name: e.target.value,
                  })
                }
              />

              <input
                placeholder="Description"
                value={serviceForm.description}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    description: e.target.value,
                  })
                }
              />

              <input
                type="number"
                placeholder="Price (optional)"
                value={serviceForm.price}
                onChange={(e) =>
                  setServiceForm({
                    ...serviceForm,
                    price: e.target.value,
                  })
                }
              />

              <button className="goldBtn">ADD SERVICE</button>
            </form>

            <DataTable
              headers={["Name", "Description", "Price", "Active"]}
              rows={services.map((s) => [
                s.name,
                s.description,
                s.price === null ? "-" : `₹${s.price}`,
                String(s.active),
              ])}
            />

            <p className="muted">
              Existing services can be enabled/disabled and edited in the next
              enhancement; adding and public display are active.
            </p>
          </>
        )}

        {tab === "Settings" && (
          <>
            <h2>Gym contact</h2>
            <p>
              WhatsApp number is configured using NEXT_PUBLIC_GYM_WHATSAPP in
              Vercel environment variables.
            </p>

            <h2>Member login</h2>
            <p>
              Owner or staff creates a member login account using the member
              mobile number and password. Members can sign in without SMS OTP.
            </p>

            <h2>Security</h2>
            <p>
              Never share admin credentials or member passwords. Member
              accounts have restricted access to their own records.
            </p>

            <h2>Backup</h2>
            <button
              className="outlineBtn"
              onClick={() => {
                const data = {
                  members,
                  inventory,
                  services,
                  attendance,
                  payments,
                  consumption,
                  exported_at: new Date().toISOString(),
                };

                const blob = new Blob([JSON.stringify(data, null, 2)], {
                  type: "application/json",
                });

                const a = document.createElement("a");
                a.href = URL.createObjectURL(blob);
                a.download = "mk-gym-backup.json";
                a.click();
                URL.revokeObjectURL(a.href);
              }}
            >
              DOWNLOAD DATA BACKUP JSON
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
            {headers.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>

        <tbody>
          {rows.length ? (
            rows.map((r, i) => (
              <tr key={i}>
                {r.map((v, j) => (
                  <td key={j}>{v}</td>
                ))}
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={headers.length}>No records yet.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
