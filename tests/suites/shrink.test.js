const BUILD = require("path").join(__dirname, "..", ".build");
const SENT = process.env.SENT_FILE, FAIL_FLAG = process.env.FAIL_FLAG;
const { shrinkImage } = require(BUILD + "/web/shrinkImage.js");
let pass = 0, fail = 0; const ok = (n, c, x = "") => { c ? pass++ : fail++; console.log(c ? "ok  " : "FAIL", n, x); };
class FakeFile { constructor(parts, name, o = {}) { this.name = name; this.type = o.type ?? parts[0]?.type ?? ""; this.size = o.size ?? parts.reduce((a, p) => a + (p.size ?? 0), 0); this.parts = parts; } }
global.File = FakeFile;
const mkFile = (name, type, size) => new FakeFile([], name, { type, size });
function stub({ w = 4000, h = 3000, blobType = "image/webp", blobSize = 300_000, ctx = true, bitmapThrows = false } = {}) {
  const calls = { closed: 0, drawn: null, mime: null };
  global.createImageBitmap = async () => { if (bitmapThrows) throw new Error("decode failed"); return { width: w, height: h, close() { calls.closed++; } }; };
  global.document = { createElement: () => ({ width: 0, height: 0, getContext: () => (ctx ? { drawImage: (b, x, y, cw, ch) => { calls.drawn = [cw, ch]; } } : null), toBlob: (cb, mime) => { calls.mime = mime; cb(blobType ? { type: blobType, size: blobSize } : null); } }) };
  return calls;
}
(async () => {
  let c = stub(), f = mkFile("IMG_1.JPG", "image/jpeg", 6_000_000), r = await shrinkImage(f);
  ok("big JPEG -> WebP, named .webp", r !== f && r.type === "image/webp" && r.name === "IMG_1.webp");
  ok("scaled to 2000 px on the long side, aspect kept (4000x3000 -> 2000x1500)", c.drawn[0] === 2000 && c.drawn[1] === 1500, JSON.stringify(c.drawn));
  ok("bitmap released", c.closed === 1);
  c = stub({ w: 1200, h: 800 }); f = mkFile("small.jpg", "image/jpeg", 200_000); r = await shrinkImage(f);
  ok("small JPEG is still re-encoded (drops GPS/EXIF)", r !== f && r.type === "image/webp" && c.drawn[0] === 1200);
  c = stub({ blobSize: 900_000 }); f = mkFile("a.jpg", "image/jpeg", 700_000); r = await shrinkImage(f);
  ok("JPEG is replaced even if WebP is larger (privacy over bytes)", r !== f);
  c = stub({ w: 1000, h: 700 }); f = mkFile("logo.png", "image/png", 100_000); r = await shrinkImage(f);
  ok("small PNG left untouched", r === f && c.drawn === null && c.closed === 1);
  c = stub({ w: 3000, h: 2000, blobSize: 1_500_000 }); f = mkFile("big.png", "image/png", 1_200_000); r = await shrinkImage(f);
  ok("PNG kept if WebP would not be smaller", r === f);
  c = stub({ w: 3000, h: 2000, blobSize: 200_000 }); f = mkFile("big2.png", "image/png", 2_000_000); r = await shrinkImage(f);
  ok("large PNG -> smaller WebP", r !== f && r.type === "image/webp");
  f = mkFile("x.avif", "image/avif", 3_000_000); stub(); r = await shrinkImage(f); ok("AVIF untouched", r === f);
  c = stub({ blobType: "image/png" }); f = mkFile("a.jpg", "image/jpeg", 5_000_000); r = await shrinkImage(f); ok("browser can't encode WebP -> original", r === f);
  c = stub({ blobType: null }); r = await shrinkImage(f); ok("toBlob returns null -> original", r === f);
  c = stub({ ctx: false }); r = await shrinkImage(f); ok("no canvas context -> original (bitmap closed)", r === f && c.closed === 1);
  c = stub({ bitmapThrows: true }); r = await shrinkImage(f); ok("undecodable file -> original, no exception", r === f);
  delete global.createImageBitmap; r = await shrinkImage(f); ok("API missing (old browser) -> original, no exception", r === f);
  c = stub({ w: 100, h: 5000 }); f = mkFile("tall.jpg", "image/jpeg", 3_000_000); r = await shrinkImage(f); ok("tall image: height capped at 2000, width scaled", c.drawn[1] === 2000 && c.drawn[0] === 40, JSON.stringify(c.drawn));
  console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0);
})();
