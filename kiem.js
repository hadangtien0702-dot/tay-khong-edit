// Bai do cho Tay Khong Edit. Chay trong bang dieu khien cua trang dang mo:
//   (await import("./kiem.js?v=" + Date.now())).default().then(console.log)
// Dua BAN TAY GIA (21 diem tu dat) vao TK.xuLy nen chi kiem duoc LUAT cua trang
// (giu bao lau thi an, tua bao nhieu giay, cat / bo clip / lay lai, phat qua cho noi),
// KHONG kiem duoc viec camera co nhan dung ban tay that hay khong.
export default async function kiem() {
  const TK = window.TK;
  const out = [];
  const ok = (ten, dat, them) => out.push((dat ? "DAT   " : "TRUOT ") + ten + (them !== undefined ? "  [" + them + "]" : ""));
  const { S, G, phim } = TK;
  // ba: ba ngon giua / ap ut / ut xoe. mot: chi ngon tro duoi. hai: ngon tro + ngon giua duoi.
  function tay({ cx = 0.5, chum = false, ten = "None", diem = 0.9, ba = true, mot = false, hai = false } = {}) {
    if (mot || hai) ba = false;
    const lm = Array.from({ length: 21 }, () => ({ x: cx, y: 0.7, z: 0 }));
    lm[0] = { x: cx, y: 0.8 }; lm[9] = { x: cx, y: 0.6 };
    lm[6] = { x: cx - 0.05, y: 0.5 };
    lm[10] = { x: cx, y: 0.5 }; lm[12] = ba || hai ? { x: cx, y: 0.35 } : { x: cx, y: 0.62 };
    lm[14] = { x: cx + 0.04, y: 0.52 }; lm[16] = ba ? { x: cx + 0.04, y: 0.38 } : { x: cx + 0.04, y: 0.64 };
    lm[18] = { x: cx + 0.08, y: 0.56 }; lm[20] = ba ? { x: cx + 0.08, y: 0.45 } : { x: cx + 0.08, y: 0.66 };
    if (chum) { lm[4] = { x: cx - 0.06, y: 0.55 }; lm[8] = { x: cx - 0.05, y: 0.55 }; }
    else { lm[4] = { x: cx - 0.15, y: 0.6 }; lm[8] = ba || mot || hai ? { x: cx - 0.05, y: 0.35 } : { x: cx - 0.05, y: 0.6 }; }
    return { landmarks: [lm], gestures: [[{ categoryName: ten, score: diem }]] };
  }
  // mot ngon, dau ngon tro nam o vi tri X (0..1) tren hinh camera DA lat guong
  const mot = (X) => tay({ mot: true, cx: 1.05 - X });
  const KHONG = { landmarks: [], gestures: [] };
  let T = performance.now() + 100000;
  const chay = (res, ms) => { for (let i = 0; i < Math.round(ms / 33); i++) { T += 33; TK.xuLy(res, T, 1); } };
  // KHONG dung setTimeout de cho: khi cua so khong o phia truoc, trinh duyet ham setTimeout con 1 nhip moi giay
  // (do 03/12: 10 lan cho 40 ms mat 9,5 giay) -> bai do cham gap 25 lan va cac mau lay khi phat bi thua, ra ket qua sai.
  // MessageChannel khong bi ham.
  const ngu = (ms) => new Promise((r) => {
    const het = performance.now() + ms, ch = new MessageChannel();
    ch.port1.onmessage = () => { if (performance.now() >= het) { ch.port1.close(); r(); } else ch.port2.postMessage(0); };
    ch.port2.postMessage(0);
  });
  // Trinh duyet dat dau phat theo luoi thoi gian cua file: xin 10 thi ra 9,999996. So sanh trong 1 mili giay (hoac dung sai dua vao).
  const gan = (a, b, ds = 1e-3) => Math.abs(a - b) < ds;
  const choYen = async () => { for (let i = 0; i < 60 && (phim.seeking || TK.dichTua !== null); i++) await ngu(50); };
  const toiP = async (P) => { TK.tuaToi(P); await ngu(30); await choYen(); };
  const datLai = async () => { phim.pause(); S.clips = [{ a: 0, b: TK.dai() }]; S.history.length = 0; TK.veDongTG(); await toiP(0); };
  const d0 = TK.dai();

  ok("0  video tua duoc toi het (may chu tra tung khuc)", phim.seekable.length === 1 && gan(phim.seekable.end(0), d0, 0.1), phim.seekable.length ? phim.seekable.end(0).toFixed(2) + " / " + d0.toFixed(2) : "rong");
  await datLai();

  // --- A. Luat giu / an mot lan (thay 4 thao tac bang bo dem) ---
  const goc = { ...TK.HANH }; const dem = { phat: 0, cat: 0, bo: 0, lai: 0 };
  for (const k in dem) TK.HANH[k] = () => { dem[k]++; };
  try {
    chay(KHONG, 300);
    chay(tay({ ten: "Closed_Fist" }), 300); ok("A1 nam tay 300 ms: chua an", dem.phat === 0, dem.phat);
    chay(tay({ ten: "Closed_Fist" }), 100); ok("A2 nam tay 400 ms: an 1 lan", dem.phat === 1, dem.phat);
    chay(tay({ ten: "Closed_Fist" }), 2000); ok("A3 giu them 2 giay: van 1 lan", dem.phat === 1, dem.phat);
    chay(tay({ ten: "Open_Palm" }), 250); chay(tay({ ten: "Closed_Fist" }), 400); ok("A4 xoe roi nam lai: thanh 2 lan", dem.phat === 2, dem.phat);
    chay(tay({ ten: "Open_Palm" }), 300);
    chay(tay({ ten: "Victory" }), 200); chay(tay({ ten: "None" }), 66); chay(tay({ ten: "Victory" }), 200); ok("A5 hai ngon, nhap nhay 66 ms o giua: van an 1 lan", dem.cat === 1, dem.cat);
    chay(tay({ ten: "Open_Palm" }), 300);
    chay(tay({ ten: "Thumb_Down", diem: 0.4 }), 1000); ok("A6 doi chung: diem 0,4 giu 1 giay: KHONG an", dem.bo === 0, dem.bo);
    chay(tay({ ten: "Thumb_Up" }), 200); chay(tay({ ten: "Open_Palm" }), 300); ok("A7 doi chung: lo tay 200 ms: KHONG an", dem.lai === 0, dem.lai);
    chay(tay({ ten: "Open_Palm" }), 3000); ok("A8 doi chung: xoe tay 3 giay: khong thao tac nao", JSON.stringify(dem) === '{"phat":2,"cat":1,"bo":0,"lai":0}', JSON.stringify(dem));

    // --- B. Tua bang chum ngon ---
    await toiP(10);
    chay(tay({ chum: true, cx: 0.5 }), 100);
    ok("B1 chum ngon, 3 ngon kia xoe: vao che do tua", G.dangChum === true && G.pose === "tua");
    for (let i = 1; i <= 10; i++) { T += 33; TK.xuLy(tay({ chum: true, cx: 0.5 - i * 0.01 }), T, 1); }
    chay(tay({ chum: true, cx: 0.4 }), 500);
    ok("B2 keo tay sang phai 10% khung: dich = 12,00 giay", gan(TK.dichTua, 12, 0.02), TK.dichTua !== null && TK.dichTua.toFixed(3));
    for (let i = 0; i < 40 && (phim.seeking || !gan(phim.currentTime, TK.dichTua, 0.01)); i++) await ngu(50);
    ok("B2b video THAT da dung o 12,00 giay", gan(phim.currentTime, 12, 0.05), phim.currentTime.toFixed(3));
    chay(tay({ chum: true, cx: 0.6 }), 600);
    ok("B3 keo nguoc sang trai 20%: dich = 8,00 giay", gan(TK.dichTua, 8, 0.02), TK.dichTua !== null && TK.dichTua.toFixed(3));
    chay(tay({ chum: true, cx: 0.99 }), 900);
    ok("B4 keo qua dau phim: kep o 0, khong am", TK.dichTua !== null && TK.dichTua >= 0 && TK.dichTua < 0.3, TK.dichTua !== null && TK.dichTua.toFixed(3));
    chay(tay({ chum: false, ten: "Open_Palm", cx: 0.99 }), 66);
    ok("B5 tha ngon: thoat tua", G.dangChum === false);
    const c0 = dem.cat;
    chay(tay({ ten: "Victory" }), 500); ok("B6 hai ngon ngay sau khi tha, 500 ms: chua an (nhip nghi 300 ms)", dem.cat === c0, dem.cat - c0);
    chay(tay({ ten: "Victory" }), 250); ok("B7 giu tiep toi 750 ms: an", dem.cat === c0 + 1, dem.cat - c0);
    chay(tay({ ten: "Open_Palm" }), 300);
    chay(tay({ chum: true, ba: false, ten: "Closed_Fist" }), 200);
    ok("B8 doi chung: nam tay (ngon cai sat ngon tro, 3 ngon co): KHONG vao tua", G.dangChum === false);
    chay(tay({ ten: "Open_Palm" }), 300);
    chay(tay({ chum: true }), 100); const dangTua = G.dangChum; chay(KHONG, 66);
    ok("B9 mat tay giua luc tua: tu tha", dangTua === true && G.dangChum === false);

    // --- H. Re bang mot ngon (chi dau toi do tren ca dong thoi gian) ---
    chay(tay({ ten: "Open_Palm" }), 400); await toiP(5);
    const d1 = JSON.stringify(dem);
    chay(mot(0.5), 165); ok("H1 gio mot ngon 165 ms: chua re", G.dangRe === false);
    chay(mot(0.5), 100); ok("H2 qua 200 ms: vao che do re", G.dangRe === true && G.pose === "re");
    chay(mot(0.5), 500); ok("H3 ngon o giua hinh camera: dau phat toi giua dong thoi gian (30,00)", gan(TK.dichTua, 30, 0.05), TK.dichTua !== null && TK.dichTua.toFixed(3));
    for (let i = 0; i < 40 && (phim.seeking || !gan(phim.currentTime, TK.dichTua, 0.01)); i++) await ngu(50);
    ok("H3b video THAT da dung o giay 30", gan(phim.currentTime, 30, 0.05), phim.currentTime.toFixed(3));
    chay(mot(0.325), 700); ok("H4 ngon o 1/4 vung tay: 15,00 giay", gan(TK.dichTua, 15, 0.05), TK.dichTua !== null && TK.dichTua.toFixed(3));
    chay(mot(0.95), 900); ok("H5 ngon vuot vach phai: kep o cuoi (60,00)", gan(TK.dichTua, d0, 0.05), TK.dichTua !== null && TK.dichTua.toFixed(3));
    chay(mot(0.02), 900); ok("H6 ngon vuot vach trai: kep o 0", gan(TK.dichTua, 0, 0.05), TK.dichTua !== null && TK.dichTua.toFixed(3));
    chay(mot(0.5), 500); chay(tay({ ten: "Open_Palm" }), 66); chay(mot(0.5), 100);
    ok("H7 nhap nhay 66 ms giua luc re: van dang re", G.dangRe === true);
    chay(tay({ ten: "Open_Palm" }), 200); ok("H8 xoe tay: thoat re", G.dangRe === false);
    ok("H9 suot luc re: khong thao tac nao bi kich", JSON.stringify(dem) === d1, JSON.stringify(dem));
    chay(tay({ ten: "Open_Palm" }), 400);
    const c1 = dem.cat;
    chay(tay({ hai: true, ten: "Victory" }), 1000);
    ok("H10 doi chung: hai ngon (ngon giua cung duoi) giu 1 giay: KHONG vao re, va cat an dung 1 lan", G.dangRe === false && dem.cat === c1 + 1, "re=" + G.dangRe + ", cat +" + (dem.cat - c1));
    chay(tay({ ten: "Open_Palm" }), 300);
    chay(mot(0.5), 132); chay(tay({ hai: true, ten: "Victory" }), 600);
    ok("H11 doi chung: ngon tro len truoc 132 ms roi moi thanh hai ngon: KHONG bi tinh la re", G.dangRe === false && dem.cat === c1 + 2, "re=" + G.dangRe + ", cat +" + (dem.cat - c1));
    chay(tay({ ten: "Open_Palm" }), 300);
  } finally {
    Object.assign(TK.HANH, goc);
  }
  await choYen();

  // --- C. Cat / bo clip / lay lai tren sequence (kieu phan mem dung phim) ---
  await datLai();
  await toiP(10); TK.HANH.cat(); TK.HANH.cat();
  ok("C1 cat tai 10, cat lai cung cho: ra dung 2 clip", S.clips.length === 2 && gan(S.clips[0].b, 10) && gan(S.clips[1].a, 10), JSON.stringify(S.clips));
  ok("C1b dau phat nam o dau clip ben phai (clip thu 2)", TK.ci === 1, TK.ci);
  await toiP(20); TK.HANH.cat();
  await toiP(15); const ciGiua = TK.ci; TK.HANH.bo(); await ngu(30); await choYen();
  ok("C2 bo clip giua (10-20): con 2 clip, sequence 50 giay", ciGiua === 1 && S.clips.length === 2 && gan(TK.seq(), 50) && gan(S.clips[1].a, 20), JSON.stringify(S.clips));
  ok("C3 don len: dau phat o giay 10 cua sequence, hinh la giay 20 cua file goc", gan(TK.viTri(), 10, 0.01) && gan(phim.currentTime, 20, 0.01), TK.viTri().toFixed(3) + " / " + phim.currentTime.toFixed(3));
  ok("C4 dong tom tat", document.getElementById("tom").textContent === "2 clip · sequence 00:00:50:00 (gốc 00:01:00:00)", document.getElementById("tom").textContent);
  const vung = document.getElementById("rah-v1").getBoundingClientRect();
  const cv = [...document.querySelectorAll("#rah-v1 .clip")].map((e) => e.getBoundingClientRect());
  const ca = [...document.querySelectorAll("#lop-a1 .clip")].map((e) => e.getBoundingClientRect());
  const mep = cv.length === 2 ? cv[1].left - vung.left : -1, mong = 10 / 60 * vung.width, cuoi = cv.length === 2 ? cv[1].right - vung.left : -1;
  ok("C5 hinh ve: 2 clip hinh + 2 clip tieng, clip 2 bat dau o 10/60 be ngang, het o 50/60 (cho trong ben phai)", cv.length === 2 && ca.length === 2 && gan(mep, mong, 1.5) && gan(cuoi, 50 / 60 * vung.width, 1.5) && gan(ca[1].left, cv[1].left, 0.5), mep.toFixed(1) + " vs " + mong.toFixed(1) + " px");
  const sang = document.querySelectorAll(".clip.duoi-dau");
  ok("C5b clip dang dung duoc vien sang o ca hinh lan tieng", sang.length === 2 && [...sang].every((e) => e.dataset.i === "1"), sang.length);
  await toiP(10.5);
  ok("C5c tua toi 10,5 cua sequence: hinh la giay 20,5 cua file goc", gan(phim.currentTime, 20.5, 0.01), phim.currentTime.toFixed(3));
  chay(tay({ ten: "Open_Palm" }), 400); chay(mot(0.95), 900);
  ok("C5d re toi cuoi khi sequence chi con 50 giay: kep o 50, khong chay vao cho trong", G.dangRe === true && gan(TK.dichTua, 50, 0.05), TK.dichTua !== null && TK.dichTua.toFixed(3));
  chay(tay({ ten: "Open_Palm" }), 400); await ngu(30); await choYen();
  TK.HANH.lai(); await ngu(30); await choYen();
  ok("C6 lay lai 1: du 3 clip, dau phat ve giay 15", S.clips.length === 3 && gan(TK.seq(), 60) && gan(TK.viTri(), 15, 0.01), S.clips.length + " clip, " + TK.viTri().toFixed(3));
  TK.HANH.lai(); TK.HANH.lai(); await ngu(30); await choYen();
  ok("C7 lay lai 3: con 1 clip nguyen", S.clips.length === 1 && gan(S.clips[0].b, d0), JSON.stringify(S.clips));
  TK.HANH.lai(); ok("C8 lay lai khi het: khong loi, khong doi", S.clips.length === 1);
  TK.HANH.bo(); ok("C9 chi con 1 clip: KHONG bo duoc", S.clips.length === 1 && S.history.length === 0, S.clips.length);

  // --- D. Phat that qua cho noi ---
  await datLai();
  await toiP(2); TK.HANH.cat(); await toiP(4); TK.HANH.cat(); await toiP(3); TK.HANH.bo(); await ngu(30); await choYen();
  const tieng = phim.muted; phim.muted = true;
  const phatVaLayMau = async () => {
    await toiP(1.5);
    let seeks = 0; const dem1 = () => { seeks++; }; phim.addEventListener("seeking", dem1);
    try { await phim.play(); } catch (e) { return null; }
    const m = []; for (let i = 0; i < 45; i++) { await ngu(40); m.push({ s: phim.currentTime, P: TK.viTri() }); }
    phim.pause(); phim.removeEventListener("seeking", dem1);
    let buocMax = 0, lui = 0; for (let i = 1; i < m.length; i++) { const b = m[i].P - m[i - 1].P; if (b > buocMax) buocMax = b; if (b < -0.001) lui++; }
    return { trong: m.filter((x) => x.s > 2.15 && x.s < 3.95).length, cuoiS: m[m.length - 1].s, cuoiP: m[m.length - 1].P, buocMax, lui, seeks };
  };
  const k1 = await phatVaLayMau();
  ok("D1 phat qua cho da bo (2-4): khong mau nao roi vao khuc bo, hinh nhay sang sau giay 4", !!k1 && k1.trong === 0 && k1.cuoiS > 4, k1 && ("mau trong khuc bo=" + k1.trong + ", nguon cuoi=" + k1.cuoiS.toFixed(2)));
  ok("D1b dau phat tren sequence chay deu: khong lui, khong nhay qua 0,3 giay", !!k1 && k1.lui === 0 && k1.buocMax < 0.3 && k1.cuoiP > 2.5 && k1.cuoiP < 4, k1 && ("buoc lon nhat=" + k1.buocMax.toFixed(3) + ", lui=" + k1.lui + ", cuoi=" + k1.cuoiP.toFixed(2)));
  TK.HANH.lai(); await ngu(30); await choYen();
  const k2 = await phatVaLayMau();
  ok("D2 doi chung: lay lai clip thi thuoc PHAI thay mau trong 2-4", !!k2 && k2.trong > 0, k2 && k2.trong + " mau");
  ok("D3 qua nhat cat giua 2 clip lien nhau: KHONG phai nhay (0 lan seek) nen khong khung", !!k2 && k2.seeks === 0 && S.clips.length === 3, k2 && k2.seeks + " lan seek, " + S.clips.length + " clip");
  phim.muted = tieng;

  // --- F. Quy mo lon: 240 clip ---
  await datLai();
  const manh = []; for (let i = 0; i < 240; i++) manh.push({ a: i * d0 / 240, b: (i + 1) * d0 / 240 });
  S.clips = manh;
  const t0 = performance.now(); TK.veDongTG(); const msVe = performance.now() - t0;
  const soClip = document.querySelectorAll("#rah-v1 .clip").length;
  await toiP(30.1);
  ok("F1 240 clip: ve lai dong thoi gian duoi 50 ms, dung 240 clip, tua vao dung clip", msVe < 50 && soClip === 240 && TK.ci === Math.floor(30.1 / (d0 / 240)), msVe.toFixed(1) + " ms, " + soClip + " clip, ci=" + TK.ci);

  // --- G. Song am va anh dau clip ---
  await datLai(); await ngu(600);
  const dinh = TK.dinh;
  let coTieng = 0; if (dinh) for (let i = 0; i < dinh.length; i++) if (dinh[i] > 0.5) coTieng++;
  out.push("G1 song am: " + (dinh ? dinh.length + " dinh (" + (dinh.length / d0).toFixed(0) + " moi giay), " + coTieng + " dinh cao hon nua thang" : "KHONG co (file khong co tieng hoac chua giai ma xong)"));
  const cs = document.getElementById("song"), px = cs.getContext("2d").getImageData(0, 0, cs.width, cs.height).data;
  let diemVe = 0; for (let i = 3; i < px.length; i += 4) if (px[i] > 0) diemVe++;
  const anh1 = getComputedStyle(document.querySelector("#rah-v1 .clip")).backgroundImage.slice(0, 22);
  out.push("G2 canvas song am " + cs.width + "x" + cs.height + ": " + diemVe + " diem da ve; anh dau clip: " + anh1 + " (" + TK.soAnh + " anh trong bo nho)");

  // --- E. Toc do bo nhan dien (khung hinh KHONG co ban tay) ---
  if (TK.boNhan) {
    const ms = [];
    for (let i = 0; i < 40; i++) { const a = performance.now(); TK.boNhan.recognizeForVideo(phim, a); ms.push(performance.now() - a); await ngu(5); }
    ms.splice(0, 5); ms.sort((a, b) => a - b);
    out.push("E  nhan dien khung KHONG co tay: trung vi " + ms[Math.floor(ms.length / 2)].toFixed(1) + " ms, cham nhat " + ms[ms.length - 1].toFixed(1) + " ms, kieu " + TK.kieuChay);
  } else out.push("E  bo nhan dien chua tai");

  const truot = out.filter((d) => d.startsWith("TRUOT")).length;
  out.push((truot ? "CON " + truot + " MUC TRUOT" : "TAT CA DAT") + " (" + out.filter((d) => /^(DAT|TRUOT)/.test(d)).length + " muc)");
  return out.join("\n");
}
