{
  const $ = (s, r = document) => r.querySelector(s);
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // menu on phones
  const mb = $('#menu-btn'), nav = $('#nav');
  if (mb && nav) {
    mb.addEventListener('click', () => {
      const open = nav.classList.toggle('open');
      mb.setAttribute('aria-expanded', open);
      mb.textContent = open ? 'Đóng ✕' : 'Menu ☰';
    });
  }

  // video strip
  const gal = $('#gal');
  if (gal) {
    const step = d => { const it = $('.vi', gal); gal.scrollBy({left: d * (it.offsetWidth + 16), behavior: calm ? 'auto' : 'smooth'}); };
    $('#gprev').addEventListener('click', () => step(-1));
    $('#gnext').addEventListener('click', () => step(1));
    gal.addEventListener('keydown', e => { if (e.key === 'ArrowLeft') step(-1); if (e.key === 'ArrowRight') step(1); });
    gal.addEventListener('play', e => gal.querySelectorAll('video').forEach(v => { if (v !== e.target) v.pause(); }), true);
  }

  // documents viewer
  const dv = $('#dv'), dl = $('#docs4');
  if (dv && dl) {
    dl.addEventListener('click', e => {
      const b = e.target.closest('.doc'); if (!b) return;
      $('b', dv).textContent = b.dataset.t;
      $('.pages', dv).innerHTML = b.dataset.p.split(',').map(n => `<img src="docs/page${n}.jpg" alt="Trang ${n}">`).join('');
      try { dv.showModal(); } catch (_) { dv.setAttribute('open', ''); }
    });
    const close = () => { if (dv.close) dv.close(); else dv.removeAttribute('open'); };
    $('.x', dv).addEventListener('click', close);
    dv.addEventListener('click', e => { if (e.target === dv) close(); });
  }

  // ingredient bars grow once in view
  const mix = $('#mixbox');
  if (mix) {
    if (!('IntersectionObserver' in window)) mix.classList.add('on');
    else {
      const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { mix.classList.add('on'); io.disconnect(); } }), {threshold: .3});
      io.observe(mix);
    }
  }

  // post filters
  const fl = $('#filters');
  if (fl) {
    const cards = document.querySelectorAll('#posts .card');
    fl.addEventListener('click', e => {
      const c = e.target.closest('.chip'); if (!c) return;
      fl.querySelectorAll('.chip').forEach(x => x.setAttribute('aria-pressed', x === c));
      const k = c.dataset.k;
      cards.forEach(card => { card.hidden = k !== 'all' && card.dataset.k !== k; });
    });
  }
}
{
  // text size toggle for elders, remembered between visits
  const b = document.getElementById('fs-btn'), r = document.documentElement;
  if (b) {
    b.setAttribute('aria-pressed', r.classList.contains('big'));
    b.addEventListener('click', () => {
      const on = r.classList.toggle('big');
      b.setAttribute('aria-pressed', on);
      try { localStorage.fs = on ? '1' : '0'; } catch (_) {}
    });
  }
}
{
  // order form -> Google Sheet (Apps Script web app)
  const f = document.getElementById('dat-hang');
  if (f) {
    const q = f.querySelector('#f-qty'), tot = f.querySelector('#f-total'), err = f.querySelector('#f-err'), ok = f.querySelector('#f-ok');
    const upd = () => { tot.textContent = q.selectedOptions[0].dataset.p + 'đ'; };
    q.addEventListener('change', upd);
    document.querySelectorAll('a[data-qty]').forEach(a => a.addEventListener('click', () => { q.value = a.dataset.qty; upd(); }));
    const msg = el => ({name: 'Bà con vui lòng ghi họ tên.', phone: 'Số điện thoại chưa đúng, bà con kiểm tra lại giúp.', address: 'Bà con vui lòng ghi địa chỉ nhận hàng.'})[el.name];
    f.addEventListener('submit', async e => {
      e.preventDefault();
      err.textContent = '';
      f.querySelectorAll('[aria-invalid]').forEach(x => x.removeAttribute('aria-invalid'));
      const E = n => f.elements[n];
      const ph = E('phone').value.replace(/[^\d+]/g, '');
      E('phone').setCustomValidity(/^(\+?84|0)\d{9,10}$/.test(ph) ? '' : 'x');
      const bad = [E('name'), E('phone'), E('address')].find(x => !x.value.trim() || !x.checkValidity());
      if (bad) { bad.setAttribute('aria-invalid', 'true'); err.textContent = msg(bad); bad.focus(); return; }
      if (E('website').value) return;
      const url = f.dataset.url;
      if (!url) { err.innerHTML = 'Mục đặt hàng trên web đang được chuẩn bị. Bà con vui lòng gọi hoặc nhắn Zalo <a href="tel:0384176477">0384 176 477</a>.'; return; }
      const btn = f.querySelector('button[type=submit]');
      btn.disabled = true; btn.textContent = 'Đang gửi…';
      const data = new URLSearchParams(new FormData(f));
      data.set('phone', ph);
      try {
        const res = await fetch(url, {method: 'POST', body: data});
        if (!(await res.json()).ok) throw new Error('not saved');
        f.classList.add('sent'); ok.hidden = false; ok.focus();
      } catch (_) {
        const text = ['Đặt Trà Ngũ Vị Thảo Bác Học', `${q.value} hộp, ${tot.textContent}, miễn phí giao hàng`, 'Tên: ' + E('name').value.trim(), 'Điện thoại: ' + ph, 'Địa chỉ: ' + E('address').value.trim(), E('note').value.trim() && 'Ghi chú: ' + E('note').value.trim()].filter(Boolean).join('\n');
        err.innerHTML = `Đơn chưa gửi được. Bà con <a href="sms:0384176477?&body=${encodeURIComponent(text)}">gửi đơn bằng tin nhắn</a>, đơn đã viết sẵn, hoặc gọi <a href="tel:0384176477">0384 176 477</a>.`;
        btn.disabled = false; btn.textContent = 'Gửi đơn hàng';
      }
    });
  }
}
