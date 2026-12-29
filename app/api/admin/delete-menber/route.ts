
import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    // Verify logged-in gym owner or staff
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
    const memberId = String(body.memberId || "").trim();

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

    // Find the member and linked login account
    const { data: member, error: memberError } = await admin
      .from("members")
      .select("id, full_name, auth_user_id")
      .eq("id", memberId)
      .maybeSingle();

    if (memberError) {
      return NextResponse.json(
        { error: memberError.message },
        { status: 400 }
      );
    }

    if (!member) {
      return NextResponse.json(
        { error: "Member not found. Refresh the page and try again." },
        { status: 404 }
      );
    }

    // Never permanently delete members with financial or activity history
    const historyChecks = await Promise.all([
      admin
        .from("payments")
        .select("id", { count: "exact", head: true })
        .eq("member_id", memberId),

      admin
        .from("attendance")
        .select("id", { count: "exact", head: true })
        .eq("member_id", memberId),

      admin
        .from("consumption")
        .select("id", { count: "exact", head: true })
        .eq("member_id", memberId),
    ]);

    const historyError = historyChecks.find((result) => result.error);

    if (historyError?.error) {
      return NextResponse.json(
        {
          error:
            "Could not verify member history. Nothing was deleted. " +
            historyError.error.message,
        },
        { status: 500 }
      );
    }

    const hasHistory = historyChecks.some(
      (result) => (result.count || 0) > 0
    );

    if (hasHistory) {
      return NextResponse.json(
        {
          error:
            "Permanent deletion blocked. This member has payment, attendance, or consumption history. Use Remove instead to preserve gym records.",
        },
        { status: 409 }
      );
    }

    // Delete linked login account first.
    // profiles will be removed by its auth.users ON DELETE CASCADE rule.
    if (member.auth_user_id) {
      const { error: authDeleteError } =
        await admin.auth.admin.deleteUser(member.auth_user_id);

      if (authDeleteError) {
        return NextResponse.json(
          {
            error:
              "Could not delete the member login account. Member record was not deleted. " +
              authDeleteError.message,
          },
          { status: 500 }
        );
      }
    }

    // auth_user_id becomes null through ON DELETE SET NULL.
    const { error: deleteError } = await admin
      .from("members")
      .delete()
      .eq("id", memberId);

    if (deleteError) {
      return NextResponse.json(
        {
          error:
            "Login account was deleted, but the member record could not be deleted. Please contact your database administrator. " +
            deleteError.message,
        },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `${member.full_name} was permanently deleted.`,
    });
  } catch {
    return NextResponse.json(
      { error: "Something went wrong on the server." },
      { status: 500 }
    );
  }
}
