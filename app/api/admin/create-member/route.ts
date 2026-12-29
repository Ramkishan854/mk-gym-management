
import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  let createdUserId: string | null = null;

  try {
    // Check logged-in admin
    const sb = await createClient();
    const {
      data: { user },
    } = await sb.auth.getUser();

    if (!user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const { data: profile, error: profileCheckError } = await sb
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profileCheckError ||
      !profile ||
      !["owner", "staff"].includes(profile.role)
    ) {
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
      password,
    } = body;

    if (!full_name || !phone || !password) {
      return NextResponse.json(
        { error: "Name, mobile number and password are required." },
        { status: 400 }
      );
    }

    if (String(password).length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters." },
        { status: 400 }
      );
    }

    // Normalize Indian mobile number
    const cleanPhone = String(phone).replace(/\D/g, "");
    const tenDigitPhone = cleanPhone.startsWith("91")
      ? cleanPhone.slice(2)
      : cleanPhone;

    if (!/^[6-9]\d{9}$/.test(tenDigitPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit Indian mobile number." },
        { status: 400 }
      );
    }

    const formattedPhone = `+91${tenDigitPhone}`;

    // Internal email generated from mobile number.
    // Members will never need to enter this email.
    const internalEmail = `mk${tenDigitPhone}@mkgym-login.com`;

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !secret) {
      return NextResponse.json(
        { error: "Supabase server configuration is missing." },
        { status: 500 }
      );
    }

    const admin = createAdminClient(url, secret, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    // Prevent duplicate member mobile numbers
    const { data: existingMember, error: existingError } = await admin
      .from("members")
      .select("id")
      .eq("phone", formattedPhone)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json(
        { error: existingError.message },
        { status: 400 }
      );
    }

    if (existingMember) {
      return NextResponse.json(
        { error: "This mobile number is already registered." },
        { status: 400 }
      );
    }

    // Create email-password Auth account.
    // No SMS or OTP is required.
    const { data: created, error: authError } =
      await admin.auth.admin.createUser({
        email: internalEmail,
        password: String(password),
        email_confirm: true,
        user_metadata: {
          full_name,
          phone: formattedPhone,
        },
      });

    if (authError || !created.user) {
      return NextResponse.json(
        { error: authError?.message || "Could not create login account." },
        { status: 400 }
      );
    }

    createdUserId = created.user.id;

    // Create member profile
    const { error: newProfileError } = await admin
      .from("profiles")
      .insert({
        id: createdUserId,
        role: "member",
      });

    if (newProfileError) {
      await admin.auth.admin.deleteUser(createdUserId);
      return NextResponse.json(
        { error: newProfileError.message },
        { status: 400 }
      );
    }

    const total = Number(plan_amount || 0);
    const paid = Number(paid_amount || 0);

    if (
      !Number.isFinite(total) ||
      !Number.isFinite(paid) ||
      total < 0 ||
      paid < 0
    ) {
      await admin.from("profiles").delete().eq("id", createdUserId);
      await admin.auth.admin.deleteUser(createdUserId);

      return NextResponse.json(
        { error: "Please enter valid fee amounts." },
        { status: 400 }
      );
    }

    // Create gym member record
    const { data: member, error: memberError } = await admin
      .from("members")
      .insert({
        auth_user_id: createdUserId,
        full_name: String(full_name).trim(),
        phone: formattedPhone,
        place: place || null,
        plan_name: plan_name || null,
        plan_amount: total,
        paid_amount: paid,
        due_amount: Math.max(0, total - paid),
        expiry_date: expiry_date || null,
      })
      .select()
      .single();

    if (memberError) {
      await admin.from("profiles").delete().eq("id", createdUserId);
      await admin.auth.admin.deleteUser(createdUserId);

      return NextResponse.json(
        { error: memberError.message },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Member account created successfully.",
      member,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Something went wrong on the server." },
      { status: 500 }
    );
  }
}
