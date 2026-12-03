// Tay Khong Edit, ban thu 03/12/2026.
// Webcam -> MediaPipe (21 diem khop ban tay + ten dong tac) -> 5 thao tac dung phim tren mot video.
// Dong thoi gian chay theo kieu phan mem dung phim: SEQUENCE la mot day clip xep sat nhau, moi clip
// la mot khuc [a, b] cua file nguon. Cat = tach clip. Bo clip = cac clip sau don len (ripple delete).
// Tat ca chi nam trong bo nho cua trang. Khong ghi file, khong gui gi ra ngoai.

const CDN = "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";
const MODEL = "https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task";

// Nguong dong tac. CHUA chinh tren ban tay that (03/12): day la so khoi diem.
const GIU_MS = 350;          // giu dong tac bao lau thi an
const NHAP_NHAY_MS = 140;    // mat dong tac ngan hon muc nay thi coi nhu van dang giu
const NGHI_SAU_TUA_MS = 300; // vua tha tay tua xong thi cho mot nhip moi nhan dong tac khac
const CHUM_VAO = 0.30;       // khoang cach ngon cai - ngon tro / co ban tay, nho hon la "chum"
const CHUM_RA = 0.45;        // lon hon la "tha"
const TUA_GIAY = 20;         // keo het be ngang khung hinh = tua bay nhieu giay
const RE_VAO_MS = 200;       // gio mot ngon bao lau thi bat dau re (de ngon tro len truoc ngon giua khi lam "hai ngon" khong bi tinh)
const RE_TRAI = 0.15, RE_PHAI = 0.85; // ngon tay o 15% -> 85% be ngang hinh camera = dau -> cuoi dong thoi gian
const DIEM_TOI_THIEU = 0.5;
const EPS = 0.04;
const FPS = 30;              // chi dung de HIEN ma gio gio:phut:giay:khung (chua doc fps that cua file)
const DINH_MOI_GIAY = 100;   // do min cua song am
const SONG_TOI_DA_GIAY = 600, SONG_TOI_DA_BYTE = 250e6; // video dai / nang hon thi khong ve song am (ton RAM)

const $ = (id) => document.getElementById(id);
const phim = $("phim"), cam = $("cam"), ve = $("ve"), man = $("man");
const thanh = $("thanh"), rahV1 = $("rah-v1"), lopA1 = $("lop-a1"), dauPhat = $("dau-phat");

// ---------- Sequence ----------
const S = { clips: [], history: [] };
let ci = 0;                 // clip dang nam duoi dau phat
let tenTep = "mau.mp4", coTep = 0;
const dai = () => (Number.isFinite(phim.duration) ? phim.duration : 0);   // do dai file nguon
const seq = () => S.clips.reduce((s, c) => s + (c.b - c.a), 0);            // do dai sequence
const kep = (v, a, b) => Math.min(b, Math.max(a, v));
const dauClip = (i) => { let s = 0; for (let k = 0; k < i; k++) s += S.clips[k].b - S.clips[k].a; return s; };

function tc(t) {
  const f = Math.max(0, Math.round(t * FPS)), p = (n) => String(n).padStart(2, "0");
  return p(Math.floor(f / (3600 * FPS))) + ":" + p(Math.floor(f / (60 * FPS)) % 60) + ":" + p(Math.floor(f / FPS) % 60) + ":" + p(f % FPS);
}
// vi tri sequence -> (clip thu may, giay nao trong file nguon)
function tim(P) {
  let acc = 0;
  for (let i = 0; i < S.clips.length; i++) {
    const len = S.clips[i].b - S.clips[i].a;
    if (P < acc + len) return { i, s: S.clips[i].a + (P - acc) };
    acc += len;
  }
  const i = S.clips.length - 1;
  return { i: Math.max(0, i), s: i >= 0 ? Math.max(S.clips[i].a, S.clips[i].b - 0.001) : 0 };
}
// dau phat dang o dau tren sequence
function viTri() {
  if (dichTua !== null) return dichTua;
  const c = S.clips[ci];
  return c ? dauClip(ci) + kep(phim.currentTime - c.a, 0, c.b - c.a) : 0;
}

// ---------- Tua: dat dich, chi seek khi lan seek truoc da xong ----------
let dichTua = null, dichNguon = null;
function tuaToi(P) {
  dichTua = kep(P, 0, seq());
  const m = tim(dichTua);
  ci = m.i; dichNguon = m.s;
  if (!phim.seeking) phim.currentTime = dichNguon;
}
phim.addEventListener("seeked", () => {
  if (dichNguon !== null && Math.abs(phim.currentTime - dichNguon) > 1 / 120) phim.currentTime = dichNguon;
  else if (!G.dangChum && !G.dangRe) { dichTua = null; dichNguon = null; }
  veDauPhat();
});

// ---------- 4 thao tac roi rac ----------
function chup() {
  S.history.push(JSON.stringify({ c: S.clips, p: viTri() }));
  if (S.history.length > 300) S.history.shift();
}
function phatDung() {
  if (phim.paused) {
    if (viTri() >= seq() - EPS) tuaToi(0);
    phim.play().catch(() => {});
    bao("▶", "Phát");
  } else {
    phim.pause();
    bao("⏸", "Dừng");
  }
}
function cat() {
  const c = S.clips[ci];
  if (!c) return;
  const P = viTri(), s = c.a + (P - dauClip(ci));
  if (s - c.a < EPS || c.b - s < EPS) { bao("✂️", "Chỗ này đã có nhát cắt", true); return; }
  chup();
  S.clips.splice(ci, 1, { a: c.a, b: s }, { a: s, b: c.b });
  ci += 1;                        // dau phat nam o dau clip ben phai, nhu khi cat trong phan mem dung
  bao("✂️", "Cắt tại " + tc(P));
  veDongTG();
}
function boDoan() {
  if (S.clips.length <= 1) { bao("🗑", "Chỉ còn một clip, không bỏ được", true); return; }
  chup();
  const P0 = dauClip(ci), bo = S.clips.splice(ci, 1)[0];
  bao("🗑", "Bỏ " + tc(bo.b - bo.a) + ", clip sau dồn lên");
  ci = Math.min(ci, S.clips.length - 1);
  veDongTG();
  tuaToi(P0);
}
function layLai() {
  if (!S.history.length) { bao("↩", "Không còn gì để lấy lại", true); return; }
  const s = JSON.parse(S.history.pop());
  S.clips = s.c;
  bao("↩", "Đã lấy lại một bước");
  veDongTG();
  tuaToi(s.p);
}
const HANH = { phat: phatDung, cat, bo: boDoan, lai: layLai };

// ---------- Doc dong tac ----------
const G = {
  pose: "khong", dangChum: false, chum: null, x: null, nghiToi: 0,
  dangRe: false, reTu: null, reCuoi: 0, xRe: 0,
  giu: { pose: null, tu: 0, cuoi: 0, daNo: false },
};
const TEN = { Closed_Fist: "phat", Victory: "cat", Thumb_Down: "bo", Thumb_Up: "lai" };
const NHAN = {
  phat: "✊ Nắm tay", tua: "👌 Đang tua", re: "☝️ Đang rê", cat: "✌️ Hai ngón", bo: "👎 Ngón cái xuống",
  lai: "👍 Ngón cái lên", nghi: "✋ Thấy tay, đang nghỉ", khong: "Chưa thấy bàn tay",
};

function thaTua(luc) {
  if (!G.dangChum) return;
  G.dangChum = false; G.chum = null; G.x = null;
  G.nghiToi = luc + NGHI_SAU_TUA_MS;
  if (!phim.seeking) { dichTua = null; dichNguon = null; }
}
function thaRe(luc) {
  G.reTu = null;
  if (!G.dangRe) return;
  G.dangRe = false;
  G.nghiToi = luc + NGHI_SAU_TUA_MS;
  if (!phim.seeking) { dichTua = null; dichNguon = null; }
}

// res: ket qua cua MediaPipe GestureRecognizer. luc: mili giay. tiLe: rong / cao cua hinh camera.
function xuLy(res, luc, tiLe = 16 / 9) {
  const lm = res && res.landmarks && res.landmarks[0];
  if (!lm) { thaTua(luc); thaRe(luc); datPose("khong", luc); return; }

  const kc = (a, b) => Math.hypot((lm[a].x - lm[b].x) * tiLe, lm[a].y - lm[b].y);
  const co = kc(0, 9) || 1e-6;               // co tay -> goc ngon giua = co ban tay
  const chum = kc(4, 8) / co;                // dau ngon cai <-> dau ngon tro
  const duoi = (dau, khop) => kc(dau, 0) > kc(khop, 0) * 1.08;
  const baNgonXoe = duoi(12, 10) && (duoi(16, 14) || duoi(20, 18));

  // Mot ngon: ngon tro duoi, ba ngon kia co. Khac "hai ngon" o cho ngon giua phai co.
  const motNgon = duoi(8, 6) && !duoi(12, 10) && !duoi(16, 14) && !duoi(20, 18);

  if (!G.dangChum && !G.dangRe) {
    if (chum < CHUM_VAO && baNgonXoe) {
      G.dangChum = true;
      G.x = 1 - (lm[4].x + lm[8].x) / 2;       // hinh camera lat guong
      G.chum = { x0: G.x, P0: viTri() };
      if (!phim.paused) phim.pause();
    }
  } else if (chum > CHUM_RA) {
    thaTua(luc);
  }

  if (G.dangChum) {
    const x = 1 - (lm[4].x + lm[8].x) / 2;
    G.x += 0.5 * (x - G.x);                    // lam muot rung tay
    tuaToi(G.chum.P0 + (G.x - G.chum.x0) * TUA_GIAY);
    datPose("tua", luc);
    return;
  }

  // Re bang mot ngon: chi dau toi do tren CA dong thoi gian (tuyet doi), khac voi chum ngon la tua tung chut (tuong doi)
  const xNgon = 1 - lm[8].x;                   // lat guong
  if (motNgon) { if (G.reTu === null) G.reTu = luc; G.reCuoi = luc; }
  else if (!G.dangRe || luc - G.reCuoi > NHAP_NHAY_MS) thaRe(luc);
  if (!G.dangRe && motNgon && luc - G.reTu >= RE_VAO_MS) {
    G.dangRe = true; G.xRe = xNgon;
    if (!phim.paused) phim.pause();
  }
  if (G.dangRe) {
    if (motNgon) {
      G.xRe += 0.35 * (xNgon - G.xRe);         // lam muot manh hon vi ca dong thoi gian nam trong mot tam tay
      tuaToi(kep((G.xRe - RE_TRAI) / (RE_PHAI - RE_TRAI), 0, 1) * dai());
    }
    datPose("re", luc);
    return;
  }

  let pose = "nghi";
  const g = res.gestures && res.gestures[0] && res.gestures[0][0];
  if (g && g.score >= DIEM_TOI_THIEU && TEN[g.categoryName] && luc >= G.nghiToi) pose = TEN[g.categoryName];
  datPose(pose, luc);
}

function datPose(pose, luc) {
  G.pose = pose;
  const h = G.giu, roi = HANH[pose] ? pose : null;
  if (roi && roi === h.pose) {
    h.cuoi = luc;
    if (!h.daNo && luc - h.tu >= GIU_MS) { h.daNo = true; HANH[roi](); }
  } else if (h.pose === null || luc - h.cuoi > NHAP_NHAY_MS) {
    G.giu = { pose: roi, tu: luc, cuoi: luc, daNo: false };
  }
  veBang(luc);
}

// ---------- Ve bang dong tac ----------
const hang = {};
document.querySelectorAll("#bang li").forEach((li) => { hang[li.dataset.pose] = li; });
function veBang(luc) {
  const h = G.giu;
  for (const k in hang) {
    const li = hang[k];
    let p = 0, dang = false, no = false;
    if ((k === "tua" || k === "re") && G.pose === k) { p = 1; dang = true; no = true; }
    else if (k === h.pose) { p = h.daNo ? 1 : kep((luc - h.tu) / GIU_MS, 0, 1); dang = true; no = h.daNo; }
    else if (k === "nghi" && G.pose === "nghi" && !h.pose) { dang = true; }
    li.style.setProperty("--p", p.toFixed(3));
    li.classList.toggle("dang", dang);
    li.classList.toggle("no", no);
  }
  const thay = $("thay");
  if (!thay.hidden) thay.textContent = NHAN[G.giu.pose && G.pose !== "tua" && G.pose !== "re" ? G.giu.pose : G.pose] || NHAN.khong;
}

// ---------- Ve dong thoi gian ----------
const sach = (s) => s.replace(/[&<>"]/g, (k) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[k]));
const khoaAnh = (t) => t.toFixed(1);
let ciDaVe = -1;

function veDongTG() {
  const d = dai();
  if (!d) return;
  const pc = (t) => (t / d * 100).toFixed(4) + "%";
  const ten = sach(tenTep);
  let acc = 0, v = "", a = "";
  S.clips.forEach((c, i) => {
    const len = c.b - c.a, st = `left:${pc(acc)};width:${pc(len)}`;
    v += `<div class="clip v" data-i="${i}" data-anh="${khoaAnh(c.a)}" style="${st}"><span>${ten}</span></div>`;
    a += `<div class="clip a" data-i="${i}" style="${st}"><span>${ten}</span></div>`;
    acc += len;
  });
  rahV1.innerHTML = v; lopA1.innerHTML = a;
  const n = S.clips.length;
  $("tom").textContent = n + " clip · sequence " + tc(acc) + (acc < d - EPS ? " (gốc " + tc(d) + ")" : "");
  ciDaVe = -1;
  veThuoc(); veSong(); ganAnh(); veDauPhat();
}

function veThuoc() {
  const d = dai(), w = thanh.clientWidth;
  if (!d || !w) return;
  const buoc = [1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600].find((b) => b / d * w >= 96) || 3600;
  let h = "";
  for (let t = 0; t < d; t += buoc) h += `<span style="left:${(t / d * 100).toFixed(4)}%">${tc(t)}</span>`;
  $("thuoc").innerHTML = h;
}

function veDauPhat() {
  const d = dai();
  if (!d) return;
  const P = viTri();
  dauPhat.style.left = (P / d * 100).toFixed(4) + "%";
  $("gio").textContent = tc(P);
  thanh.setAttribute("aria-valuenow", Math.round(P / d * 100));
  if (ci !== ciDaVe) {
    ciDaVe = ci;
    thanh.querySelectorAll(".clip.duoi-dau").forEach((el) => el.classList.remove("duoi-dau"));
    thanh.querySelectorAll(`.clip[data-i="${ci}"]`).forEach((el) => el.classList.add("duoi-dau"));
  }
}

// Song am cua track A1: ve theo tung clip, lay dung khuc nguon cua clip do
let dinh = null, lanSong = 0;
function veSong() {
  const cv = $("song"), r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
  const W = Math.max(1, Math.round(r.width * dpr)), H = Math.max(1, Math.round(r.height * dpr));
  if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
  const g = cv.getContext("2d");
  g.clearRect(0, 0, W, H);
  const d = dai();
  if (!d) return;
  g.fillStyle = "rgba(170, 245, 205, 0.92)";
  const giua = H * 0.6, bien = H * 0.3;
  let acc = 0;
  for (const c of S.clips) {
    const x0 = Math.round(acc / d * W), x1 = Math.round((acc + c.b - c.a) / d * W);
    for (let x = x0 + 1; x < x1 - 1; x++) {
      let m = 0;
      if (dinh) {
        const t0 = c.a + (x - x0) / W * d;
        const i0 = Math.floor(t0 * DINH_MOI_GIAY), i1 = Math.max(i0 + 1, Math.floor((t0 + d / W) * DINH_MOI_GIAY));
        for (let i = i0; i < i1 && i < dinh.length; i++) if (dinh[i] > m) m = dinh[i];
      }
      const h = Math.max(dpr * 0.5, m * bien);
      g.fillRect(x, giua - h, 1, h * 2);
    }
    acc += c.b - c.a;
  }
}
async function taiSong() {
  dinh = null;
  const lan = ++lanSong, src = phim.currentSrc;
  if (!src || dai() > SONG_TOI_DA_GIAY || coTep > SONG_TOI_DA_BYTE) return;
  try {
    const buf = await (await fetch(src)).arrayBuffer();
    if (lan !== lanSong || buf.byteLength > SONG_TOI_DA_BYTE) return;
    const AC = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    const au = await new AC(1, 1, 44100).decodeAudioData(buf);
    if (lan !== lanSong) return;
    const ch = au.getChannelData(0), n = Math.ceil(au.duration * DINH_MOI_GIAY), buoc = au.sampleRate / DINH_MOI_GIAY;
    const p = new Float32Array(n);
    let max = 1e-6;
    for (let i = 0; i < n; i++) {
      let m = 0;
      const e = Math.min(ch.length, Math.floor((i + 1) * buoc));
      for (let j = Math.floor(i * buoc); j < e; j += 4) { const v = Math.abs(ch[j]); if (v > m) m = v; }
      p[i] = m; if (m > max) max = m;
    }
    for (let i = 0; i < n; i++) p[i] /= max;
    dinh = p;
    veSong();
  } catch (e) { /* file khong co tieng hoac trinh duyet khong giai ma duoc: de duong phang */ }
}

// Anh dau clip tren track V1: mot video phu tua toi dau tung clip roi chup lai
const anhNho = new Map(), hangAnh = new Set();
let phimPhu = null, dangChup = false, lanAnh = 0;
function ganAnh() {
  rahV1.querySelectorAll(".clip.v").forEach((el) => {
    if (el.offsetWidth < 40) return;
    const k = el.dataset.anh, u = anhNho.get(k);
    if (u) el.style.backgroundImage = `url(${u})`;
    else hangAnh.add(k);
  });
  if (hangAnh.size && !dangChup) chupAnh();
}
async function chupAnh() {
  if (!phimPhu) return;
  dangChup = true;
  const lan = lanAnh, cv = document.createElement("canvas");
  try {
    if (phimPhu.readyState < 1) await new Promise((r) => phimPhu.addEventListener("loadedmetadata", r, { once: true }));
    cv.height = 96; cv.width = Math.max(16, Math.round(96 * phimPhu.videoWidth / (phimPhu.videoHeight || 1)));
    while (hangAnh.size && lan === lanAnh) {
      const k = hangAnh.values().next().value;
      hangAnh.delete(k);
      if (anhNho.has(k)) continue;
      await new Promise((r) => {
        const het = setTimeout(r, 2500);
        phimPhu.addEventListener("seeked", () => { clearTimeout(het); r(); }, { once: true });
        phimPhu.currentTime = Math.min(Math.max(0, dai() - 0.05), Number(k) + 0.02);
      });
      if (lan !== lanAnh) break;
      cv.getContext("2d").drawImage(phimPhu, 0, 0, cv.width, cv.height);
      const u = cv.toDataURL("image/jpeg", 0.6);
      if (anhNho.size > 400) anhNho.clear();
      anhNho.set(k, u);
      rahV1.querySelectorAll(`.clip.v[data-anh="${k}"]`).forEach((el) => { el.style.backgroundImage = `url(${u})`; });
    }
  } catch (e) { console.error(e); }
  dangChup = false;
  if (hangAnh.size && lan === lanAnh) chupAnh();
}

let henBao = 0;
function bao(hinh, chu, loi) {
  const el = $("bao");
  $("bao-hinh").textContent = hinh;
  $("bao-chu").textContent = chu;
  el.classList.toggle("loi", !!loi);
  el.classList.add("hien");
  clearTimeout(henBao);
  henBao = setTimeout(() => el.classList.remove("hien"), 900);
}

// ---------- Nhip phat: het clip thi sang clip ke; hai clip khong lien nhau trong nguon thi nhay ----------
function nhip() {
  const c = S.clips[ci];
  if (c && !phim.paused && dichTua === null && phim.currentTime >= c.b - 0.004) {
    const n = S.clips[ci + 1];
    if (!n) phim.pause();
    else { ci += 1; if (Math.abs(n.a - c.b) > 1e-3) phim.currentTime = n.a; }
  }
  veDauPhat();
}
phim.addEventListener("timeupdate", nhip);
phim.addEventListener("ended", veDauPhat);
function khoiTaoPhim() {
  S.clips = [{ a: 0, b: dai() }]; S.history = []; ci = 0; dichTua = null; dichNguon = null;
  anhNho.clear(); hangAnh.clear(); lanAnh++;
  phimPhu = document.createElement("video");
  phimPhu.muted = true; phimPhu.preload = "auto"; phimPhu.src = phim.currentSrc;
  $("ten-seq").textContent = "Sequence 01 · " + tenTep;
  veDongTG();
  taiSong();
}
phim.addEventListener("loadedmetadata", khoiTaoPhim);
if (phim.readyState >= 1) khoiTaoPhim();   // file da doc xong phan dau truoc khi script nay chay
(function vongVe() { nhip(); requestAnimationFrame(vongVe); })();
new ResizeObserver(() => { veThuoc(); veSong(); ganAnh(); }).observe(thanh);

// ---------- Chuot va ban phim (duong du phong, cung la duong de kiem logic) ----------
function tuChuot(e) {
  const r = thanh.getBoundingClientRect();
  tuaToi(kep((e.clientX - r.left) / r.width, 0, 1) * dai());
  veDauPhat();
}
thanh.addEventListener("pointerdown", (e) => { thanh.setPointerCapture(e.pointerId); tuChuot(e); });
thanh.addEventListener("pointermove", (e) => { if (e.buttons & 1) tuChuot(e); });

document.addEventListener("keydown", (e) => {
  if (e.target instanceof HTMLButtonElement && (e.code === "Space" || e.code === "Enter")) return;
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  const buoc = e.shiftKey ? 1 / FPS : 1;
  if (e.code === "Space") phatDung();
  else if (e.code === "ArrowLeft") { tuaToi(viTri() - buoc); veDauPhat(); }
  else if (e.code === "ArrowRight") { tuaToi(viTri() + buoc); veDauPhat(); }
  else if (e.code === "KeyC") cat();
  else if (e.code === "KeyX") boDoan();
  else if (e.code === "KeyZ") layLai();
  else return;
  e.preventDefault();
});

// ---------- Doi video ----------
let urlCu = null;
function moTep(f) {
  if (!f || !f.type.startsWith("video/")) { bao("⚠️", "File này không phải video", true); return; }
  if (urlCu) URL.revokeObjectURL(urlCu);
  urlCu = URL.createObjectURL(f);
  tenTep = f.name; coTep = f.size;
  phim.src = urlCu;
}
$("chon").addEventListener("click", () => $("tep").click());
$("tep").addEventListener("change", (e) => moTep(e.target.files[0]));
man.addEventListener("dragover", (e) => { e.preventDefault(); man.classList.add("keo-vao"); });
man.addEventListener("dragleave", () => man.classList.remove("keo-vao"));
man.addEventListener("drop", (e) => { e.preventDefault(); man.classList.remove("keo-vao"); moTep(e.dataTransfer.files[0]); });

// ---------- Bo nhan dien + camera ----------
let boNhan = null, kieuChay = "";
function trangThai(chu, mau) { $("chu-trang-thai").textContent = chu; $("den").dataset.mau = mau || ""; }

async function taiBoNhan() {
  try {
    const { GestureRecognizer, FilesetResolver } = await import(CDN + "/vision_bundle.mjs");
    const tep = await FilesetResolver.forVisionTasks(CDN + "/wasm");
    const tao = (delegate) => GestureRecognizer.createFromOptions(tep, {
      baseOptions: { modelAssetPath: MODEL, delegate }, runningMode: "VIDEO", numHands: 1,
    });
    try { boNhan = await tao("GPU"); kieuChay = "GPU"; }
    catch (e) { boNhan = await tao("CPU"); kieuChay = "CPU"; }
    trangThai(cam.srcObject ? "Sẵn sàng, giơ tay lên" : "Bộ nhận diện đã sẵn sàng, bấm Bật camera", cam.srcObject ? "xanh" : "cam");
  } catch (e) {
    console.error(e);
    trangThai("Không tải được bộ nhận diện (cần Internet lần đầu). Bàn phím vẫn dùng được.", "do");
  }
}

async function batCamera() {
  const nut = $("bat-cam");
  nut.disabled = true; nut.textContent = "Đang mở camera…";
  try {
    const luong = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: "user" }, audio: false });
    cam.srcObject = luong;
    await cam.play();
    ve.width = cam.videoWidth; ve.height = cam.videoHeight;
    document.querySelector(".o-cam").style.setProperty("--ti-le-cam", cam.videoWidth + " / " + cam.videoHeight);
    $("cho").hidden = true; $("thay").hidden = false;
    trangThai(boNhan ? "Sẵn sàng, giơ tay lên" : "Đang tải bộ nhận diện bàn tay…", boNhan ? "xanh" : "");
    requestAnimationFrame(vongCam);
  } catch (e) {
    console.error(e);
    nut.disabled = false; nut.textContent = "Bật camera";
    trangThai("Không mở được camera: trình duyệt chưa được cấp quyền", "do");
  }
}
$("bat-cam").addEventListener("click", batCamera);
// Da cho quyen camera tu lan truoc thi tu bat, khoi bam lai sau moi lan tai trang
if (navigator.permissions && navigator.permissions.query) {
  navigator.permissions.query({ name: "camera" }).then((q) => { if (q.state === "granted" && !cam.srcObject) batCamera(); }).catch(() => {});
}

// O camera to (chia doi man hinh voi video) hoac nho (cot ben phai). Mac dinh: to. Nho lai lua chon.
const khungChinh = $("khung-chinh"), nutCo = $("co-cam");
function datCoCam(to) {
  khungChinh.classList.toggle("cam-to", to);
  nutCo.textContent = to ? "Thu nhỏ camera" : "Phóng to camera";
  try { localStorage.setItem("tk-cam", to ? "to" : "nho"); } catch (e) {}
}
nutCo.addEventListener("click", () => datCoCam(!khungChinh.classList.contains("cam-to")));
let coLuu = null;
try { coLuu = localStorage.getItem("tk-cam"); } catch (e) {}
datCoCam(coLuu !== "nho");

const NOI = [[0,1],[1,2],[2,3],[3,4],[0,5],[5,6],[6,7],[7,8],[5,9],[9,10],[10,11],[11,12],[9,13],[13,14],[14,15],[15,16],[13,17],[17,18],[18,19],[19,20],[0,17]];
function veTay(res) {
  const c = ve.getContext("2d"), w = ve.width, h = ve.height, k = w / 640;
  c.clearRect(0, 0, w, h);
  const lm = res.landmarks && res.landmarks[0];
  if (!lm) return;
  c.lineWidth = 3 * k; c.strokeStyle = "rgba(255,255,255,0.85)";
  c.beginPath();
  for (const [a, b] of NOI) { c.moveTo(lm[a].x * w, lm[a].y * h); c.lineTo(lm[b].x * w, lm[b].y * h); }
  c.stroke();
  c.fillStyle = "#ffffff";
  for (const p of lm) { c.beginPath(); c.arc(p.x * w, p.y * h, 4 * k, 0, 6.2832); c.fill(); }
  // day noi ngon cai - ngon tro: cam khi dang chum
  c.lineWidth = 5 * k; c.strokeStyle = G.dangChum ? "#ff7a33" : "rgba(255,122,51,0.45)";
  c.beginPath(); c.moveTo(lm[4].x * w, lm[4].y * h); c.lineTo(lm[8].x * w, lm[8].y * h); c.stroke();
  // dang re: cham cam to o dau ngon tro + vach doc, de thay minh dang chi vao dau
  if (G.dangRe) {
    c.fillStyle = "#ff7a33"; c.beginPath(); c.arc(lm[8].x * w, lm[8].y * h, 11 * k, 0, 6.2832); c.fill();
    c.fillRect(lm[8].x * w - k, 0, 2 * k, h);
    // hai vach mo: vung tay tuong ung dau va cuoi dong thoi gian
    c.fillStyle = "rgba(255,255,255,0.35)";
    c.fillRect((1 - RE_TRAI) * w - k, 0, 2 * k, h); c.fillRect((1 - RE_PHAI) * w - k, 0, 2 * k, h);
  }
}

let tCamCu = -1, msTB = 0, dem = 0, mocDem = performance.now();
function vongCam() {
  if (boNhan && cam.readyState >= 2 && cam.currentTime !== tCamCu) {
    tCamCu = cam.currentTime;
    const t0 = performance.now();
    let res = null;
    try { res = boNhan.recognizeForVideo(cam, t0); } catch (e) { console.error(e); }
    const ms = performance.now() - t0;
    if (res) {
      msTB = msTB ? msTB + 0.1 * (ms - msTB) : ms; dem++;
      xuLy(res, t0, cam.videoWidth / cam.videoHeight);
      veTay(res);
    }
    if (t0 - mocDem >= 500) {
      $("so-do").textContent = "nhận diện " + msTB.toFixed(0) + " ms · " + Math.round(dem * 1000 / (t0 - mocDem)) + " lần/giây · " + kieuChay;
      dem = 0; mocDem = t0;
    }
  }
  requestAnimationFrame(vongCam);
}

taiBoNhan();

// Cua de do tu ben ngoai (bai kiem dua ket qua gia vao xuLy)
window.TK = {
  S, G, xuLy, HANH, phim, tuaToi, dai, seq, viTri, tc, veDongTG,
  get ci() { return ci; }, get boNhan() { return boNhan; }, get kieuChay() { return kieuChay; },
  get dichTua() { return dichTua; }, get dinh() { return dinh; }, get soAnh() { return anhNho.size; },
};
