
import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    // Verify the currently logged-in admin
    const sb = await createClient();
    const { data: { user } } = await sb.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const { data: profile } = await sb
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || !["owner", "staff"].includes(profile.role)) {
      return NextResponse.json(
        { error: "Not authorised." },
        { status: 403 }
      );
    }

    const body = await request.json();

    const {
      full_name,
      phone,
      place,
      plan_name,
      plan_amount,
      paid_amount,
      expiry_date,
      password
    } = body;

    if (!full_name || !phone || !password) {
      return NextResponse.json(
        { error: "Name, phone and password are required." },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    const cleanPhone = String(phone).replace(/\D/g, "");
    const formattedPhone = cleanPhone.startsWith("91")
      ? `+${cleanPhone}`
      : `+91${cleanPhone}`;

    if (!/^\+91[6-9]\d{9}$/.test(formattedPhone)) {
      return NextResponse.json(
        { error: "Enter a valid Indian mobile number." },
        { status: 400 }
      );
    }

    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

    if (!secret || !url) {
      return NextResponse.json(
        { error: "Server configuration is missing." },
        { status: 500 }
      );
    }

    const admin = createAdminClient(url, secret, {
      auth: {
        autoRefreshToken: false,
        persistSession: false
      }
    });

    // Create confirmed phone/password account without SMS
    const { data: created, error: authError } =
      await admin.auth.admin.createUser({
        phone: formattedPhone,
        password,
        phone_confirm: true,
        user_metadata: { full_name }
      });

    if (authError || !created.user) {
      return NextResponse.json(
        { error: authError?.message || "Account creation failed." },
        { status: 400 }
      );
    }

    const userId = created.user.id;

    // Assign member role
    const { error: profileError } = await admin
      .from("profiles")
      .insert({ id: userId, role: "member" });

    if (profileError) {
      await admin.auth.admin.deleteUser(userId);
      return NextResponse.json(
        { error: profileError.message },
        { status: 400 }
      );
    }

    const total = Number(plan_amount || 0);
    const paid = Number(paid_amount || 0);

    // Create member and link its login account
    const { data: member, error: memberError } = await admin
      .from("members")
      .insert({
        auth_user_id: userId,
        full_name,
        phone: formattedPhone,
        place: place || null,
        plan_name: plan_name || null,
        plan_amount: total,
        paid_amount: paid,
        due_amount: Math.max(0, total - paid),
        expiry_date: expiry_date || null
      })
      .select()
      .single();

    if (memberError) {
      await admin.from("profiles").delete().eq("id", userId);
      await admin.auth.admin.deleteUser(userId);

      return NextResponse.json(
        { error: memberError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Member login account created successfully.",
      member
    });

  } catch {
    return NextResponse.json(
      { error: "Something went wrong on the server." },
      { status: 500 }
    );
  }
}
