// 영어판 public 을 바탕으로 한글판 public 을 만든다 (글꼴 · 인식 자료)
const fs = require('fs'), path = require('path'), N = 'node_modules/@fontsource/';
const en = '../image-text-editor/public';
fs.mkdirSync('public/fonts', { recursive: true }); fs.mkdirSync('public/vendor', { recursive: true });
for (const f of fs.readdirSync(en + '/vendor')) if (!/^eng|LICENSES/.test(f)) fs.copyFileSync(en + '/vendor/' + f, 'public/vendor/' + f);
fs.copyFileSync(en + '/vendor/eng.traineddata.gz', 'public/vendor/eng.traineddata.gz');
fs.copyFileSync('node_modules/@tesseract.js-data/kor/4.0.0_best_int/kor.traineddata.gz', 'public/vendor/kor.traineddata.gz');
fs.writeFileSync('public/vendor/LICENSES.txt', fs.readFileSync(en + '/vendor/LICENSES.txt', 'utf8') + '\n===== kor.traineddata (Tesseract Korean data) =====\nDistributed via npm @tesseract.js-data/kor (package license: MIT). Source: https://github.com/tesseract-ocr/tessdata_best\n');
const L = [['noto-sans-kr', '본고딕', [400, 700, 900]], ['noto-serif-kr', '본명조', [400, 700]], ['nanum-gothic', '나눔고딕', [400, 700, 800]], ['nanum-myeongjo', '나눔명조', [400, 700]], ['black-han-sans', '검은고딕', [400]], ['do-hyeon', '도현', [400]], ['jua', '주아', [400]], ['gowun-dodum', '고운돋움', [400]], ['gowun-batang', '고운바탕', [400, 700]], ['ibm-plex-sans-kr', 'IBM Plex Sans KR', [400, 700]], ['gothic-a1', 'Gothic A1', [400, 700]], ['nanum-pen-script', '나눔손글씨 펜', [400]], ['sunflower', '해바라기', [300, 700]]];
let css = '', list = [], lic = '', files = 0;
for (const [p, label, ws] of L) {
  const lf = fs.readdirSync(N + p).find(f => /^LICENSE/i.test(f)); lic += `\n===== ${p} =====\n` + fs.readFileSync(N + p + '/' + lf, 'utf8');
  for (const w of ws) {
    const fam = 'k' + list.length; let t = fs.readFileSync(`${N}${p}/${w}.css`, 'utf8').replace(/\/\*.*?\*\//gs, '');
    t = t.replace(/font-family:[^;]+;/g, `font-family:${fam};`).replace(/font-weight:[^;]+;/g, 'font-weight:400;').replace(/,\s*url\([^)]*\.woff\)\s*format\([^)]*\)/g, '').replace(/url\(\.\/files\/([^)]+)\)/g, (_, f) => { fs.copyFileSync(`${N}${p}/files/${f}`, 'public/fonts/' + f); files++; return `url(fonts/${f})`; });
    css += t.replace(/\s+/g, ' '); list.push({ fam, label: label + ({ 300: ' Light', 700: ' Bold', 800: ' ExtraBold', 900: ' Black' }[w] || '') });
  }
}
for (const [label, ...n] of [['맑은 고딕', 'Malgun Gothic', 'MalgunGothic'], ['맑은 고딕 Bold', 'Malgun Gothic Bold', 'MalgunGothicBold'], ['굴림', 'Gulim'], ['돋움', 'Dotum'], ['바탕', 'Batang'], ['궁서', 'Gungsuh'], ['애플 산돌고딕', 'AppleSDGothicNeo-Regular'], ['애플 산돌고딕 Bold', 'AppleSDGothicNeo-Bold']]) { const fam = 'k' + list.length; css += `@font-face{font-family:${fam};src:${n.map(x => `local("${x}")`).join(',')}}`; list.push({ fam, label, local: 1 }); }
fs.writeFileSync('public/fonts.css', css); fs.writeFileSync('public/fonts.js', 'window.FONT_LIST=' + JSON.stringify(list) + ';'); fs.writeFileSync('public/fonts/LICENSES.txt', lic); fs.writeFileSync('public/.nojekyll', '');
const sub = (s, a, b) => { if (s.split(a).length !== 2) throw Error(s.split(a).length - 1 + ' × ' + a.slice(0, 70)); return s.replace(a, () => b); };
let e = fs.readFileSync(en + '/engine.js', 'utf8').replace(/\r/g, '');
const i0 = e.indexOf('  const SYSTEM = ['), i1 = e.indexOf('  let SS = 3;');
e = e.slice(0, i0) + `  async function loadFonts() {
    await Promise.all(window.FONT_LIST.map(async f => { try { if ((await document.fonts.load('20px ' + f.fam, 'A')).length) FONTS.push(f); } catch (e) {} }));
    FONTS.sort((a, b) => a.label.localeCompare(b.label, 'ko'));
  }
  // 한글 글꼴은 조각으로 나뉘어 있어, 쓰는 글자가 든 조각만 받는다
  const have = new Set();
  async function need(text) {
    const t = [...new Set(text)].filter(c => !have.has(c)).join(''); if (!t) return;
    await Promise.all(FONTS.map(f => document.fonts.load('20px ' + f.fam, t).catch(() => {}))); for (const c of t) have.add(c);
  }

` + e.slice(i1);
e = sub(e, "    const pad = Math.max(3,", "    await need(text + 'lI1iO05SB8TtfceYVZ2G6un.,rnmwdvQj');\n    const pad = Math.max(3,");
e = sub(e, "let seen = (await more()).filter(Boolean);", "let seen = (await more()).filter(Boolean); await need(seen.join(''));");
e = sub(e, "const base = ['Arimo', 'Arimo Bold', 'Roboto', 'Open Sans', 'Poppins', 'Tinos']", "const base = ['본고딕', '본고딕 Bold', '나눔고딕', '나눔고딕 Bold', '본명조', '나눔명조', '맑은 고딕']");
e = sub(e, "window.Engine = { FONTS,", "window.Engine = { need, FONTS,");
e = sub(e, "  function variants(t) {", `  const J1 = ['ㄱㅋㄲ', 'ㄷㅌㄸㄹ', 'ㅂㅍㅃ', 'ㅅㅈㅊㅆ', 'ㅇㅎ', 'ㅁㅇ'], J2 = ['ㅏㅑㅐ', 'ㅓㅕㅔ', 'ㅐㅔㅒ', 'ㅗㅛ', 'ㅜㅠㅡ', 'ㅣㅏㅓ', 'ㅕㅖ'], J3 = ['ㅅㅈㅊㅎㅆㄷㅌ', 'ㄱㅋㄲ', 'ㅁㅇㅂㅍ', 'ㄴㄷㄹ'], C1 = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ', C2 = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ', C3 = ' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇㅈㅊㅋㅌㅍㅎ';
  function twins(t) { // 한글: 모양이 비슷한 자모로 한 글자씩 바꿔 본다
    const o = new Set(); for (let i = 0; i < t.length; i++) { const n = t.charCodeAt(i) - 44032; if (n < 0 || n > 11171) continue; const j = [n / 588 | 0, (n % 588) / 28 | 0, n % 28];
      [[J1, C1], [J2, C2], [J3, C3]].forEach(([G, C], k) => { for (const g of G) if (g.includes(C[j[k]])) for (const c of g) if (c !== C[j[k]] && C.includes(c)) { const m = [...j]; m[k] = C.indexOf(c); o.add(t.slice(0, i) + String.fromCharCode(44032 + m[0] * 588 + m[1] * 28 + m[2]) + t.slice(i + 1)); } }); }
    return [...o];
  }
  function variants(t) {`);
e = sub(e, "    if (more && (!best.length", `    for (let turn = 0; more && turn < 3 && best.length && best[0].err > .02 && best[0].err < .3; turn++) {
      const all = twins(text); if (!all.length) break; await need(all.join('')); const f = FONTS.find(f => f.fam === best[0].fam), rated = [], put = { ...best[0] };
      const now = quick(put, 1); for (const t of all) { rated.push([quick(put, 1, t), t]); await tick(); } rated.sort((a, b) => a[0] - b[0]);
      if (rated[0][0] > now * .88) break; text = rated[0][1]; ({ cand, best } = await search());
    }
    if (more && (!best.length`);
fs.writeFileSync('public/engine.js', e);
let s = fs.readFileSync(en + '/app.js', 'utf8').replace(/\r/g, '');
s = sub(s, "createWorker('eng',", "createWorker('kor',");
s = s.replace(/\[A-Za-z0-9\]/g, '[A-Za-z0-9가-힣]').replace(/\[\^A-Za-z0-9\]/g, '[^A-Za-z0-9가-힣]').replace(/\[\^\\x20-\\x7e\]/g, '[^\\x20-\\x7e가-힣ㄱ-ㅣ·~₩]');
s = sub(s, "영어와 숫자만 바꿀 수 있습니다. 한글은 아직 안 됩니다.", "한글, 영어, 숫자, 기본 기호만 바꿀 수 있습니다.");
s = sub(s, "    s.text = s.an.old;", "    await Engine.need(neu); if (s !== cur || my !== ticket) return say('');\n    s.text = s.an.old;");
// 한글은 낱말이 잘게 쪼개져 읽힌다: 줄을 통째로 잡고 한 줄씩 다시 읽는다
s = sub(s, "    show();\n    say(segs.length", "    if (!got.some(g => g.box.ang)) { got = lines(got); show(); }\n    say('글자를 읽는 중입니다…'); await sheet(w, got); if (my !== ticket) return;\n    await w.setParameters({ tessedit_pageseg_mode: '7' });\n    for (const g of got.filter(g => g.c < 84)) { const r = await lineText(w, g.box); if (my !== ticket) return; if (r.c > g.c) Object.assign(g, { read: spaced(r.text, g.col, 40), c: r.c }); }\n    got = got.filter(g => g.read && g.c >= 35); for (const g of got) if (!g.edit && !g.job) g.text = g.read;\n    show();\n    say(segs.length");
s = sub(s, "const over = (a, b) =>", `function lines(list) {
  const W = org.width, H = org.height, raw = octx.getImageData(0, 0, W, H), ink = {}, out = [];
  const mask = m => { if (!ink[m]) { const d = isolate(raw, m, 24).data, o = ink[m] = new Uint8Array(W * H); for (let i = 0; i < W * H; i++) o[i] = d[i * 4] < 110 ? 1 : 0; } return ink[m]; };
  for (const s of [...list].sort((a, b) => b.box.w * b.box.h - a.box.w * a.box.h)) {
    let x0 = Math.max(0, Math.floor(s.box.x)), x1 = Math.min(W, Math.ceil(s.box.x + s.box.w)), y0 = Math.max(0, Math.floor(s.box.y)), y1 = Math.min(H, Math.ceil(s.box.y + s.box.h)); if (x1 - x0 < 3 || y1 - y0 < 8 || (y0 < 2 && y1 - y0 < 30)) continue;
    let sum = 0, n = 0, es = []; for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const i = (y * W + x) * 4, l = raw.data[i] * .3 + raw.data[i + 1] * .6 + raw.data[i + 2] * .1; sum += l; n++; if (y === y0 || y === y1 - 1) es.push(l); }
    es.sort((a, b) => a - b); const M = mask(sum / n < es[es.length >> 1] ? -1 : 1), hh = y1 - y0;
    const col = x => { let c = 0; for (let y = y0; y < y1; y++) c += M[y * W + x]; return c > 0 && c < (y1 - y0) * .98; }, row = y => { let c = 0; for (let x = x0; x < x1; x++) c += M[y * W + x]; return c > 0 && c < (x1 - x0) * .8; };
    const gap = Math.max(6, hh * .75);
    for (let x = x1, last = x1; x < W && x - last <= gap; x++) if (col(x)) { last = x + 1; x1 = last; }
    for (let x = x0 - 1, last = x0; x >= 0 && last - x <= gap; x--) if (col(x)) { last = x; x0 = last; }
    const lim = hh * .35; for (let y = y1, t = y1; y < H && y - t < lim && row(y); y++) y1 = y + 1; for (let y = y0 - 1, t = y0; y >= 0 && t - y < lim && row(y); y--) y0 = y;
    const b = { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, o = out.find(o => over(o.box, b)); // 같은 줄 조각은 하나로
    if (o) { const p = o.box, X = Math.min(p.x, b.x), Y = Math.min(p.y, b.y); if (Math.min(p.y + p.h, b.y + b.h) - Math.max(p.y, b.y) > .5 * Math.min(p.h, b.h) && b.h < p.h * 1.5) o.box = { x: X, y: Y, w: Math.max(p.x + p.w, b.x + b.w) - X, h: Math.max(p.y + p.h, b.y + b.h) - Y }; }
    else out.push({ text: s.text, pt: s.pt, box: b });
  }
  return out.sort((a, b) => a.box.y - b.box.y);
}
const tidy = v => v.replace(/\\s+/g, ' ').replace(/[\\u2018\\u2019]/g, "'").replace(/[\\u201c\\u201d]/g, '"').replace(/[^\\x20-\\x7e가-힣·~₩]/g, '').trim();
function spaced(t, col, P) { // 한글 줄의 띄어쓰기는 이미지 속 실제 빈칸 자리에 넣는다
  if (!/[가-힣]/.test(t)) return t; const cs = [...t.replace(/ /g, '')], l = col.indexOf(1), r = col.lastIndexOf(1) + 1, gaps = []; if (l < 0) return t;
  const wd = c => /[가-힣]/.test(c) ? 1 : /[.,'|:;!il]/.test(c) ? .35 : /[A-Z%~₩]/.test(c) ? .75 : .6, T = (r - l) / cs.reduce((v, c) => v + wd(c), 0) * .32;
  for (let x = l, run = 0; x < r; x++) { if (!col[x]) run++; else { if (run > T) gaps.push([x - run, run]); run = 0; } }
  const em = (r - l - gaps.reduce((v, g) => v + g[1], 0)) / cs.reduce((v, c) => v + wd(c), 0); let out = '', x = l, k = 0;
  cs.forEach((c, i) => { out += c; x += wd(c) * em; if (k < gaps.length && i < cs.length - 1 && Math.abs(gaps[k][0] - x) <= Math.abs(gaps[k][0] - (x + wd(cs[i + 1]) * em))) { x = gaps[k][0] + gaps[k][1]; k++; out += ' '; } });
  return out;
}
function blank(col, a, b) {
  const l = Math.max(0, Math.round((a.x0 + a.x1) / 2)), r = Math.min(col.length, Math.round((b.x0 + b.x1) / 2)); let run = 0, top = 0; for (let x = l; x < r; x++) { run = col[x] ? 0 : run + 1; if (run > top) top = run; } return top;
}
async function sheet(w, list) { // 줄들을 같은 높이로 한 장에 모아 한 번에 읽는다
  const P = 40, G = 34, t = document.createElement('canvas'), x = t.getContext('2d'); if (!list.length) return;
  const ks = list.map(s => Math.min(P / s.box.h, 2400 / s.box.w)); t.width = Math.ceil(Math.max(...list.map((s, i) => s.box.w * ks[i]))) + 60; t.height = list.length * (P + G) + G;
  x.fillStyle = '#fff'; x.fillRect(0, 0, t.width, t.height); x.imageSmoothingQuality = 'high';
  list.forEach((s, i) => { // 바탕은 희게, 글자는 검게
    const q = s.box, a = q.ang || 0, y = G + i * (P + G), W2 = Math.ceil(q.w * ks[i]), H2 = Math.ceil(q.h * ks[i]), u = document.createElement('canvas'), v = u.getContext('2d'); u.width = W2 + 16; u.height = H2 + 12;
    v.imageSmoothingQuality = 'high'; v.translate(u.width / 2, u.height / 2); v.rotate(-a); v.scale(ks[i], ks[i]); v.drawImage(org, -(q.x + q.w / 2), -(q.y + q.h / 2)); const im = v.getImageData(0, 0, u.width, u.height), d = im.data, L = [], E = [];
    for (let k = 0; k < d.length; k += 4) { const l = d[k] * .3 + d[k + 1] * .6 + d[k + 2] * .1; L.push(l); const X = k / 4 % u.width, Y = k / 4 / u.width | 0; if (Y < 3 || Y >= u.height - 3 || X < 3 || X >= u.width - 3) E.push(l); }
    E.sort((p, r) => p - r); const bg = E[E.length >> 1], S = L.map(l => Math.abs(l - bg)).sort((p, r) => p - r), top = S[Math.floor(S.length * .97)] || 1;
    for (let k = 0; k < L.length; k++) { const g = 255 - Math.min(1, Math.max(0, Math.abs(L[k] - bg) / top)) * 255; d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = g; d[k * 4 + 3] = 255; }
    v.putImageData(im, 0, 0); x.drawImage(u, 22, y - 6);
    const col = new Uint8Array(t.width); for (let k = 0; k < L.length; k++) if (d[k * 4] < 150) col[22 + k % u.width] = 1; s.col = col;
  });
  await w.setParameters({ tessedit_pageseg_mode: '6' }); const { data } = await w.recognize(t, {}, { blocks: true }), rows = list.map(() => []);
  for (const b of data.blocks || []) for (const p of b.paragraphs) for (const l of p.lines) for (const q of l.words) { const i = Math.floor(((q.bbox.y0 + q.bbox.y1) / 2 - G / 2) / (P + G)); if (rows[i]) rows[i].push(q); }
  list.forEach((s, i) => { const r = rows[i].sort((a, b) => a.bbox.x0 - b.bbox.x0), n = r.reduce((v, q) => v + q.text.length, 0); s.read = spaced(tidy(r.map(q => q.text).join(' ')), s.col, P); s.c = n && /[A-Za-z0-9가-힣]/.test(s.read) ? r.reduce((v, q) => v + q.confidence * q.text.length, 0) / n : 0; });
}
async function lineText(w, q) {
  let best = { text: '', c: -1 };
  for (const px of [48, 34]) {
    const k = px / q.h, m = q.h * .3, t = document.createElement('canvas'), x = t.getContext('2d'); t.width = Math.min(5000, Math.ceil((q.w + 2 * m) * k)); t.height = Math.ceil((q.h + 2 * m) * k);
    x.imageSmoothingQuality = 'high'; x.translate(t.width / 2, t.height / 2); x.rotate(-(q.ang || 0)); x.scale(k, k); x.drawImage(org, -(q.x + q.w / 2), -(q.y + q.h / 2));
    const { data } = await w.recognize(t), v = tidy(data.text); if (/[A-Za-z0-9가-힣]/.test(v) && data.confidence > best.c) best = { text: v, c: data.confidence }; if (best.c > 82) break;
  }
  return best;
}
const over = (a, b) =>`);
fs.writeFileSync('public/app.js', s);
let h = fs.readFileSync(en + '/index.html', 'utf8');
h = h.replace(/이미지 글자 바꾸기/g, '이미지 글자 바꾸기 ver.2').replace(/영어와 숫자만 바꿀 수 있습니다<\/b> \(한글은 아직 안 됩니다\)/, '한글 · 영어 · 숫자를 바꿀 수 있습니다</b>').replace(/\.js\?v=\d+/g, '.js?v=ko10').replace('</title>', '</title><link rel="stylesheet" href="fonts.css?v=ko10">');
fs.writeFileSync('public/index.html', h);
console.log('fonts', list.length, 'files', files);
