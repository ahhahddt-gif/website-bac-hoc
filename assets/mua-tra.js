{
  const $ = s => document.querySelector(s);
  const PRICES = [95000, 175000, 239000, 319000, 399000, 478000, 559000, 639000, 717000, 799000];
  const PHONE = '0384176477';
  const vnd = n => n.toLocaleString('de-DE') + 'đ';

  // nút phóng to chữ, dùng chung lựa chọn với website
  const fs = $('#fs-btn'), root = document.documentElement;
  fs.setAttribute('aria-pressed', root.classList.contains('big'));
  fs.addEventListener('click', () => {
    const on = root.classList.toggle('big');
    fs.setAttribute('aria-pressed', on);
    try { localStorage.fs = on ? '1' : '0'; } catch (_) {}
  });

  // chọn số hộp; ?hop=1 trên link quảng cáo sẽ chọn sẵn 1 hộp, không ghi thì gợi ý 3 hộp
  // Mỗi ngày uống 2-3 gói nên một hộp 30 gói dùng 10-15 ngày.
  const MAIN = [1, 3, 6];
  const WHO = {1: 'Uống thử', 3: 'Đủ uống cả tháng', 6: 'Nhà đông, biếu cha mẹ'};
  const want = parseInt(new URLSearchParams(location.search).get('hop'), 10);
  const start = want >= 1 && want <= PRICES.length ? want : 3;
  const price = n => PRICES[n - 1];
  const less = n => n * price(1) - price(n);
  const radio = n => `<input type="radio" name="qty" value="${n}"${n === start ? ' checked' : ''}>`;
  $('#packs').innerHTML = MAIN.map(n =>
    `<label>${radio(n)}<img src="img/mua-tra/${n}-hop.webp" alt="" width="640" height="540"><span class="n">${n} hộp <small>${WHO[n]}</small></span><b>${vnd(price(n))}</b><span class="d">Uống ${n * 10}–${n * 15} ngày, ${n < 3 ? 'gần 3.200đ' : 'chưa tới 2.700đ'} một gói</span>${less(n) ? `<span class="l">Bớt ${vnd(less(n))}</span>` : ''}</label>`).join('');
  $('#qty').innerHTML = PRICES.map((p, i) => i + 1).filter(n => !MAIN.includes(n)).map(n =>
    `<label>${radio(n)}<span>${n} hộp</span><b>${vnd(price(n))}</b></label>`).join('');
  const f = $('#order'), E = n => f.elements[n];
  const qty = () => +E('qty').value;
  // Máy có màn cảm ứng thì gửi bằng tin nhắn, máy tính thì gửi qua Zalo.
  const phone = matchMedia('(pointer:coarse)').matches;
  const label = () => {
    const n = qty(), auto = !!f.dataset.url;
    f.querySelector('[type=submit]').textContent = auto ? `Đặt ${n} hộp` : `Đặt ${n} hộp qua ${phone ? 'tin nhắn' : 'Zalo'}`;
    $('#go-zalo').hidden = auto || !phone;
    $('#how').hidden = auto;
    $('#how').textContent = `Bấm nút là đơn được viết sẵn. ${phone ? 'Tin nhắn mở ra, bà con chỉ cần bấm Gửi.' : 'Zalo mở ra, bà con dán đơn vào rồi bấm Gửi.'}`;
    $('#dock-go').textContent = `Đặt ${n} hộp, ${vnd(price(n))}`;
  };
  const upd = () => {
    const n = qty();
    $('#t-qty').textContent = n + ' hộp';
    $('#t-sum').textContent = vnd(price(n));
    if (!MAIN.includes(n)) $('#more').open = true;
    const up = n < 3 ? 3 : 6;
    $('#nudge').hidden = n >= 6;
    if (n < 6) {
      $('#nudge').dataset.to = up;
      $('#nudge').textContent = up === 3
        ? `Thêm ${vnd(price(3) - price(n))} là được 3 hộp, bớt ${vnd(less(3))}. Bấm để đổi sang 3 hộp`
        : `Muốn biếu thêm cha mẹ? Thêm ${vnd(price(6) - price(n))} là được 6 hộp. Bấm để đổi sang 6 hộp`;
    }
    label();
  };
  const pick = n => { E('qty').value = n; upd(); };
  f.querySelector('.qty').addEventListener('change', upd);
  $('#nudge').addEventListener('click', () => { pick(+$('#nudge').dataset.to); });
  document.querySelectorAll('a[data-qty]').forEach(a => a.addEventListener('click', () => pick(+a.dataset.qty)));
  upd();

  const show = id => {
    ['fields', 'send', 'done'].forEach(x => { $('#' + x).hidden = x !== id; });
    if (id !== 'fields') $('#' + id).focus({preventScroll: true});
    f.scrollIntoView({block: 'start'});
  };
  const cleanPhone = () => E('phone').value.replace(/[^\d+]/g, '');
  const checks = {
    name: () => E('name').value.trim() ? '' : 'Bà con ghi giúp họ tên.',
    phone: () => /^(\+?84|0)\d{9,10}$/.test(cleanPhone()) ? '' : 'Số điện thoại chưa đủ, bà con xem lại giúp.',
    address: () => E('address').value.trim() ? '' : 'Bà con ghi giúp địa chỉ nhận hàng.'
  };
  const check = n => {
    const m = checks[n]();
    $('#e-' + n).textContent = m;
    if (m) E(n).setAttribute('aria-invalid', 'true'); else E(n).removeAttribute('aria-invalid');
    return !m;
  };
  Object.keys(checks).forEach(n => E(n).addEventListener('input', () => { if (E(n).hasAttribute('aria-invalid')) check(n); }));

  // giữ lại chữ đã điền nếu khách lỡ tải lại trang; đóng trang là mất
  Object.keys(checks).forEach(n => {
    try { E(n).value = E(n).value || sessionStorage['don-' + n] || ''; } catch (_) {}
    E(n).addEventListener('input', () => { try { sessionStorage['don-' + n] = E(n).value; } catch (_) {} });
  });

  const orderText = () => [
    'Đặt Trà Ngũ Vị Thảo Bác Học',
    `${qty()} hộp, ${vnd(PRICES[qty() - 1])}, miễn phí giao hàng`,
    'Tên: ' + E('name').value.trim(),
    'Điện thoại: ' + cleanPhone(),
    'Địa chỉ: ' + E('address').value.trim()
  ].join('\n');

  const valid = () => {
    $('#e-send').textContent = '';
    const bad = Object.keys(checks).filter(n => !check(n));
    if (bad.length) { E(bad[0]).focus(); return false; }
    return !E('website').value;
  };
  // soạn đơn rồi mở luôn tin nhắn hoặc Zalo; màn hình sau để khách mở lại nếu máy không tự mở
  const handOff = zalo => {
    const t = orderText();
    $('#msg').textContent = t;
    $('#sms').href = `sms:${PHONE}?&body=${encodeURIComponent(t)}`;
    $('#zalo-tip').textContent = '';
    $('#send-tip').textContent = zalo
      ? 'Đơn chưa gửi đi đâu nhé. Bà con mở Zalo, dán đơn dưới đây vào ô nhắn tin rồi bấm Gửi.'
      : 'Đơn chưa gửi đi đâu nhé. Bà con bấm Gửi trong tin nhắn vừa mở ra. Nếu máy không tự mở, bấm nút dưới đây.';
    show('send');
    if (zalo) openZalo(); else location.href = $('#sms').href;
  };

  f.addEventListener('submit', async e => {
    e.preventDefault();
    if (!valid()) return;

    // Có link Google Sheet (data-url) thì đơn tự gửi. Chưa có thì khách gửi đơn soạn sẵn qua tin nhắn hoặc Zalo.
    const url = f.dataset.url;
    if (!url) { handOff(!phone); return; }
    const btn = f.querySelector('[type=submit]');
    btn.disabled = true; btn.textContent = 'Đang gửi…';
    const data = new URLSearchParams(new FormData(f));
    data.set('phone', cleanPhone()); data.set('total', vnd(PRICES[qty() - 1])); data.set('page', location.pathname);
    try {
      await fetch(url, {method: 'POST', mode: 'no-cors', body: data});
      show('done');
    } catch (_) {
      $('#e-send').textContent = 'Chưa gửi được, có thể do mạng yếu. Bà con bấm lại, hoặc gọi 0384 176 477.';
    }
    btn.disabled = false; label();
  });

  const openZalo = async () => {
    let ok = true;
    try { await navigator.clipboard.writeText($('#msg').textContent); } catch (_) { ok = false; }
    $('#zalo-tip').textContent = ok
      ? 'Đã chép đơn.'
      : 'Máy chưa cho chép tự động. Bà con nhấn giữ phần đơn ở trên để chép, rồi dán vào Zalo.';
    if (ok) location.href = 'https://zalo.me/' + PHONE;
  };
  $('#zalo').addEventListener('click', openZalo);
  $('#go-zalo').addEventListener('click', () => { if (valid()) handOff(true); });
  $('#edit').addEventListener('click', () => show('fields'));

  // xem giấy tờ
  const dv = $('#dv');
  $('#docs').addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const t = b.textContent.trim();
    dv.querySelector('b').textContent = t;
    dv.querySelector('.pages').innerHTML = b.dataset.p.split(',').map((n, i) => `<img src="docs/page${n}.jpg" alt="${t}, trang ${i + 1}">`).join('');
    dv.showModal();
    dv.scrollTop = 0;
  });
  dv.querySelector('button').addEventListener('click', () => dv.close());
  dv.addEventListener('click', e => { if (e.target === dv) dv.close(); });

  // ẩn thanh nút dưới đáy khi khách đang ở phần đặt hàng, để không che form
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([x]) => $('#dock').classList.toggle('off', x.isIntersecting)).observe($('#dat-hang'));
  }
}
