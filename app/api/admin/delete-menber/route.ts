import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    // Verify logged-in owner/staff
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
        { error: "Not authorised to delete members." },
        { status: 403 }
      );
    }

    const body = await request.json();
    const memberId = String(body.member_id || "");

    if (
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
        memberId
      )
    ) {
      return NextResponse.json(
        { error: "Invalid member ID." },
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

    // Find member
    const { data: member, error: memberError } = await admin
      .from("members")
      .select("id, full_name, auth_user_id")
      .eq("id", memberId)
      .maybeSingle();

    if (memberError || !member) {
      return NextResponse.json(
        { error: memberError?.message || "Member not found." },
        { status: 404 }
      );
    }

    // Do not permanently delete members with financial/activity history.
    const historyTables = [
      "payments",
      "attendance",
      "consumption",
      "consumption_payments",
    ];

    for (const table of historyTables) {
      const { count, error } = await admin
        .from(table)
        .select("id", { count: "exact", head: true })
        .eq("member_id", memberId);

      if (error) {
        return NextResponse.json(
          { error: `Could not check ${table} history: ${error.message}` },
          { status: 500 }
        );
      }

      if ((count || 0) > 0) {
        return NextResponse.json(
          {
            error:
              "This member has payment, attendance or product history. Remove is available, but permanent deletion is blocked to protect records.",
          },
          { status: 409 }
        );
      }
    }

    // Delete member record
    const { error: deleteMemberError } = await admin
      .from("members")
      .delete()
      .eq("id", memberId);

    if (deleteMemberError) {
      return NextResponse.json(
        { error: deleteMemberError.message },
        { status: 500 }
      );
    }

    // Delete profile and login account, if linked
    if (member.auth_user_id) {
      const { error: profileDeleteError } = await admin
        .from("profiles")
        .delete()
        .eq("id", member.auth_user_id);

      if (profileDeleteError) {
        return NextResponse.json(
          {
            error:
              "Member record deleted, but profile cleanup failed: " +
              profileDeleteError.message,
          },
          { status: 500 }
        );
      }

      const { error: authDeleteError } =
        await admin.auth.admin.deleteUser(member.auth_user_id);

      if (authDeleteError) {
        return NextResponse.json(
          {
            error:
              "Member record deleted, but login account cleanup failed: " +
              authDeleteError.message,
          },
          { status: 500 }
        );
      }
    }

    return NextResponse.json({
      success: true,
      message: `${member.full_name} has been permanently deleted.`,
    });
  } catch (error) {
    console.error("Delete member API error:", error);

    return NextResponse.json(
      { error: "Server error while deleting member." },
      { status: 500 }
    );
  }
}
