# MK GYM — Complete Website & Management Starter

A mobile-first Next.js website and Supabase-backed management portal for MK GYM.

## Included in this folder
- Public MK GYM website with mobile bottom navigation: Home / Supplements / Membership / Member Login.
- Join Now form: name, mobile, place, plan, then opens WhatsApp with prefilled details.
- Owner/staff email + password login and role check.
- Member phone OTP login foundation.
- Admin modules: overview, member records, check-in/check-out, fees and due reminders, inventory, stock movements, member consumption, website services, JSON backup.
- Member read-only portal: own membership balance, fee history, attendance, supplement/food history and downloadable PDF.
- Supabase SQL schema with row-level security (RLS) policies.

## Required setup before live use
This is a complete project folder but it is **not a one-click hosted database**. Supabase and Vercel must be connected once. No developer can safely ship live authentication without your project credentials and owner account.

### 1. Supabase
1. Create a new Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Authentication > Providers, enable Email and Phone. Configure an SMS provider for phone OTP (SMS delivery may have provider charges).
4. Create the owner login in Authentication > Users.
5. Copy the new user's UUID and run:
   `insert into public.profiles(id,role) values ('PASTE_OWNER_UUID','owner');`
6. Do not share the owner password. Never expose `service_role` key in frontend.

### 2. Local test (optional)
1. Install Node.js LTS.
2. Open this project folder in VS Code.
3. Copy `.env.example` to `.env.local`.
4. Fill Supabase Project URL and publishable/anon key. Set WhatsApp number `917300146231`.
5. Terminal:
   `npm install`
   `npm run dev`
6. Open `http://localhost:3000`.

### 3. GitHub + Vercel
1. Create an empty GitHub repository named `mk-gym-management`.
2. Upload the contents of this extracted folder (not the ZIP file).
3. Import repository in Vercel.
4. Add `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and `NEXT_PUBLIC_GYM_WHATSAPP` in Vercel Environment Variables.
5. Deploy. Redeploy after changing environment variables.

## Important operational notes
- First owner account needs its `profiles.role='owner'` row or the dashboard will deny access.
- Staff accounts must be created in Supabase Auth and assigned role `staff` in `profiles`.
- Member must verify their own phone OTP. Owner must link the verified Supabase auth UUID to the correct member row (`members.auth_user_id`). This prevents one member seeing another member's data.
- Member portal is read-only. RLS is the real security boundary; hiding a button is not security.
- WhatsApp Join Now opens a prefilled message. Visitor must press Send.
- Fee reminders currently create individual WhatsApp reminder links in the dashboard; they are not silently auto-sent. Fully automatic scheduled WhatsApp messages require WhatsApp Business Platform, approved message templates, consent, and a secure scheduled server job.
- PDF export currently includes the member's own food/supplement and payment history plus summary. It can be expanded with more report fields.
- Before real-world use, test owner, staff, two separate member accounts, cross-member access denial, stock movements, payment balances and backup/restore with dummy records.

## Scope note
This folder provides the first complete connected foundation. The admin UI supports adding members, recording attendance and fees, adding stock and stock movements, recording member issues, adding public services and exporting a JSON backup. Advanced editing/deletion controls, full audit reports, recurring automated reminder scheduler, QR generation, payment gateway, and detailed stock purchase supplier ledger are not yet included and should be treated as next development tasks, not assumed to be active.
