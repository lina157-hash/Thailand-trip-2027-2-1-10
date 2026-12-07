/* 手帳風的每日行程（樣式在 notebook.css）：
   - 日期上方加「DAY 03」
   - 每個行程前面依標題放一個小圖示（飛機、車、餐、住宿、購物、表演、海邊、寺廟）
   - 頁尾寫「今天花了」：只算自己旅費記帳裡這一天的花費，旅伴看不到
   只改畫面，不改資料；要拿掉手帳風，刪掉這支檔案和 notebook.css 即可。 */
(() => {
  if (typeof renderDay !== 'function') return;
  const P = d => `<svg viewBox="0 0 24 24" aria-hidden="true">${d}</svg>`;
  const ICONS = [
    ['flight', /機場|航班|起飛|抵達|BKK|TPE|桃園|BR\d|CX\d|轉機|登機/i, P('<path d="M2.5 19h19M5 15.5l14-5.2c1.2-.4 1.6-1.9.5-2.4-.8-.4-1.7-.3-2.5 0L13 9.5 7 5.5 5 6.3l4 4.6-3.6 1.4L3.5 11 2.5 11.5l2.5 4z"/>')],
    ['food', /餐|吃|早午|美食|夜市|小吃|咖啡|甜點|海鮮|市場|Food|Market|Cafe/i, P('<path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v8M8 3v6M16 21V3c2.2 0 3.5 2.5 3.5 6.5S18 13 16 13"/>')],
    ['bed', /入住|退房|飯店|酒店|休息|睡|Mercure|ibis/i, P('<path d="M3 18V7M3 14h18v4M21 14v-2a3 3 0 0 0-3-3h-7v5M7 12a1.5 1.5 0 1 0 0-.01"/>')],
    ['show', /秀|表演|遊船|Tiffany|Cabaret|演出|劇場/i, P('<path d="M12 3l2.3 5.3 5.7.5-4.3 3.8 1.3 5.6L12 15.3 7 18.2l1.3-5.6L4 8.8l5.7-.5z"/>')],
    ['shop', /逛|購物|商場|百貨|採買|Big C|ICONSIAM|Terminal|伴手禮|Mall|Save One/i, P('<path d="M5 8h14l-1 12H6zM9 8V6a3 3 0 0 1 6 0v2"/>')],
    ['temple', /寺|宮|佛|Wat |大皇宮|大城/i, P('<path d="M12 2v3M8 9l4-4 4 4M5 13l7-4 7 4M4 21h16M6 13v8M18 13v8M10 21v-5h4v5"/>')],
    ['beach', /島|海|沙灘|泳|玩水|Beach|Koh/i, P('<path d="M3 20c2 0 2-1.2 4.5-1.2S10 20 12 20s2-1.2 4.5-1.2S19 20 21 20M12 17V8M12 8C9 5 5.5 5.5 4 8c2-1 5-1 8 0zM12 8c3-3 6.5-2.5 8 0-2-1-5-1-8 0z"/>')],
    ['car', /包車|接送|出發|前往|返回|回到|搭|車|集合|移動|Grab|BTS|MRT/i, P('<path d="M4 16V11l2-5h12l2 5v5M4 16h16v3h-3v-3M7 16v3H4M7.5 13h.01M16.5 13h.01M5 11h14"/>')],
  ];
  const PIN = P('<path d="M12 21s-6-5.6-6-11a6 6 0 0 1 12 0c0 5.4-6 11-6 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5"/>');
  const iconFor = t => (ICONS.find(([, re]) => re.test(t)) || [, , PIN])[2];

  const base = renderDay;
  renderDay = function () {
    base.apply(this, arguments);
    const label = $('#day-label');
    if (label && !label.previousElementSibling?.classList.contains('nb-dayno')) label.insertAdjacentHTML('beforebegin', '<span class="nb-dayno"></span>');
    const no = label?.previousElementSibling; if (no) no.textContent = `DAY ${String(day).padStart(2, "0")}`;
    document.querySelectorAll('#events .event').forEach(li => {
      const body = li.querySelector('.event-body'); if (!body || body.querySelector('.nb-ico')) return;
      body.insertAdjacentHTML('afterbegin', `<span class="nb-ico">${iconFor(li.querySelector('h4')?.textContent || '')}</span>`);
    });
    let spent = $('#nb-spent');
    if (!spent) { $('#events')?.insertAdjacentHTML('afterend', '<p id="nb-spent" class="nb-spent" hidden></p>'); spent = $('#nb-spent'); }
    const date = '2027-02-' + String(day).padStart(2, '0'), list = (state.expenses || []).filter(x => x.date === date);
    spent.hidden = !list.length;
    if (list.length) {
      const thb = list.reduce((a, x) => a + convert(x.amount, curOf(x), 'THB'), 0);
      spent.innerHTML = `<span>今天花了</span><b>${cash(thb, 'THB', list.some(x => curOf(x) === 'TWD'))}<small class="muted">（${cash(convert(thb, 'THB', 'TWD'), 'TWD', true)}）</small></b>`;
    }
  };
  const rb = typeof renderBudget === 'function' ? renderBudget : null;
  if (rb) renderBudget = function () { rb.apply(this, arguments); renderDay(); };
  renderDay();
})();
