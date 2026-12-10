import { NextResponse, type NextRequest } from "next/server";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabaseServidor } from "@/lib/supabase/server";

/** Magic link and invitation landing: exchanges the code (PKCE) or token hash for a session. */
export async function GET(request: NextRequest) {
  const url = request.nextUrl;
  const siguiente = url.searchParams.get("siguiente") ?? "/app";
  const destino = siguiente.startsWith("/app") && !siguiente.startsWith("//") ? siguiente : "/app";
  const db = await supabaseServidor();

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const tipo = url.searchParams.get("type") as EmailOtpType | null;

  const { error } = code
    ? await db.auth.exchangeCodeForSession(code)
    : tokenHash && tipo
      ? await db.auth.verifyOtp({ token_hash: tokenHash, type: tipo })
      : { error: new Error("Link incompleto") };

  if (error) return NextResponse.redirect(new URL("/login?error=link", request.url));
  return NextResponse.redirect(new URL(destino, request.url));
}
