"use client";
// #1241 (anh 10/12) Sổ "Đã nói": ghi MỌI lần người học nói/gửi trong phòng luyện — so với câu cần nói, khớp bao nhiêu %.
// Lưu máy: localStorage "hkt.phong.danoi" (mới nhất ở cuối, tối đa 2000 dòng). Báo cho bảng đang mở bằng sự kiện "hkt-danoi".
import stringSimilarity from "string-similarity";

export const DA_NOI_KEY = "hkt.phong.danoi";
const TOI_DA = 2000;
const chuan = (s) =>
  String(s || "")
    .toLowerCase()
    .replace(/[’']/g, "'")
    .replace(/[^\p{L}\p{N}' ]+/gu, " ")
    .replace(/\s+/g, " ")
    .trim();

export function docDaNoi() {
  try {
    const a = JSON.parse(localStorage.getItem(DA_NOI_KEY) || "[]");
    return Array.isArray(a) ? a : [];
  } catch {
    return [];
  }
}

export function xoaDaNoi() {
  try {
    localStorage.removeItem(DA_NOI_KEY);
    window.dispatchEvent(new Event("hkt-danoi"));
  } catch {
    /* bỏ qua */
  }
}

// cmdList = data của nhân vật đang hỏi; câu cần nói = qs của dòng có action/submit FN01 (đáp đúng), không có thì dòng đầu
export function ghiDaNoi(noi, cmdList) {
  try {
    const t = String(noi || "").trim();
    if (!t || !Array.isArray(cmdList) || !cmdList.length) return;
    const dung = cmdList.find((o) => (o.action || [])[0] === "FN01" || (o.submit || [])[0] === "FN01") || cmdList[0];
    const can = (dung?.qs || [])[0] || "";
    const pct = can ? Math.round(stringSimilarity.compareTwoStrings(chuan(t), chuan(can)) * 100) : 0;
    let vi = "";
    try {
      vi = window.__hktCau?.vi || "";
    } catch {
      /* bỏ qua */
    }
    const phong = (window.location.pathname.split("/phong/")[1] || "").split("/")[0];
    const a = docDaNoi();
    a.push({ luc: Date.now(), phong, vi, can, noi: t, pct });
    localStorage.setItem(DA_NOI_KEY, JSON.stringify(a.slice(-TOI_DA)));
    window.dispatchEvent(new Event("hkt-danoi"));
  } catch {
    /* bỏ qua */
  }
}
