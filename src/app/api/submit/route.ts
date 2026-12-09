import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { submissionSchema, toRow } from "@/lib/schema";
import { isSupabaseConfigured, SUPABASE_ANON_KEY, SUPABASE_URL } from "@/lib/supabase/config";

// Best-effort, per-instance rate limit to blunt accidental floods / scripted spam.
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 10;
const hits = new Map<string, number[]>();

function rateLimited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

export async function POST(request: NextRequest) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  if (rateLimited(ip)) {
    return NextResponse.json({ ok: false, error: "Terlalu banyak penghantaran. Sila cuba lagi dalam beberapa minit." }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Permintaan tidak sah." }, { status: 400 });
  }

  const parsed = submissionSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      fieldErrors[key] ??= issue.message;
    }
    return NextResponse.json({ ok: false, error: "Sila semak jawapan anda.", fieldErrors }, { status: 400 });
  }

  if (!isSupabaseConfigured) {
    if (process.env.NODE_ENV !== "production") {
      console.info("[demo mode] Submission validated but not stored:", parsed.data.nickname);
      return NextResponse.json({ ok: true, demo: true });
    }
    return NextResponse.json({ ok: false, error: "Borang tidak tersedia buat masa ini. Sila hubungi penganjur." }, { status: 503 });
  }

  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  // No `.select()`: anon may insert but never read rows back (RLS).
  const { error } = await supabase.from("participants").insert(toRow(parsed.data));

  if (error) {
    // Same submission_id sent twice (double click, retry after timeout): already stored.
    if (error.code === "23505") return NextResponse.json({ ok: true, duplicate: true });
    console.error("Supabase insert failed:", error.code, error.message);
    return NextResponse.json({ ok: false, error: "Jawapan anda tidak dapat disimpan. Sila cuba lagi." }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
