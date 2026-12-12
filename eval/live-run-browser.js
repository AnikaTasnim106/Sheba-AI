// How the degraded-photo run was done: pasted into the browser console on https://sheba-ai-three.vercel.app
// after eval/degrade-lib.js. It damages each of the 40 synthetic pairs in the browser (same kinds and seeds as
// eval/make-degraded.mjs), sends them one by one to the production /api/vision endpoint, and keeps the server's
// answers and the exact images sent. downloadRun() saves both as one JSON file; eval/import-degraded-run.mjs
// turns that file into eval/dataset-degraded/ and eval/results/degraded-*.jsonl.
// No API key is involved on the client: the key stays in Vercel's environment.

window.runDegraded = async function () {
  const RAW = "https://raw.githubusercontent.com/AnikaTasnim106/Sheba-AI/main/eval/";
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const M = await fetch(RAW + "dataset/manifest.json").then(r => r.json());
  const RUN = window.__RUN = { started: new Date().toISOString(), endpoint: location.origin + "/api/vision", n: M.cases.length, done: 0, rows: [], images: {}, log: [] };
  for (const [i, c] of M.cases.entries()) {
    const id = c.id.replace(/^p/, "d"), kind = DEGRADE_KINDS[i % DEGRADE_KINDS.length];
    const imgs = {};
    for (const w of ["nid", "ssc"]) {
      const blob = await fetch(RAW + "dataset/images/" + c.images[w].file).then(r => r.blob());
      imgs[w] = await degradeImage(blob, kind, (w === "nid" ? 9000 : 9001) + 2 * i);
    }
    RUN.images[id] = imgs;
    let row;
    for (let attempt = 1; attempt <= 5; attempt++) {
      const t0 = performance.now();
      try {
        const r = await fetch("/api/vision", { method: "POST", headers: { "content-type": "application/json" },
          body: JSON.stringify({ images: [{ mime: "image/jpeg", data: imgs.nid }, { mime: "image/jpeg", data: imgs.ssc }] }) });
        const j = await r.json().catch(() => ({}));
        if ((r.status === 429 || r.status >= 500) && attempt < 5) { RUN.log.push(`${id} HTTP ${r.status}, retry ${attempt}`); await sleep(20000 * attempt); continue; }
        row = r.ok
          ? { id, ok: true, damage: kind, model: j.model, ms: j.ms ?? Math.round(performance.now() - t0), result: { documents: j.documents, comparisons: j.comparisons, review: j.review } }
          : { id, ok: false, damage: kind, error: `HTTP ${r.status} ${j.error || ""}`.trim() };
        break;
      } catch (e) { row = { id, ok: false, damage: kind, error: String(e).slice(0, 100) }; await sleep(15000); }
    }
    RUN.rows.push(row); RUN.done++;
    await sleep(7000); // stay under the endpoint's 10 requests per minute
  }
  RUN.finished = new Date().toISOString();
  return RUN.done;
};

window.downloadRun = function (name = "sheba-degraded-run.json") {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([JSON.stringify(window.__RUN)], { type: "application/json" }));
  a.download = name; a.click();
};
