"use client";
// #1241 (anh 27/12) Khối "Luyện 1000 câu" gần đầu trang chủ — trên chuỗi bài học video.
// Trang luyện là trang tĩnh /luyen (public/luyen/index.html); tiến độ đọc chung localStorage "hoc1000.v1".
// Thêm chủ đề: thêm dòng vào CHU_DE (ma trùng data.js); chủ đề chưa có dữ liệu để mo: false.
import React, { useEffect, useState } from "react";

const CHU_DE = [
  { ma: "kien-thuc", ten: "Kiến thức quanh ta", moTa: "Cơ thể, ăn uống, tiền bạc, vũ trụ, lịch sử… 1000 điều đáng biết, nói được bằng tiếng Anh.", mo: true },
  { ma: "lich-su", ten: "Lịch sử thế giới — từ cổ đại đến nay", moTa: "1000 câu kể liền một mạch." },
  { ma: "kinh-doanh", ten: "Kinh doanh từ con số 0", moTa: "1000 câu kể liền một mạch." },
  { ma: "co-the", ten: "Cơ thể và sức khoẻ", moTa: "1000 câu kể liền một mạch." },
];

export default function HomeLuyen() {
  const [luot, setLuot] = useState({});
  useEffect(() => {
    try {
      setLuot(JSON.parse(localStorage.getItem("hoc1000.v1") || "{}").luot || {});
    } catch {
      /* bỏ qua */
    }
  }, []);
  return (
    <section className="kt-luyen" aria-labelledby="kt-luyen-h">
      <div className="kt-luyen-dau">
        <div>
          <h2 id="kt-luyen-h">Luyện 1000 câu</h2>
          <p>Luyện dịch Việt – Anh: nghe một câu tiếng Việt, nói ra câu tiếng Anh, lặp lại đến khi thuộc. Mỗi chủ đề 50 bài, mỗi bài 20 câu.</p>
        </div>
        <a className="kt-btn kt-btn--pri" href="/luyen">Vào luyện</a>
      </div>
      <div className="kt-luyen-luoi">
        {CHU_DE.map((c) => {
          const l = luot[c.ma] || {};
          const da = Object.keys(l).length;
          const tg = Object.values(l).reduce((a, b) => a + b, 0);
          const than = (
            <>
              <b>{c.ten}</b>
              <span>{c.moTa}</span>
              {c.mo ? (
                <small>
                  <i style={{ width: `${(da / 50) * 100}%` }} />
                  <em>{da ? `${da}/50 bài · ${tg} lượt` : "50 bài · 1000 câu · chưa luyện"}</em>
                </small>
              ) : (
                <small className="is-sap">Sắp có</small>
              )}
            </>
          );
          return c.mo ? (
            <a key={c.ma} className="kt-luyen-the" href={`/luyen#${c.ma}`}>
              {than}
            </a>
          ) : (
            <div key={c.ma} className="kt-luyen-the is-khoa">
              {than}
            </div>
          );
        })}
      </div>
    </section>
  );
}
