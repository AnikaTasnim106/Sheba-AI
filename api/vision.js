// POST /api/vision {images:[{mime, data(base64)}], mode?: "nid" | "passport"} -> fields with confidence, field-by-field comparison, review decision.
// Images live only in this function's memory for the length of the request: nothing is written to disk, a database
// or the logs, and ID numbers are never returned. See PRIVACY.md.
import { limited } from "../lib/gemini.js";
import { checkDocuments } from "../lib/doccheck.js";

export const config = { api: { bodyParser: { sizeLimit: "4mb" } } };

function send(res, code, obj) { res.statusCode = code; res.setHeader("content-type", "application/json; charset=utf-8"); res.setHeader("cache-control", "no-store"); res.end(JSON.stringify(obj)); }
async function readBody(req) {
  if (req.body && typeof req.body === "object") return req.body;
  let raw = ""; for await (const c of req) raw += c; return raw ? JSON.parse(raw) : {};
}

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "method_not_allowed" });
  if (limited(req, 10, "vision")) return send(res, 429, { error: "rate_limited" });
  let body; try { body = await readBody(req); } catch { return send(res, 400, { error: "bad_json" }); }
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 3)
    .filter(im => /^image\/(jpeg|png|webp)$/.test(im?.mime) && typeof im.data === "string" && im.data.length < 1_800_000);
  if (!images.length) return send(res, 400, { error: "no_images" });
  try {
    return send(res, 200, await checkDocuments(images, { mode: body.mode === "passport" ? "passport" : "nid" }));
  } catch (e) {
    // Only the error code goes back; the error text never contains image data.
    return send(res, e.code === "no_key" ? 503 : 502, { error: e.code || "ai_failed", detail: String(e.message).slice(0, 200) });
  } finally {
    body = null; images.length = 0; // drop references so the photos can be garbage-collected at once
  }
}
