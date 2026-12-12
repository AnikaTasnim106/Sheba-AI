// Photo-like damage for the synthetic evaluation images, so the document check is also measured on the kind of
// pictures people actually take: out of focus, a lamp's glare, a tilted phone, a dim room, a heavily compressed
// photo forwarded on a messaging app.
//
// Runs in a browser (canvas). Used by eval/make-degraded.mjs (Playwright) to rebuild the images, and the same code
// was used in the browser for the live run. Deterministic for a given seed and browser.
//
//   degradeImage(blob, kind, seed) -> Promise<string>  (base64 JPEG, no data: prefix)

const DEGRADE_KINDS = ["blur", "glare", "tilt", "dim", "lowres"];

function mulberry32(a) {
  return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

async function degradeImage(blob, kind, seed) {
  const rand = mulberry32(seed);
  const bmp = await createImageBitmap(blob);
  const W = bmp.width, H = bmp.height;
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const ctx = cv.getContext("2d");
  let quality = 0.82;
  if (kind === "blur") {                       // camera out of focus
    ctx.filter = `blur(${(1.8 + rand() * 0.8).toFixed(2)}px)`; ctx.drawImage(bmp, 0, 0); ctx.filter = "none";
  } else if (kind === "glare") {               // lamp or window reflection on a laminated card
    ctx.drawImage(bmp, 0, 0);
    const x = W * (0.25 + 0.5 * rand()), y = H * (0.3 + 0.4 * rand()), r = W * (0.22 + 0.1 * rand());
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, "rgba(255,255,255,0.92)"); g.addColorStop(0.45, "rgba(255,255,255,0.6)"); g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  } else if (kind === "tilt") {                // photo taken at an angle, card not filling the frame
    ctx.fillStyle = "#7d7a74"; ctx.fillRect(0, 0, W, H);
    const deg = (rand() < 0.5 ? -1 : 1) * (6 + rand() * 6);
    ctx.translate(W / 2, H / 2); ctx.rotate(deg * Math.PI / 180); ctx.scale(0.86, 0.86);
    ctx.drawImage(bmp, -W / 2, -H / 2); ctx.setTransform(1, 0, 0, 1, 0, 0);
  } else if (kind === "dim") {                 // dim room: dark, low contrast, sensor noise
    ctx.filter = "brightness(0.5) contrast(0.72)"; ctx.drawImage(bmp, 0, 0); ctx.filter = "none";
    const im = ctx.getImageData(0, 0, W, H), d = im.data;
    for (let i = 0; i < d.length; i += 4) {
      const n = (rand() + rand() + rand() - 1.5) * 26;
      d[i] = Math.max(0, Math.min(255, d[i] + n)); d[i + 1] = Math.max(0, Math.min(255, d[i + 1] + n)); d[i + 2] = Math.max(0, Math.min(255, d[i + 2] + n));
    }
    ctx.putImageData(im, 0, 0);
  } else if (kind === "lowres") {              // small, heavily compressed copy (forwarded on a messaging app)
    const s = 0.4 + rand() * 0.08, w = Math.round(W * s), h = Math.round(H * s);
    const small = document.createElement("canvas"); small.width = w; small.height = h;
    small.getContext("2d").drawImage(bmp, 0, 0, w, h);
    ctx.imageSmoothingEnabled = true; ctx.drawImage(small, 0, 0, W, H);
    quality = 0.3;
  } else throw new Error("unknown kind " + kind);
  return cv.toDataURL("image/jpeg", quality).split(",")[1];
}

if (typeof window !== "undefined") Object.assign(window, { DEGRADE_KINDS, degradeImage });
