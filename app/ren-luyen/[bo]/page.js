// /ren-luyen/<bộ> — #1241 trang một bộ có bài lớn / bài nhỏ (vd bộ "1000 câu": /ren-luyen/c1000).
import { RenLuyenBo } from "@/components/renLuyen/RenLuyen";
import ClientOnly from "@/components/next/ClientOnly";

export const metadata = { title: "Rèn luyện nghe nói", robots: { index: false } };

export default async function Page({ params }) {
  const { bo } = await params;
  const ok = /^[a-z0-9-]{1,10}$/.test(bo);
  return <ClientOnly>{ok ? <RenLuyenBo bo={bo} /> : <p>Không có bộ này.</p>}</ClientOnly>;
}
