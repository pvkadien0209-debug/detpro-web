// thu-mail.mjs — GUI THU 1 MAIL bang cau hinh mail cua DetPro (GMAIL_USER / GMAIL_APP_PASSWORD trong .env.local), anh 08/12
// node scripts/thu-mail.mjs [dia-chi-nhan]  (khong co -> gui ve chinh GMAIL_USER). Khong in mat khau.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import nodemailer from "nodemailer";
const GOC = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const env = {};
for (const l of fs.readFileSync(path.join(GOC, ".env.local"), "utf8").split(/\r?\n/)) { const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/); if (m) env[m[1]] = m[2].replace(/^["']|["']$/g, ""); }
const user = env.GMAIL_USER, pass = (env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
if (!user || !pass) { console.log("LOI: .env.local thieu GMAIL_USER hoac GMAIL_APP_PASSWORD"); process.exit(2); }
const to = process.argv[2] || env.BAO_MAIL_TO || user;
const LOG = path.join(GOC, "scripts", "thu-mail.log"); const ghi = (t) => { console.log(t); fs.appendFileSync(LOG, `${new Date().toISOString()} ${t}\n`); };
const gio = new Date().toLocaleString("vi-VN", { timeZone: "Asia/Ho_Chi_Minh" });
try {
  const r = await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({
    from: `"DetPro thu mail" <${user}>`, to, subject: `[Thu] Mail tu DetPro luc ${gio}`,
    text: `Day la mail thu gui bang cau hinh mail cua DetPro (Gmail, mat khau ung dung) luc ${gio}. Nhan duoc mail nay la cau hinh dung.`,
    html: `<p>Đây là <b>mail thử</b> gửi bằng cấu hình mail của DetPro (Gmail, mật khẩu ứng dụng) lúc ${gio}.</p><p>Nhận được mail này là cấu hình đúng.</p>` });
  ghi(`GUI OK -> ${to} · messageId ${r.messageId} · ${r.response}`);
} catch (e) { ghi(`LOI GUI MAIL: ${e.code || ""} ${e.responseCode || ""} ${e.message}`); process.exit(1); }
