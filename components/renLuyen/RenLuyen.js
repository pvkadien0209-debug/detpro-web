"use client";
// #411 RÈN LUYỆN (máy tính) — học thuộc bảng bằng NGHE NÓI THUẦN (thay phần Nghe nói đã bỏ khỏi bài vì không hợp điện thoại).
// Anh chốt 02/11: 3 bộ A (20 bảng × 20 dòng) · A1 (20 × 40) · B (30 × 50), mỗi bảng gắn hình SVG; bấm vào bảng là luyện luôn;
// mỗi dòng luyện MỘT lần, thứ tự + chiều (nghe Hỏi → nói Đáp, hoặc nghe Đáp → nói Hỏi) trộn ngẫu nhiên cho đỡ ngán.
// Dữ liệu: public/ren-luyen/index.json + public/ren-luyen/<bộ>/<bảng>.json { id, ten, svg, dong: [{ h, d, svg? }] } — hiện A1 là MẪU.
// Giao diện dùng lại lớp kt-* / nh-* và AnswerBox (Nói / Gõ) của bài học → cùng một kiểu CSS.
// #1241 (anh 10/12): bộ "1000 câu" (20 bài × 5 bảng × 10 câu, bảng: STT · Việt · Anh · IPA) kieu "vi-en": nghe câu TIẾNG VIỆT (mp3 anh thu, /audio/C1000/…) → nói câu TIẾNG ANH; học thuộc nên
//   mặc định THEO THỨ TỰ, nút "Trộn câu" (nhớ theo máy) để kiểm thuộc thật. Trang /ren-luyen hiện 20 ô (mỗi bài một ô); bấm ô → phòng luyện /ren-luyen/c1000/<bài>: 50 câu, 5 bảng (STT · Việt · Anh · IPA), luyện chung cả 50 câu.
import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "@/lib/router";
import { Mic, Monitor, Volume2, Eye, RotateCcw, ArrowRight, Check, X } from "lucide-react";
import KtShell from "@/components/hkt/KtShell";
import { AnswerBox } from "@/components/hkt/UnitParts";
import { playText, stopAudio } from "@/components/hkt/audioPlayer";
import { scoreOption } from "@/components/hkt/matcher";
import { MATCH } from "@/components/hkt/config";
import { NutCham } from "@/components/hkt/hoTro";

const KQ = (bo, id) => `hkt.ren.${bo}/${id}`; // kết quả tốt nhất (đồng bộ theo tài khoản)
const docKq = (bo, id) => {
  try {
    return JSON.parse(localStorage.getItem(KQ(bo, id)) || "null");
  } catch {
    return null;
  }
};
const ghiKq = (bo, id, v) => {
  try {
    const cu = docKq(bo, id);
    localStorage.setItem(KQ(bo, id), JSON.stringify({ ...v, tot: Math.max(v.dung, cu?.tot || 0), lan: (cu?.lan || 0) + 1 }));
  } catch {
    /* bỏ qua */
  }
};
const tron = (a) => {
  const x = [...a];
  for (let i = x.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [x[i], x[j]] = [x[j], x[i]];
  }
  return x;
};
// #1241 phát câu tiếng Việt: mp3 của anh; thiếu tệp → giọng trình duyệt vi-VN (nếu máy có)
let amVi = null;
function dungVi() {
  try {
    amVi?.pause();
  } catch {
    /* bỏ qua */
  }
  amVi = null;
  try {
    window.speechSynthesis?.cancel();
  } catch {
    /* bỏ qua */
  }
}
function docVi(text) {
  return new Promise((ok) => {
    const s = window.speechSynthesis;
    if (!s || !text) return ok();
    s.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "vi-VN";
    const g = s.getVoices().find((v) => v.lang && v.lang.toLowerCase().startsWith("vi"));
    if (g) u.voice = g;
    u.onend = () => ok();
    u.onerror = () => ok();
    s.speak(u);
  });
}
function phatVi(v) {
  stopAudio();
  dungVi();
  if (!v?.am) return docVi(v?.vi);
  return new Promise((ok) => {
    const a = new Audio(v.am);
    amVi = a;
    a.onended = () => ok();
    a.onerror = () => docVi(v.vi).then(ok);
    a.play().catch(() => docVi(v.vi).then(ok));
  });
}
const TRON_K = "hkt.ren.tron";
const docTron = () => {
  try {
    return localStorage.getItem(TRON_K) === "1";
  } catch {
    return false;
  }
};
async function tai(url) {
  const r = await fetch(url, { cache: "no-cache" });
  if (!r.ok) throw new Error(`Không tải được ${url}`);
  return r.json();
}
function useMayTinh() {
  const [ok, setOk] = useState(true);
  useEffect(() => {
    const q = window.matchMedia("(min-width: 961px) and (pointer: fine)");
    const f = () => setOk(q.matches);
    f();
    q.addEventListener("change", f);
    return () => q.removeEventListener("change", f);
  }, []);
  return ok;
}
function BaoDienThoai() {
  return (
    <p className="rl-dt">
      <Monitor size={16} aria-hidden="true" /> Rèn luyện nghe nói dùng <b>máy tính</b> (micro tốt, nói liên tục được). Điện thoại vẫn làm được nhưng dễ ngắt mic.
    </p>
  );
}

// ---------- Trang danh sách: 3 bộ ----------
export function RenLuyenHome() {
  const [idx, setIdx] = useState(null);
  const [err, setErr] = useState("");
  const mt = useMayTinh();
  useEffect(() => {
    tai("/ren-luyen/index.json").then(setIdx).catch((e) => setErr(e.message));
  }, []);
  return (
    <KtShell active="ren">
      <h1 className="kt-h1">Rèn luyện</h1>
      <p className="kt-lead">Học thuộc bảng bằng nghe nói thuần. Mỗi bộ là một bài gồm nhiều bảng — bấm vào ô là vào thẳng phòng thực hành.</p>
      {!mt && <BaoDienThoai />}
      {err && <p className="nh-err">{err}</p>}
      {!idx && !err && <p className="kt-muted">Đang tải…</p>}
      {/* #416 mỗi bộ MỘT ô bài (gồm nhiều bảng) — bấm vào là vào phòng thực hành */}
      {idx && (
        <div className="rl-luoi">
          {idx.bo.map((bo) => {
            const kq = docKq(bo.ma, "bo");
            const the = (
              <>
                <span className="rl-hinh">{bo.svg ? <img src={bo.svg} alt="" loading="lazy" /> : <Mic size={36} aria-hidden="true" />}</span>
                <span className="kt-card-body">
                  <h3>
                    {bo.ten} {bo.mau && <span className="rl-mau">bản mẫu</span>}
                  </h3>
                  <span className="kt-meta">
                    <span>{bo.moTa}</span>
                    {!bo.link ? <span>sắp có</span> : kq ? <span>đã luyện {kq.lan} lần</span> : <span>chưa luyện</span>}
                  </span>
                  {bo.mauGhi && <small className="kt-muted">{bo.mauGhi}</small>}
                </span>
              </>
            );
            return bo.link ? (
              <Link key={bo.ma} className="kt-card rl-the" to={bo.link} onClick={() => ghiKq(bo.ma, "bo", { dung: 0, luc: Date.now() })}>
                {the}
              </Link>
            ) : (
              <div key={bo.ma} className="kt-card rl-the is-sap" aria-disabled="true">
                {the}
              </div>
            );
          })}
        </div>
      )}
    </KtShell>
  );
}

// ---------- Trang luyện một bảng ----------
export function RenLuyenBai({ bo, id }) {
  const [bang, setBang] = useState(null);
  const [err, setErr] = useState("");
  const [vong, setVong] = useState(0); // đổi để làm lại (trộn mới)
  const mt = useMayTinh();
  const navigate = useNavigate();
  useEffect(() => {
    tai(`/ren-luyen/${bo}/${id}.json`).then(setBang).catch((e) => setErr(e.message));
    return () => {
      stopAudio();
      dungVi();
    };
  }, [bo, id]);
  const laVi = bang?.kieu === "vi-en"; // #1241 nghe Việt → nói Anh
  const coBang = laVi && Array.isArray(bang?.bang); // #1241 tệp BÀI = phòng luyện 50 câu (5 bảng × 10): luyện ngay cả 50 câu, 5 bảng luôn hiện đủ bên dưới
  // anh 10/12: luôn thực hành chung cả 50 câu; 5 bảng luôn hiện đủ bên dưới, không tô dòng đang hỏi (tự tìm), không che chữ
  const maKq = id;
  const [tronCau, setTronCau] = useState(false);
  useEffect(() => setTronCau(docTron()), []);
  // mỗi dòng MỘT việc: chiều ngẫu nhiên (nghe Hỏi → nói Đáp, hoặc nghe Đáp → nói Hỏi), thứ tự trộn
  const viec = useMemo(() => {
    if (!bang) return [];
    if (bang.kieu === "vi-en") {
      // #1241 mỗi câu: h = tiếng Việt (nghe), d = tiếng Anh (nói); theo thứ tự trừ khi bật Trộn
      const ds = bang.dong
        .filter((d) => String(d.vi || "").trim() && String(d.en || "").trim())
        .map((d, i) => ({ i, h: d.vi, d: d.en, vi: d.vi, ipa: d.ipa, am: d.am, nguoc: false }));
      return tronCau ? tron(ds) : ds;
    }
    return tron(bang.dong.filter((d) => String(d.h || "").trim().length > 2 && String(d.d || "").trim().length > 2).map((d, i) => ({ i, ...d, nguoc: Math.random() < 0.5 })));
  }, [bang, vong, tronCau]);
  const [n, setN] = useState(0);
  const [kq, setKq] = useState([]); // { dung, noi, sim, xemChu }
  const [xemChu, setXemChu] = useState(false);
  const [daNghe, setDaNghe] = useState(false);
  useEffect(() => {
    setN(0);
    setKq([]);
  }, [viec]);
  const dangLuyen = true;
  const v = dangLuyen ? viec[n] : undefined;
  const xong = bang && dangLuyen && n >= viec.length;
  const nghe = useRef(null);
  nghe.current = () => v && (laVi ? phatVi(v) : playText(v.nguoc ? v.d : v.h)).then(() => setDaNghe(true));
  // vào câu mới → đọc luôn (bấm vào bảng là luyện luôn)
  useEffect(() => {
    setXemChu(false);
    setDaNghe(false);
    if (v && kq[n] === undefined) {
      const t = setTimeout(() => nghe.current?.(), 350);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [v]); // eslint-disable-line react-hooks/exhaustive-deps
  const tra = (alts) => {
    if (!v || kq[n]) return;
    const dich = { text: v.nguoc ? v.h : v.d };
    const tot = alts.map((a) => scoreOption(a, dich)).sort((a, b) => b.sim - a.sim)[0] || { sim: 0, wm: 0 };
    const dung = tot.sim >= MATCH.sim;
    const moi = [...kq];
    moi[n] = { dung, noi: alts[0], sim: tot.sim, xemChu };
    setKq(moi);
    if (n + 1 >= viec.length) ghiKq(bo, maKq, { dung: moi.filter((x) => x?.dung).length, tong: viec.length, luc: Date.now() });
  };
  useEffect(() => {
    const k = (e) => {
      if (e.target.closest("input, textarea")) return;
      if (e.key === "Enter" && kq[n]) setN((x) => x + 1);
      if (e.key.toLowerCase() === "r") nghe.current?.();
    };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [kq, n]);

  const nutTron = (
    <button
      type="button"
      className="kt-btn"
      aria-pressed={tronCau}
      title="Bật: câu ra ngẫu nhiên để kiểm thuộc thật. Tắt: theo thứ tự."
      onClick={() => {
        const m = !tronCau;
        try {
          localStorage.setItem(TRON_K, m ? "1" : "0");
        } catch {
          /* bỏ qua */
        }
        setTronCau(m);
      }}
    >
      <RotateCcw size={16} aria-hidden="true" /> {tronCau ? "Đang trộn câu" : "Theo thứ tự"}
    </button>
  );
  const kqBai = coBang ? docKq(bo, id) : null;

  return (
    <KtShell active="ren">
      <p className="kt-muted rl-duong">
        <Link to="/ren-luyen">Rèn luyện</Link> › {laVi && bang?.boTen && !coBang ? <><Link to={`/ren-luyen/${bo}`}>{bang.boTen}</Link> › </> : null}
        {bang?.ten || id}
      </p>
      {!mt && <BaoDienThoai />}
      {err && <p className="nh-err">{err}</p>}
      {coBang && (
        <div className="rl-chon">
          <h1 className="kt-h1">{bang.ten}</h1>
          <p className="kt-muted">
            {bang.dong.length} câu · {bang.bang.length} bảng × 10 câu{kqBai ? ` · tốt nhất ${kqBai.tot}/${kqBai.tong || bang.dong.length}` : ""}
          </p>
        </div>
      )}
      {bang && !xong && v && (
        <div className="rl-khung">
          <div className="rl-tren">
            <span>
              {laVi ? "Câu" : "Dòng"} <b>{n + 1}</b>/{viec.length}
            </span>
            <span className="rl-diem">✓ {kq.filter((x) => x?.dung).length}</span>
            <NutCham className="kt-dicon kt-cham" />
          </div>
          {!laVi && <div className="rl-hinh-lon">{v.svg || bang.svg ? <img src={v.svg || bang.svg} alt="" /> : null}</div>}
          <p className="rl-yeucau">
            {laVi ? (
              <>
                🎧 Nghe <b>tiếng Việt</b> → 🎤 nói <b>tiếng Anh</b>
              </>
            ) : v.nguoc ? (
              <>
                🎧 Nghe <b>câu trả lời</b> → 🎤 nói lại <b>câu hỏi</b>
              </>
            ) : (
              <>
                🎧 Nghe <b>câu hỏi</b> → 🎤 nói <b>câu trả lời</b>
              </>
            )}
          </p>
          <div className="nh-row rl-nut">
            <button type="button" className="kt-btn" onClick={() => nghe.current?.()}>
              <Volume2 size={16} aria-hidden="true" /> Nghe lại <small className="kt-muted">(R)</small>
            </button>
            {!kq[n] && (
              <button type="button" className="kt-btn" onClick={() => setXemChu((x) => !x)} aria-pressed={xemChu}>
                <Eye size={16} aria-hidden="true" /> {xemChu ? "Ẩn chữ" : laVi ? "Xem chữ tiếng Việt" : "Xem chữ vế đã nghe"}
              </button>
            )}
            {laVi && nutTron}
          </div>
          {(xemChu || kq[n]) && <p className="rl-nghe">“{v.nguoc ? v.d : v.h}”</p>}
          {!kq[n] ? (
            <AnswerBox onSubmit={tra} placeholder={laVi ? "Gõ câu tiếng Anh…" : v.nguoc ? "Gõ câu hỏi…" : "Gõ câu trả lời…"} hint={daNghe ? "Bấm Nói rồi nói, xong bấm Gửi." : "Đang đọc…"} compact />
          ) : (
            <div className={`rl-kq ${kq[n].dung ? "is-dung" : "is-sai"}`}>
              <p>
                {kq[n].dung ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />} <b>{kq[n].dung ? "Đúng" : "Chưa khớp"}</b>{" "}
                <small className="kt-muted">({Math.round(kq[n].sim * 100)}% khớp — cần {Math.round(MATCH.sim * 100)}%)</small>
              </p>
              <p>
                Bạn nói: <i>{kq[n].noi || "—"}</i>
              </p>
              <p>
                Đáp đúng: <b>{v.nguoc ? v.h : v.d}</b> {v.ipa ? <span className="rl-ipa">{v.ipa}</span> : null}{" "}
                <button type="button" className="kt-linkbtn" onClick={() => playText(v.nguoc ? v.h : v.d)}>
                  🔊 nghe
                </button>
              </p>
              <button type="button" className="kt-btn kt-btn--pri" onClick={() => setN((x) => x + 1)} autoFocus>
                {n + 1 < viec.length ? (laVi ? "Câu tiếp" : "Dòng tiếp") : "Xem kết quả"} <ArrowRight size={16} aria-hidden="true" /> <small>(Enter)</small>
              </button>
            </div>
          )}
        </div>
      )}
      {xong && (
        <div className="nh-card rl-ketqua">
          <h2>
            Xong {coBang ? "" : laVi ? "" : "bảng"} “{bang.ten}”: {kq.filter((x) => x?.dung).length}/{viec.length} {laVi ? "câu" : "dòng"} đúng
          </h2>
          {kq.some((x) => !x?.dung) && (
            <ul className="rl-sai">
              {viec.map((x, i) =>
                kq[i]?.dung ? null : (
                  <li key={i}>
                    {laVi ? x.vi : <b>{x.h}</b>} → {laVi ? <b>{x.d}</b> : x.d}
                  </li>
                )
              )}
            </ul>
          )}
          <div className="nh-row">
            <button type="button" className="kt-btn kt-btn--pri" onClick={() => setVong((x) => x + 1)}>
              <RotateCcw size={16} aria-hidden="true" /> {laVi && !tronCau ? "Luyện lại" : "Luyện lại (trộn mới)"}
            </button>
            <button type="button" className="kt-btn" onClick={() => navigate(laVi && !coBang ? `/ren-luyen/${bo}` : "/ren-luyen")}>
              {laVi ? "Chọn bài khác" : "Chọn bảng khác"}
            </button>
          </div>
        </div>
      )}
      {coBang && (
        <div className="rl-bang-xem">
          {bang.bang.map((b) => (
            <section key={b.so} className="kt-card rl-bang">
              <h2 className="rl-bang-ten">
                Bảng {b.so} · {b.ten}
              </h2>
              <div className="rl-bang-cuon">
                <table className="rl-bang-tb">
                  <thead>
                    <tr>
                      <th>STT</th>
                      <th>Câu tiếng Việt</th>
                      <th>Câu tiếng Anh</th>
                      <th>IPA</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bang.dong
                      .filter((d) => d.bang === b.so)
                      .map((d, i) => (
                        <tr key={i}>
                          <td className="rl-stt">{i + 1}</td>
                          <td>{d.vi}</td>
                          <td>
                            <b>{d.en}</b>
                          </td>
                          <td className="rl-ipa">{d.ipa}</td>
                        </tr>
                      ))}
                  </tbody>
                </table>
              </div>
            </section>
          ))}
        </div>
      )}
    </KtShell>
  );
}

// ---------- #1241 Trang một bộ: 20 bài, mỗi bài 5 bảng (vd /ren-luyen/c1000) ----------
export function RenLuyenBo({ bo }) {
  const [ds, setDs] = useState(null);
  const [err, setErr] = useState("");
  const mt = useMayTinh();
  useEffect(() => {
    tai(`/ren-luyen/${bo}/index.json`).then(setDs).catch((e) => setErr(e.message));
  }, [bo]);
  return (
    <KtShell active="ren">
      <p className="kt-muted rl-duong">
        <Link to="/ren-luyen">Rèn luyện</Link> › {ds?.ten || bo}
      </p>
      <h1 className="kt-h1">{ds?.ten || "Rèn luyện"}</h1>
      {ds?.moTa && <p className="kt-lead">{ds.moTa}</p>}
      {!mt && <BaoDienThoai />}
      {err && <p className="nh-err">{err}</p>}
      {!ds && !err && <p className="kt-muted">Đang tải…</p>}
      {ds && (
        <div className="rl-bai-luoi">
          {ds.bai.map((b) => (
            <section key={b.so} className="kt-card rl-bai-lon">
              <h2>
                <Link to={`/ren-luyen/${bo}/${b.id}`}>
                  <span className="rl-bai-so">Bài {b.so}</span> {b.ten}
                </Link>
                {b.tenEn && <small className="kt-muted"> · {b.tenEn}</small>}
              </h2>
              {(() => {
                const kb = docKq(bo, b.id);
                return kb ? <p className="kt-muted rl-bai-kq">Cả bài tốt nhất {kb.tot}/{kb.tong || 50}</p> : null;
              })()}
              <ol className="rl-bai-nho">
                {b.bang.map((x) => {
                  const kq = docKq(bo, x.id);
                  return (
                    <li key={x.id}>
                      <Link to={`/ren-luyen/${bo}/${x.id}`}>
                        Bảng {x.so} · {x.ten}
                      </Link>
                      {kq ? (
                        <small className={kq.tot >= (kq.tong || 10) ? "rl-ok" : "kt-muted"}>
                          {" "}
                          · tốt nhất {kq.tot}/{kq.tong || 10}
                        </small>
                      ) : null}
                    </li>
                  );
                })}
              </ol>
            </section>
          ))}
        </div>
      )}
    </KtShell>
  );
}
