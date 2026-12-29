
import { NextResponse } from "next/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase-server";

export async function POST(request: Request) {
  try {
    const sb = await createClient();
    const { data: { user } } = await sb.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Please login first." }, { status: 401 });
    }

    const { data: profile } = await sb
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle();

    if (!profile || !["owner", "staff"].includes(profile.role)) {
      return NextResponse.json({ error: "Not authorised." }, { status: 403 });
    }

    const { memberId } = await request.json();

    if (!memberId) {
      return NextResponse.json({ error: "Member ID missing." }, { status: 400 });
    }

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const secret = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!url || !secret) {
      return NextResponse.json({ error: "Server configuration missing." }, { status: 500 });
    }

    const admin = createAdminClient(url, secret, {
      auth: { autoRefreshToken: false, persistSession: false }
    });

    const { data: member, error: memberError } = await admin
      .from("members")
      .select("id,full_name,auth_user_id")
      .eq("id", memberId)
      .maybeSingle();

    if (memberError || !member) {
      return NextResponse.json({ error: "Member not found." }, { status: 404 });
    }

    // Protect payment, attendance and consumption history.
    const checks = await Promise.all([
      admin.from("payments").select("id", { count: "exact", head: true }).eq("member_id", memberId),
      admin.from("attendance").select("id", { count: "exact", head: true }).eq("member_id", memberId),
      admin.from("consumption").select("id", { count: "exact", head: true }).eq("member_id", memberId)
    ]);

    const historyError = checks.find(result => result.error);
    if (historyError) {
      return NextResponse.json({
        error: "Could not verify member history. Nothing was deleted."
      }, { status: 500 });
    }

    const hasHistory = checks.some(result => (result.count ?? 0) > 0);

    if (hasHistory) {
      return NextResponse.json({
        error: "This member has payment, attendance or consumption history. Permanent deletion is blocked to protect records. Use Remove instead."
      }, { status: 409 });
    }

    // Delete member record first.
    const { error: deleteError } = await admin
      .from("members")
      .delete()
      .eq("id", memberId);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 400 });
    }

    // Delete the member's login account too.
    if (member.auth_user_id) {
      const { error: authDeleteError } =
        await admin.auth.admin.deleteUser(member.auth_user_id);

      if (authDeleteError) {
        return NextResponse.json({
          success: true,
          warning: "Member record deleted, but login account cleanup needs attention."
        });
      }
    }

    return NextResponse.json({
      success: true,
      message: `${member.full_name} permanently deleted.`
    });

  } catch {
    return NextResponse.json({ error: "Server error." }, { status: 500 });
  }
}
