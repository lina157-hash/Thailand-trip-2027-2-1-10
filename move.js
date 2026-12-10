/* 網站搬家：舊網址（*.github.io）會顯示「網站搬家了」，按一下就把這台裝置存的資料帶到新網址。
 *
 * 換網址後，瀏覽器會把新網址當成另一個網站，記帳、勾選、筆記這些只存在手機裡的資料不會自己跟過去
 * （有用「☁️ 登入同步」的人，到新網址登入同一個 Google 帳號也能拿回來）。
 * 做法：舊網址把資料打包放在新網址的 # 後面打開；# 後面的內容不會送到任何伺服器，只在這台手機裡。
 * 新網址一打開就把資料存進去，然後把 # 後面清掉。
 * 這個檔案要在其他程式之前載入，這樣其他程式一開始讀到的就是搬過來的資料。 */
(() => {
  const NEW_SITE = 'https://thai-trip-2027.web.app/';
  const OLD = /\.github\.io$/i.test(location.hostname);
  const PREFIX = 'thai-days-', MOVED = 'thai-days-moved-v1';
  // 不帶過去的：主辦人權杖（到新網址重新登入）、同步帳號的連結紀錄、收款同步密碼、天氣與空氣品質的暫存
  const SKIP = k => /^thai-days-(host-token|sync-meta|sync-prev|collect-key|weather|aqi|moved)/.test(k);
  const ls = (() => { try { return window.localStorage; } catch { return null; } })();
  if (!ls || !/^https:\/\/[^/]+\/$/.test(NEW_SITE) || NEW_SITE.includes('PLACEHOLDER')) return;

  // 分享、QR Code、列印版都改用新網址
  window.SITE_URL = NEW_SITE;

  const enc = s => { const b = new TextEncoder().encode(s); let bin = ''; for (let i = 0; i < b.length; i += 8192) bin += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  const dec = s => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));

  /* ── 新網址：收下舊網址帶來的資料 ── */
  if (!OLD) {
    const m = location.hash.match(/^#move=([A-Za-z0-9_-]+)$/);
    if (!m) return;
    history.replaceState(null, '', location.pathname + location.search);
    let data;
    try { data = JSON.parse(dec(m[1])); } catch { return; }
    if (!data || typeof data !== 'object' || data.v !== 1 || typeof data.items !== 'object') return;
    const items = Object.entries(data.items).filter(([k, v]) => k.startsWith(PREFIX) && !SKIP(k) && typeof v === 'string');
    const hasOwn = items.some(([k]) => ls.getItem(k) !== null && ls.getItem(k) !== data.items[k]);
    if (hasOwn && !confirm('這台裝置在新網址已經有一些資料了。\n\n按「確定」：改用舊網址帶來的資料。\n按「取消」：保留新網址現在的資料，不搬。')) return;
    let n = 0;
    for (const [k, v] of items) { try { ls.setItem(k, v); n++; } catch {} }
    window.MOVED_IN = n;
    addEventListener('load', () => setTimeout(() => {
      if (typeof toast === 'function') toast('搬家完成！你的記帳、勾選和筆記都帶過來了。以後請用這個新網址。');
    }, 600));
    return;
  }

  /* ── 舊網址：顯示搬家通知 ── */
  function pack() {
    const items = {};
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(PREFIX) && !SKIP(k)) items[k] = ls.getItem(k);
    }
    return enc(JSON.stringify({ v: 1, items }));
  }
  function go() {
    let url = NEW_SITE;
    if (ls.getItem(MOVED)) { location.href = url; return; }
    try {
      const p = pack();
      if (p.length > 1500000) { alert('這台裝置的資料太多，沒辦法直接帶過去。請先到「旅費記帳」用「個人備份」存成檔案，到新網址再匯入。'); }
      else url += '#move=' + p;
      ls.setItem(MOVED, String(Date.now()));
    } catch {}
    location.href = url;
  }
  function show() {
    const moved = ls.getItem(MOVED);
    const box = document.createElement('div');
    box.className = 'move-notice'; box.setAttribute('role', 'alert');
    box.innerHTML = `<div class="move-card"><p class="move-title">📦 網站搬家了</p>
      <p>新網址：<b>${NEW_SITE.replace(/^https:\/\//, '').replace(/\/$/, '')}</b></p>
      <p class="move-sub">${moved ? '你已經搬過了，直接去新網址就好。' : '按下面的按鈕，你在這台手機的記帳、勾選、筆記會一起帶過去。舊網址之後會關閉。'}</p>
      <button type="button" class="primary move-go">${moved ? '前往新網址' : '帶著我的資料搬過去'}</button>
      <button type="button" class="quiet move-later">先看舊的</button></div>`;
    box.querySelector('.move-go').onclick = go;
    box.querySelector('.move-later').onclick = () => box.remove();
    document.body.appendChild(box);
  }
  // 新網址真的能打開才顯示（新網址的 trip.json 允許跨網站讀取），避免新網站還沒發布好就把大家帶過去
  fetch(NEW_SITE + 'trip.json?t=' + Date.now(), { cache: 'no-store' })
    .then(r => r.ok && r.json()).then(j => { if (!j || !j.data) return; if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', show); else show(); })
    .catch(() => {});
})();
