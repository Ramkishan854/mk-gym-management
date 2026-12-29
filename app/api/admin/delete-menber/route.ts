import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    // Verify logged-in owner or staff
    const sb = await createClient();

    const {
      data: { user },
      error: authCheckError,
    } = await sb.auth.getUser();

    if (authCheckError || !user) {
      return NextResponse.json(
        { error: "Please login first." },
        { status: 401 }
      );
    }

    const { data: profile, error: profileError } = await sb
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (
      profileError ||
      !profile ||
      !["owner", "staff"].includes(profile.role)
    ) {
      return NextResponse.json(
        { error: "Not authorised." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const memberId = String(body.member_id || "").trim();

    if (!memberId) {
      return NextResponse.json(
        { error: "Member ID is required." },
        { status: 400 }
      );
    }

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

    // Find the member and its login account
    const { data: member, error: memberError } = await admin
      .from("members")
      .select("id, auth_user_id, full_name")
      .eq("id", memberId)
      .maybeSingle();

    if (memberError) {
      return NextResponse.json(
        { error: memberError.message },
        { status: 500 }
      );
    }

    if (!member) {
      return NextResponse.json(
        { error: "Member not found. It may already be deleted." },
        { status: 404 }
      );
    }

    // Do not permanently delete members with payment history
    const { data: paymentRows, error: paymentError } = await admin
      .from("payments")
      .select("id")
      .eq("member_id", memberId)
      .limit(1);

    if (paymentError) {
      return NextResponse.json(
        { error: `Could not check payment history: ${paymentError.message}` },
        { status: 500 }
      );
    }

    // Do not permanently delete members with attendance history
    const { data: attendanceRows, error: attendanceError } = await admin
      .from("attendance")
      .select("id")
      .eq("member_id", memberId)
      .limit(1);

    if (attendanceError) {
      return NextResponse.json(
        { error: `Could not check attendance history: ${attendanceError.message}` },
        { status: 500 }
      );
    }

    // Do not permanently delete members with consumption history
    const { data: consumptionRows, error: consumptionError } = await admin
      .from("consumption")
      .select("id")
      .eq("member_id", memberId)
      .limit(1);

    if (consumptionError) {
      return NextResponse.json(
        { error: `Could not check consumption history: ${consumptionError.message}` },
        { status: 500 }
      );
    }

    const hasHistory =
      (paymentRows?.length || 0) > 0 ||
      (attendanceRows?.length || 0) > 0 ||
      (consumptionRows?.length || 0) > 0;

    if (hasHistory) {
      return NextResponse.json(
        {
          error:
            "This member has payment, attendance or consumption history. Permanent deletion is blocked. Use Remove instead to keep the records safe.",
        },
        { status: 409 }
      );
    }

    // Delete the Auth login account first.
    // The profiles row will be removed by its auth.users foreign key.
    // members.auth_user_id is configured with ON DELETE SET NULL.
    if (member.auth_user_id) {
      const { error: deleteUserError } =
        await admin.auth.admin.deleteUser(member.auth_user_id);

      if (deleteUserError) {
        return NextResponse.json(
          { error: `Could not delete member login: ${deleteUserError.message}` },
          { status: 400 }
        );
      }
    }

    // Delete the member record after the login account is removed
    const { error: deleteMemberError } = await admin
      .from("members")
      .delete()
      .eq("id", memberId);

    if (deleteMemberError) {
      return NextResponse.json(
        {
          error:
            "Member login was deleted, but the member record could not be deleted. Please retry. " +
            deleteMemberError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${member.full_name} has been permanently deleted.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong on the server." },
      { status: 500 }
    );
  }
}
