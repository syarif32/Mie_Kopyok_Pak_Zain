import { auth } from "@/auth";
import { isAdminEmail } from "@/lib/admin-auth";
import { MAX_PHOTO_BYTES } from "@/lib/promo";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const privateHeaders = {
  "Cache-Control": "private, no-store",
  Vary: "Cookie",
  "X-Content-Type-Options": "nosniff",
  "Cross-Origin-Resource-Policy": "same-origin",
};

function fail(status: number) {
  return new Response(null, { status, headers: privateHeaders });
}
function signature(bytes: Uint8Array) {
  if (bytes.length >= 8 && [137,80,78,71,13,10,26,10].every((v,i)=>bytes[i]===v)) return "image/png";
  if (bytes.length >= 3 && bytes[0]===255 && bytes[1]===216 && bytes[2]===255) return "image/jpeg";
  if (bytes.length >= 12 && String.fromCharCode(...bytes.slice(0,4))==="RIFF" && String.fromCharCode(...bytes.slice(8,12))==="WEBP") return "image/webp";
  return null;
}

export async function GET(request: Request) {
  try {
    const session = await auth();
    const actorEmail = session?.user?.email?.trim().toLowerCase();
    if (!actorEmail) return fail(401);
    if (!isAdminEmail(actorEmail)) return fail(403);
    if (request.headers.get("sec-fetch-site") === "cross-site") return fail(403);
    const code = new URL(request.url).searchParams.get("code");
    if (!code || !/^MKZ-[A-F0-9]{12}$/.test(code)) return fail(400);
    const endpoint = process.env.PROMO_APPS_SCRIPT_URL?.trim(), secret = process.env.PROMO_API_SECRET?.trim();
    if (!endpoint || !secret || !/^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(endpoint)) return fail(503);
    const started = performance.now();
    const upstream = await fetch(endpoint, {
      method: "POST", headers: {"Content-Type":"application/json"},
      body: JSON.stringify({action:"admin_photo", code, actorEmail, secret}),
      cache:"no-store", redirect:"follow", signal:AbortSignal.timeout(25000),
    });
    if (!upstream.ok) return fail(503);
    const result = await upstream.json();
    if (result?.ok !== true) return fail(result?.code==="FORBIDDEN"?403:result?.code==="NOT_FOUND"?404:503);
    const photo = result.photo;
    if (!photo || typeof photo.base64 !== "string" || photo.base64.length > Math.ceil(MAX_PHOTO_BYTES/3)*4 ||
        !/^[A-Za-z0-9+/]+={0,2}$/.test(photo.base64)) return fail(502);
    const bytes = new Uint8Array(Buffer.from(photo.base64,"base64"));
    const mime = signature(bytes);
    if (!bytes.length || bytes.length>MAX_PHOTO_BYTES || !mime || mime!==photo.mime) return fail(502);
    return new Response(bytes, {headers:{
      ...privateHeaders, "Content-Type":mime,
      "Content-Disposition":"inline", "Content-Length":String(bytes.length),
      "Server-Timing":"apps_script;dur="+Math.round(performance.now()-started),
    }});
  } catch { return fail(503); }
}
