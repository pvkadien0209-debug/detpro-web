# -*- coding: utf-8 -*-
# #1241 (anh 10/12): tao 1000 mp3 TIENG VIET cho bo "1000 cau" bang VieNeu co SAN tren may
#   (moi truong cua phien video: C:\Dienpham\App\DetPro-QuanTri\tts-vieneu\.venv, dung chung nap() voi doc_vieneu.py).
# - Giong THAY PHIEN theo tung cau: Bac - Nam xen ke, nu - nam xen ke (khong giong mien Trung, khong "Adam bua").
# - Toc do 0.9 (librosa time_stretch, nhu hau-ky "toc-do" cua doc_vieneu.py), cat lang dau cuoi, loudnorm -16 LUFS, mp3 44,1 kHz.
# Doc public/ren-luyen/c1000/<bai>-<bang>.json -> ghi public/audio/C1000/C1000_<bai>-<bang>-<cau>.mp3
# Cau da lam bang VieNeu thi bo qua (scripts/tao-audio-c1000-vieneu.xong.txt) -> dung giua chung bam lai la lam tiep.
#   --thu = lam LAI 5 cau dau de nghe (khong danh dau xong -> lan chay du se lam lai dung toc do) · --lam-lai = lam lai het · --toc-do=1.0
import sys, os, json, glob, subprocess, time, csv
from pathlib import Path
import numpy as np

QT_TTS = Path(os.environ.get("VIENEU_TTS", r"C:\Dienpham\App\DetPro-QuanTri\tts-vieneu"))
sys.path.insert(0, str(QT_TTS))
from _chung_vieneu import nap, bo  # noqa: E402

GOC = Path.cwd()
DL = GOC / "public" / "ren-luyen" / "c1000"
RA = GOC / "public" / "audio" / "C1000"
LOG = GOC / "scripts" / "tao-audio-c1000.log"
XONG = GOC / "scripts" / "tao-audio-c1000-vieneu.xong.txt"
BANG_GIONG = GOC / "rieng" / "c1000-giong-tung-cau.csv"
TOC_DO = 1.0  # anh chot 10/12 sau khi nghe thu (truoc la 0.9)
for _a in sys.argv:  # --toc-do=1.0 (anh 10/12: nghe thu ca 0.9 va 1.0)
    if _a.startswith("--toc-do="):
        TOC_DO = float(_a.split("=", 1)[1])
LAM_LAI = "--lam-lai" in sys.argv
THU = "--thu" in sys.argv
# Anh 10/12: giong Nam - Bac XEN KE (cau le Bac, cau chan Nam), nu / nam cung xen ke; khong giong mien Trung, khong "Adam bua".
BAC_NU = ["Trúc Ly", "Mai Anh", "Ngọc Huyền", "Ngọc Linh", "Đoan Trang", "Quỳnh Anh"]
BAC_NAM = ["Thiện Minh", "Hải Đăng", "Thiền Tâm Đức", "Minh Đức", "Phạm Tuyên", "Xuân Vĩnh", "Thanh Bình", "Quốc Tuấn"]
NAM_NU = ["Thùy Dung", "Thục Đoan", "Mỹ Duyên", "Kim Thanh"]
NAM_NAM = ["Minh Triết", "Thái Sơn", "Đức Trí", "Adam"]
# vong 4 cau: Bac nu -> Nam nam -> Bac nam -> Nam nu (moi nhom tu xoay vong giong cua no)
VONG = [BAC_NU, NAM_NAM, BAC_NAM, NAM_NU]

def giong_cau(i, co):
    nhom = [g for g in VONG[i % 4] if not co or g in co] or [g for n in VONG for g in n if not co or g in co]
    return nhom[(i // 4) % len(nhom)]

def ghi(s):
    print(bo(s), flush=True)
    with open(LOG, "a", encoding="utf-8") as f:
        f.write(time.strftime("%Y-%m-%d %H:%M:%S ") + s + "\n")

def ffmpeg():
    try:
        import imageio_ffmpeg
        return imageio_ffmpeg.get_ffmpeg_exe()
    except Exception:
        return "ffmpeg"

def trim(x, sr, thr=0.01, pad=0.05):
    idx = np.where(np.abs(x) > thr)[0]
    if not len(idx):
        return x
    p = int(pad * sr)
    return x[max(0, idx[0] - p): idx[-1] + p]

def main():
    RA.mkdir(parents=True, exist_ok=True)
    viec = []
    for f in sorted(glob.glob(str(DL / "[0-9][0-9]-[0-9].json"))):
        j = json.loads(Path(f).read_text(encoding="utf-8"))
        for d in j.get("dong", []):
            if d.get("am") and d.get("vi"):
                viec.append((d["vi"].strip(), GOC / "public" / d["am"].lstrip("/")))
    if THU:
        viec = viec[:5]
    da = set() if LAM_LAI or THU or not XONG.exists() else set(XONG.read_text(encoding="utf-8").split())
    con = [v for v in viec if not (v[1].name in da and v[1].exists())]
    ghi(f"VieNeu 1000 cau: {len(viec)} cau, con {len(con)} cau can lam -> {RA} (toc do {TOC_DO})")
    if not con:
        return 0
    tts = nap()
    if tts is None:
        return 1
    co = getattr(tts, "_preset_voices", {}) or {}
    ghi("Giong xen ke Bac / Nam: " + ", ".join(giong_cau(i, co) for i in range(8)) + " ...")
    import librosa, soundfile as sf
    FF, sr0 = ffmpeg(), getattr(tts, "sample_rate", 48000) or 48000
    fx = open(XONG, "w" if LAM_LAI and not THU else "a", encoding="utf-8")
    t0, moi, loi = time.time(), 0, 0
    ds_giong = []
    for i, (vi, ra) in enumerate(viec):
        g = giong_cau(i, co)
        ds_giong.append([ra.name, g, vi])
        if (vi, ra) not in con:
            continue
        try:
            y = np.asarray(tts.infer(text=vi, voice=g), dtype=np.float32).reshape(-1)
            if y.size < sr0 * 0.3:
                raise ValueError("am thanh rong / qua ngan")
            if TOC_DO != 1.0:
                y = librosa.effects.time_stretch(y, rate=TOC_DO)
            y = trim(y, sr0)
            y = y / max(1e-6, float(np.max(np.abs(y)))) * 0.95
            wav = ra.with_suffix(".wav")
            sf.write(str(wav), y, sr0)
            subprocess.run([FF, "-loglevel", "error", "-y", "-i", str(wav), "-af", "loudnorm=I=-16:TP=-1.5", "-ar", "44100", "-b:a", "128k", str(ra)], check=True)
            wav.unlink()
            if not THU:
                fx.write(ra.name + "\n"); fx.flush()
            moi += 1
        except Exception as e:
            loi += 1
            ghi(f"  {ra.name} ({g}) loi: {str(e)[:150]}")
        k = moi + loi
        if k % 10 == 0 or k == len(con):
            el = time.time() - t0
            print(f"  {k}/{len(con)} cau · {el / 60:.1f} phut · con ~{el / max(k, 1) * (len(con) - k) / 60:.0f} phut", flush=True)
    fx.close()
    if THU:
        ghi(f"Nghe thu xong 5 cau (toc do {TOC_DO}). Chua danh dau xong: lan chay du se lam lai 5 cau nay."); return 1 if loi else 0
    BANG_GIONG.parent.mkdir(parents=True, exist_ok=True)
    with open(BANG_GIONG, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f); w.writerow(["ten_tep", "giong", "cau_tieng_viet"]); w.writerows(ds_giong)
    ghi(f"XONG: moi {moi}, loi {loi}." + (" Bam lai .bat de lam tiep cac cau loi." if loi else ""))
    return 1 if loi else 0

if __name__ == "__main__":
    sys.exit(main())
