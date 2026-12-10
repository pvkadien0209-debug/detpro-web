// #1241 Tạo 1000 tệp mp3 TIẾNG VIỆT cho bộ "1000 câu" (Google TTS qua google-tts-api, cùng thư viện web đang dùng).
// Đọc public/ren-luyen/c1000/<bài>-<bảng>.json → ghi public/audio/C1000/C1000_<bài>-<bảng>-<câu>.mp3.
// Tệp đã có thì BỎ QUA (chạy lại bao nhiêu lần cũng được; muốn làm lại một câu thì xoá tệp mp3 đó rồi chạy lại).
// Dùng: node scripts/tao-audio-c1000.mjs [--lam-lai]   (--lam-lai = ghi đè cả tệp đã có)
import fs from "node:fs";
import path from "node:path";
import * as tts from "google-tts-api";

const GOC = process.cwd();
const DL = path.join(GOC, "public", "ren-luyen", "c1000");
const RA = path.join(GOC, "public", "audio", "C1000");
const LOG = path.join(GOC, "scripts", "tao-audio-c1000.log");
const lamLai = process.argv.includes("--lam-lai");
const ngu = (ms) => new Promise((r) => setTimeout(r, ms));
const ghi = (s) => {
  console.log(s);
  fs.appendFileSync(LOG, `${new Date().toISOString()} ${s}\n`);
};

fs.mkdirSync(RA, { recursive: true });
const tep = fs.readdirSync(DL).filter((f) => /^\d\d-\d\.json$/.test(f)).sort();
const viec = [];
for (const f of tep) {
  const j = JSON.parse(fs.readFileSync(path.join(DL, f), "utf8"));
  for (const d of j.dong || []) if (d.am && d.vi) viec.push({ vi: d.vi, ra: path.join(GOC, "public", d.am.replace(/^\//, "")) });
}
ghi(`Bat dau: ${viec.length} cau, thu muc ${RA}`);
let moi = 0, bo = 0, loi = 0;
for (let i = 0; i < viec.length; i++) {
  const v = viec[i];
  const ten = path.basename(v.ra);
  if (!lamLai && fs.existsSync(v.ra) && fs.statSync(v.ra).size > 1000) {
    bo++;
    continue;
  }
  let ok = false;
  for (let lan = 1; lan <= 4 && !ok; lan++) {
    try {
      const phan = await tts.getAllAudioBase64(v.vi, { lang: "vi", slow: false, host: "https://translate.google.com", splitPunct: ",.", timeout: 15000 });
      const buf = Buffer.concat(phan.map((p) => Buffer.from(p.base64, "base64")));
      if (buf.length < 1000) throw new Error("tep qua nho");
      fs.writeFileSync(v.ra, buf);
      ok = true;
      moi++;
    } catch (e) {
      ghi(`  ${ten} lan ${lan} loi: ${String(e?.message || e).slice(0, 120)}`);
      await ngu(2000 * lan);
    }
  }
  if (!ok) loi++;
  if ((i + 1) % 25 === 0 || i + 1 === viec.length) console.log(`  ${i + 1}/${viec.length}  (moi ${moi}, da co ${bo}, loi ${loi})`);
  await ngu(350); // nhe tay voi Google
}
ghi(`XONG: moi ${moi}, da co san ${bo}, loi ${loi}.${loi ? " Chay lai .bat de lam tiep cac cau loi." : ""}`);
process.exit(loi ? 1 : 0);
