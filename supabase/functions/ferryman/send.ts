import { createClient } from "npm:@supabase/supabase-js@2";
// The test site is on the list so that joining and signing in can be tried there before they go live (28 December 2026).
const OK = ["https://thehauntedisles.co.uk", "https://www.thehauntedisles.co.uk", "https://haunted-isles-draft.jameseasley001.workers.dev", "http://localhost:8765"];
export const cors = (req: Request) => ({ "Access-Control-Allow-Origin": OK.includes(req.headers.get("origin") || "") ? req.headers.get("origin")! : OK[0], "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type", "Access-Control-Allow-Methods": "POST, OPTIONS", Vary: "Origin" });
export const json = (req: Request, o: unknown, status = 200) => new Response(JSON.stringify(o), { status, headers: { ...cors(req), "Content-Type": "application/json" } });
export const admin = () => createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, { auth: { persistSession: false, autoRefreshToken: false } });
export const isEmail = (s: unknown): s is string => typeof s === "string" && s.length <= 254 && /^[^\s@<>"(),;:\\]+@[^\s@<>"(),;:\\]+\.[a-z0-9-]{2,}$/i.test(s);
// an address is only ever kept as a scrambled code
export async function scramble(s: string) {
  const k = await crypto.subtle.importKey("raw", new TextEncoder().encode(Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  return [...new Uint8Array(await crypto.subtle.sign("HMAC", k, new TextEncoder().encode(s.trim().toLowerCase())))].map((b) => b.toString(16).padStart(2, "0")).join("");
}
export async function send(to: string, m: { subject: string; html: string; text: string }, replyTo = "") {
  const key = Deno.env.get("RESEND_API_KEY"); if (!key) { console.error("no RESEND_API_KEY"); return false; }
  const r = await fetch("https://api.resend.com/emails", { method: "POST", headers: { Authorization: "Bearer " + key, "Content-Type": "application/json" },
    body: JSON.stringify({ from: "The Ferryman <ferryman@thehauntedisles.co.uk>", to: [to], subject: m.subject, html: m.html, text: m.text, ...(replyTo ? { reply_to: replyTo } : {}) }) });
  if (!r.ok) console.error("resend", r.status, (await r.text()).slice(0, 300));
  return r.ok;
}
