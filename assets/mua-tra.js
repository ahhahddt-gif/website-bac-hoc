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
  const WHO = {1: 'Uống thử cho biết', 3: 'Đủ uống cả tháng', 6: 'Cả nhà cùng uống'};
  const want = parseInt(new URLSearchParams(location.search).get('hop'), 10);
  const start = want >= 1 && want <= PRICES.length ? want : 3;
  const price = n => PRICES[n - 1];
  const less = n => n * price(1) - price(n);
  const radio = n => `<input type="radio" name="qty" value="${n}"${n === start ? ' checked' : ''}>`;
  $('#packs').innerHTML = MAIN.map(n =>
    `<label>${radio(n)}<img src="img/mua-tra/${n}-hop.webp" alt="" width="640" height="540"><span class="n">${n} hộp <small>${WHO[n]}</small></span><span class="p"><b>${vnd(price(n))}</b>${less(n) ? ` <s>${vnd(n * price(1))}</s>` : ''}</span><span class="d">Uống ${n * 10}–${n * 15} ngày</span>${less(n) ? `<span class="l">Tiết kiệm ${vnd(less(n))}</span>` : ''}</label>`).join('');
  $('#qty').innerHTML = PRICES.map((p, i) => i + 1).filter(n => !MAIN.includes(n)).map(n =>
    `<label>${radio(n)}<span>${n} hộp</span><b>${vnd(price(n))}</b><em>Tiết kiệm ${vnd(less(n))}</em></label>`).join('');
  const f = $('#order'), E = n => f.elements[n];
  const qty = () => +E('qty').value;
  // Máy có màn cảm ứng thì gửi bằng tin nhắn, máy tính thì gửi qua Zalo.
  const phone = matchMedia('(pointer:coarse)').matches;
  // data-key: khóa Web3Forms, đơn về email. data-url: Apps Script, đơn về Google Sheet. Có một trong hai là mua thẳng trên trang.
  const direct = () => !!(f.dataset.key || f.dataset.url);
  const label = () => {
    const n = qty(), auto = direct();
    f.querySelector('[type=submit]').textContent = auto ? `Mua ngay ${n} hộp, ${vnd(price(n))}` : `Mua ${n} hộp qua ${phone ? 'tin nhắn' : 'Zalo'}`;
    $('#go-zalo').hidden = auto || !phone;
    $('#how').hidden = auto;
    $('#how').textContent = `Bấm nút là đơn được viết sẵn. ${phone ? 'Tin nhắn mở ra, bà con chỉ cần bấm Gửi.' : 'Zalo mở ra, bà con dán đơn vào rồi bấm Gửi.'}`;
    $('#dock-go').textContent = `Mua ${n} hộp, ${vnd(price(n))}`;
  };
  const upd = () => {
    const n = qty();
    $('#t-qty').textContent = n + ' hộp';
    $('#t-sum').textContent = vnd(price(n));
    $('#t-full').textContent = vnd(n * price(1));
    $('#t-less').textContent = vnd(less(n));
    $('#b-full').hidden = $('#b-less').hidden = !less(n);
    if (!MAIN.includes(n)) $('#more').open = true;
    const up = n < 3 ? 3 : 6;
    $('#nudge').hidden = n >= 6;
    if (n < 6) {
      $('#nudge').dataset.to = up;
      $('#nudge').textContent = `Thêm ${vnd(price(up) - price(n))} là có ${up} hộp, tiết kiệm ${vnd(less(up))}. Bấm để đổi sang ${up} hộp`;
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

    // Chưa có nơi nhận đơn thì khách gửi đơn soạn sẵn qua tin nhắn hoặc Zalo.
    if (!direct()) { handOff(!phone); return; }
    const btn = f.querySelector('[type=submit]'), n = qty(), sum = vnd(price(n));
    btn.disabled = true; btn.textContent = 'Đang gửi đơn…';
    try {
      if (f.dataset.key) {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST',
          headers: {'Content-Type': 'application/json', Accept: 'application/json'},
          body: JSON.stringify({
            access_key: f.dataset.key, from_name: 'Trang mua trà Bác Học',
            subject: `Đơn mới: ${n} hộp, ${sum}, ${E('name').value.trim()}`,
            'Số hộp': n, 'Thu khi giao': sum, 'Họ tên': E('name').value.trim(),
            'Điện thoại': cleanPhone(), 'Địa chỉ': E('address').value.trim()
          })
        });
        if (!res.ok) throw new Error(res.status);
      } else {
        const data = new URLSearchParams(new FormData(f));
        data.set('phone', cleanPhone()); data.set('total', sum); data.set('page', location.pathname);
        await fetch(f.dataset.url, {method: 'POST', mode: 'no-cors', body: data});
      }
      $('#done-tip').textContent = `${n} hộp, ${sum}, miễn phí giao. Tôi sẽ gọi số ${cleanPhone()} để xác nhận rồi gửi trà đi. Nhận trà rồi bà con mới trả tiền.`;
      show('done');
    } catch (_) {
      $('#e-send').textContent = 'Đơn chưa gửi được, có thể do mạng yếu. Bà con bấm lại, hoặc gọi 0384 176 477.';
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
