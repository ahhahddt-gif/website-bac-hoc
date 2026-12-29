{
  // Cart kept in this browser only. Prices come from the catalog block printed by build.py.
  const $ = (s, r = document) => r.querySelector(s), $$ = s => document.querySelectorAll(s);
  const C = JSON.parse($('#catalog').textContent), MAX = 10, HASH = '#gio-hang';
  const dlg = $('#cart'), form = $('#cart-form'), send = $('#c-send'), eSend = $('#e-send');
  const vnd = n => n.toLocaleString('vi-VN').replace(/[^\d]/g, '.') + 'đ';
  const pic = c => c.img ? `<img src="${c.img}" alt="">` : `<span class="noimg">${c.name}</span>`;

  let cart = {};
  const load = () => {
    let raw = {};
    try { raw = JSON.parse(localStorage.gio || '{}') || {}; } catch (_) {}
    cart = {};
    for (const k in C) { const n = Math.min(MAX, parseInt(raw[k], 10) || 0); if (n > 0) cart[k] = n; }
  };
  const lines = () => Object.keys(C).filter(k => cart[k]).map(k => {
    const c = C[k], n = cart[k], sum = c.prices[n - 1];
    return {k, c, n, sum, save: c.prices[0] * n - sum, gift: c.gift && n >= c.gift[0] ? c.gift[1] : ''};
  });
  const add = (a, f) => a.reduce((t, x) => t + f(x), 0);

  function set(k, n) {
    if (!C[k]) return;
    n = Math.max(0, Math.min(MAX, n));
    if (n) cart[k] = n; else delete cart[k];
    try { localStorage.gio = JSON.stringify(cart); } catch (_) {}
    draw();
  }

  function draw() {
    const L = lines(), count = add(L, l => l.n), sum = add(L, l => l.sum), save = add(L, l => l.save);
    const gifts = L.map(l => l.gift).filter(Boolean).join(', ');
    document.documentElement.classList.toggle('has-cart', count > 0);
    $$('[data-count]').forEach(e => { e.textContent = count; e.hidden = !count; });
    $$('[data-sum]').forEach(e => { e.textContent = vnd(sum); });
    $('.cart-btn').setAttribute('aria-label', count ? `Giỏ hàng, ${count} hộp` : 'Giỏ hàng, đang trống');

    $('#c-list').innerHTML = L.map(({k, c, n, sum, save, gift}) => `<li data-k="${k}">
      <div class="c-pic">${pic(c)}</div>
      <div><h3>${c.name}</h3><small>${c.kind}</small></div>
      <button type="button" class="c-del" aria-label="Xóa ${c.name} khỏi giỏ">Xóa</button>
      <div class="c-ctl"><span class="step"><button type="button" data-d="-1" aria-label="Bớt 1 hộp ${c.name}"${n < 2 ? ' disabled' : ''}>−</button><span aria-label="${n} hộp">${n}</span><button type="button" data-d="1" aria-label="Thêm 1 hộp ${c.name}"${n >= MAX ? ' disabled' : ''}>+</button></span><span class="c-line">${save ? `<s>${vnd(sum + save)}</s>` : ''}${vnd(sum)}</span></div>
      ${gift ? `<p class="c-gift">${gift}</p>` : ''}
      ${c.nudge[n] ? `<button type="button" class="nudge" data-to="${c.to || n + 1}">${c.nudge[n]}</button>` : ''}
      ${n >= MAX ? '<p class="c-gift">Cần nhiều hơn 10 hộp, bà con gọi 0384 176 477.</p>' : ''}</li>`).join('');
    // Whatever is not in the cart yet can be added with one tap on 1, 2 or 3 boxes.
    $('#c-more').innerHTML = Object.keys(C).filter(k => !cart[k]).map(k => {
      const c = C[k];
      return `<div class="m"><div class="c-pic">${pic(c)}</div><div><h3>${c.name}</h3><small>${c.kind}</small></div>
      <div class="m-q">${[1, 2, 3].map(n => `<button type="button" data-more="${k}:${n}" aria-label="Thêm ${n} hộp ${c.name}, ${vnd(c.prices[n - 1])}"><b>${n} hộp</b><span>${vnd(c.prices[n - 1])}</span></button>`).join('')}</div>
      ${c.gift ? `<small class="m-g">Mua ${c.gift[0]} hộp: ${c.gift[1].toLowerCase()}</small>` : ''}</div>`;
    }).join('');
    if (count && $('#c-more').innerHTML) $('#c-more').insertAdjacentHTML('afterbegin', '<h3>Mua thêm, giao chung một lần</h3>');
    // On a product card the add button turns into - n + once that product is in the cart.
    $$('.buy.mini').forEach(box => {
      const n = cart[box.dataset.k] || 0, step = $('.step', box), had = step.contains(document.activeElement);
      $('[data-act=add]', box).hidden = n > 0; step.hidden = !n;
      $('[data-n]', step).textContent = n; $('[data-step="1"]', step).disabled = n >= MAX;
      if (!n && had) $('[data-act=add]', box).focus({preventScroll: true});
    });
    $('#cart-h').textContent = count ? 'Giỏ hàng' : 'Mua hàng';

    $('#c-empty').classList.toggle('is-off', count > 0);
    ['#c-fill', '#c-pay'].forEach(s => $(s).classList.toggle('is-off', !count));
    $('#b-save').hidden = !save; $('#c-save').textContent = vnd(save);
    $('#b-gift').hidden = !gifts; $('#c-gift').textContent = gifts;
    $('#c-sum').textContent = vnd(sum);
  }

  // The last order stays on this device so the buyer can look at it again. Never name, phone or address.
  const row = (a, b) => { const d = document.createElement('div'), t = document.createElement('dt'), v = document.createElement('dd'); t.textContent = a; v.textContent = b; d.append(t, v); return d; };
  const showLast = () => {
    let r = [];
    try { r = JSON.parse(localStorage.donGanNhat || '[]'); } catch (_) {}
    r = Array.isArray(r) ? r.filter(x => Array.isArray(x) && x.length === 2) : [];
    $('#c-last').hidden = !r.length;
    $('#c-last-bill').replaceChildren(...r.map(x => row(x[0], x[1])));
  };

  // Open and close through the address (#gio-hang), so the phone's Back button closes the cart.
  let pushed = false;
  const reset = () => {
    form.querySelectorAll('.was').forEach(e => { e.hidden = false; e.classList.remove('was'); });
    $('#c-done').hidden = true;
  };
  const sync = () => {
    if (location.hash === HASH) {
      if (dlg.open) return;
      load(); draw(); showLast(); $('#c-last').open = false;
      dlg.showModal(); document.documentElement.style.overflow = 'hidden';
      form.scrollTop = 0; $('#cart-h').focus();
    } else if (dlg.open) dlg.close();
  };
  const open = () => { if (location.hash !== HASH) { pushed = true; location.hash = HASH; } sync(); };
  const close = () => {
    if (location.hash !== HASH) { dlg.close(); return; }
    if (pushed) history.back(); else { history.replaceState(null, '', location.pathname + location.search); dlg.close(); }
  };
  dlg.addEventListener('close', () => { document.documentElement.style.overflow = ''; pushed = false; if (!$('#c-done').hidden) reset(); });
  dlg.addEventListener('cancel', e => { e.preventDefault(); close(); });
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-close]')) close(); });
  addEventListener('hashchange', sync);
  addEventListener('storage', e => { if (e.key === 'gio') { load(); draw(); } });
  addEventListener('pageshow', e => { if (e.persisted) { load(); draw(); } });

  document.addEventListener('click', e => {
    const b = e.target.closest('[data-cart],[data-act],[data-step]'); if (!b) return;
    const d = b.dataset;
    if ('cart' in d) { e.preventDefault(); hush(); open(); return; }
    // The phone bar names its product; a button inside a buy box takes the box it sits in.
    const box = d.for ? $(`.buy[data-k="${d.for}"]`) : b.closest('.buy'), k = box.dataset.k, n = picked(box);
    if (d.step) { hush(); set(k, (cart[k] || 0) + +d.step); return; }
    // "Mua ngay" on a card keeps the number of boxes already in the cart.
    if (d.act === 'buy') { hush(); set(k, box.matches('.mini') ? cart[k] || 1 : n); open(); return; }
    put(k, n);
    if (b.hidden) $('[data-step="1"]', box).focus({preventScroll: true});
  });

  // Buy box: pick 1, 2 or 3 boxes, then "Thêm vào giỏ" stays on the page and "Mua ngay" opens the cart.
  const picked = box => +($('input:checked', box) || {value: 1}).value;
  const price = box => {
    const c = C[box.dataset.k], n = picked(box), sum = c.prices[n - 1], save = c.prices[0] * n - sum;
    const off = [save && 'Tiết kiệm ' + vnd(save), c.gift && n >= c.gift[0] && c.gift[1].toLowerCase()].filter(Boolean).join(', ');
    $('[data-now]', box).textContent = vnd(sum);
    $('[data-was]', box).textContent = vnd(sum + save); $('[data-was]', box).hidden = !save;
    $('[data-off]', box).textContent = off; $('[data-off]', box).hidden = !off;
  };
  $$('.buy:not(.mini)').forEach(box => { price(box); box.addEventListener('change', () => price(box)); });

  const toast = document.createElement('div');
  toast.className = 'toast'; toast.innerHTML = '<p role="status"></p><a class="btn" href="#gio-hang" data-cart>Xem giỏ</a>';
  document.body.append(toast);
  let timer;
  const hush = () => { clearTimeout(timer); toast.classList.remove('on'); };
  function put(k, n) {
    const had = cart[k] || 0, got = Math.min(MAX, had + n) - had;
    set(k, had + n);
    $('p', toast).textContent = got ? `Đã thêm ${got} hộp ${C[k].name} vào giỏ.${got < n ? ' Mỗi loại đặt tối đa 10 hộp.' : ''}`
      : `Giỏ đã có 10 hộp ${C[k].name}. Cần nhiều hơn, bà con gọi 0384 176 477.`;
    toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(hush, 7000);
  }
  $('#c-list').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.closest('li').dataset.k, d = b.dataset.d;
    set(k, d ? cart[k] + +d : b.dataset.to ? +b.dataset.to : 0);
    // the list was redrawn: put focus back on the same control
    const li = $(`#c-list [data-k="${k}"]`), to = li && ((d && $(`[data-d="${d}"]:not(:disabled)`, li)) || $('.step button:not(:disabled)', li));
    (to || $('#cart-h')).focus({preventScroll: true});
  });
  $('#c-more').addEventListener('click', e => {
    const b = e.target.closest('[data-more]'); if (!b) return;
    const [k, n] = b.dataset.more.split(':');
    set(k, +n); $(`#c-list [data-k="${k}"] [data-d="1"]`).focus({preventScroll: true});
  });

  // Order -> Google Sheet
  const E = n => form.elements[n];
  const phone = () => E('phone').value.replace(/[^\d+]/g, '');
  const checks = {
    name: () => E('name').value.trim() ? '' : 'Bà con vui lòng ghi họ tên.',
    phone: () => /^(\+?84|0)\d{9,10}$/.test(phone()) ? '' : 'Số điện thoại chưa đúng, bà con kiểm tra lại giúp.',
    address: () => E('address').value.trim() ? '' : 'Bà con vui lòng ghi địa chỉ nhận hàng.'
  };
  const mark = n => {
    const m = checks[n]();
    $('#e-' + n).textContent = m;
    if (m) E(n).setAttribute('aria-invalid', 'true'); else E(n).removeAttribute('aria-invalid');
    return !m;
  };
  Object.keys(checks).forEach(n => E(n).addEventListener('input', () => { if (E(n).hasAttribute('aria-invalid')) mark(n); }));

  // Fewer taps while typing: Enter goes to the next box, and a complete phone number moves on to the address by itself (once).
  const next = {name: 'phone', phone: 'address'};
  form.addEventListener('keydown', e => {
    if (e.key !== 'Enter' || e.isComposing || !e.target.matches('input,textarea')) return;
    e.preventDefault();
    if (next[e.target.name]) E(next[e.target.name]).focus(); else e.target.blur();
  });
  let moved = false;
  E('phone').addEventListener('input', () => {
    if (moved || !/^0\d{9}$/.test(phone()) || E('address').value || document.activeElement !== E('phone')) return;
    moved = true; E('address').focus();
  });

  form.addEventListener('submit', async e => {
    e.preventDefault();
    eSend.textContent = '';
    if (send.disabled) return;
    const bad = Object.keys(checks).filter(n => !mark(n));
    if (bad.length) { E(bad[0]).focus(); return; }
    if (E('website').value) return;
    const L = lines(); if (!L.length) return;
    const total = add(L, l => l.sum), gifts = L.map(l => l.gift).filter(Boolean).join(', ');
    const o = {name: E('name').value.trim(), phone: phone(), address: E('address').value.trim(), note: E('note').value.trim()};
    send.disabled = true; send.textContent = 'Đang gửi…';
    try {
      const url = form.dataset.url;
      // The first version of the script only knows tea. Never send it anything else: it would be written down as tea.
      if (L.some(l => l.k !== 'tra') && !((await (await fetch(url)).json()).v >= 2)) throw new Error('old script');
      const body = new URLSearchParams({...o, source: 'website', qty: cart.tra || 0, items: L.map(l => l.k + ':' + l.n).join(',')});
      const r = await (await fetch(url, {method: 'POST', body})).json();
      if (!r.ok) throw new Error('not saved');
      const what = [...L.map(l => [l.c.name, `${l.n} hộp, ${vnd(l.sum)}`]), ...(gifts ? [['Quà tặng', gifts]] : []), ['Phí giao hàng', 'Miễn phí'],
        ['Tổng tiền', vnd(total) + ', đã gồm thuế và phí giao hàng'], ['Trả tiền', 'Khi nhận hàng, được xem hàng trước'], ['Thời gian giao', 'Đà Nẵng 1 ngày, tỉnh khác 3 đến 4 ngày']];
      const at = ['Đặt lúc', new Date().toLocaleString('vi-VN', {dateStyle: 'short', timeStyle: 'short'})];
      $('#c-receipt').replaceChildren(...[...what, ['Người nhận', `${o.name}, ${o.phone}`], ['Địa chỉ', o.address], ...(o.note ? [['Ghi chú', o.note]] : []), at].map(x => row(x[0], x[1])));
      try { localStorage.donGanNhat = JSON.stringify([at, ...what]); } catch (_) {}
      cart = {}; try { localStorage.gio = '{}'; } catch (_) {}
      E('note').value = '';
      draw();
      ['#c-empty', '#c-more', '#c-last'].forEach(s => { $(s).hidden = true; $(s).classList.add('was'); });
      $('#c-done').hidden = false; $('#c-done').focus({preventScroll: true}); form.scrollTop = 0;
    } catch (_) {
      const text = ['Đặt hàng Bác Học', ...L.map(l => `${l.n} hộp ${l.c.name}: ${vnd(l.sum)}`), gifts, `Tổng ${vnd(total)}, miễn phí giao hàng`,
        'Tên: ' + o.name, 'Điện thoại: ' + o.phone, 'Địa chỉ: ' + o.address, o.note && 'Ghi chú: ' + o.note].filter(Boolean).join('\n');
      eSend.innerHTML = `Đơn chưa gửi được. Bà con <a href="sms:0384176477?&body=${encodeURIComponent(text)}">gửi đơn bằng tin nhắn</a>, đơn đã viết sẵn, hoặc gọi <a href="tel:0384176477">0384 176 477</a>.`;
    }
    send.disabled = false; send.textContent = 'Đặt hàng';
  });

  load(); draw(); sync();
}
