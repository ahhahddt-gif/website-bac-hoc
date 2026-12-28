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

  // product photos: swipe on a phone, or press a small picture
  const pg = $('#pg');
  if (pg) {
    const view = $('.pg-v', pg), dots = [...pg.querySelectorAll('.pg-t button')];
    dots.forEach((b, i) => b.addEventListener('click', () => view.scrollTo({left: i * view.clientWidth, behavior: calm ? 'auto' : 'smooth'})));
    view.addEventListener('scroll', () => {
      const at = Math.round(view.scrollLeft / view.clientWidth);
      dots.forEach((b, i) => { if (i === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    }, {passive: true});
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
  // the host lets browsers keep a page for 10 minutes: if a newer one is out, load it once
  const fresh = async () => {
    try {
      const r = await fetch(location.pathname, { method: 'HEAD', cache: 'no-cache' });
      const live = Date.parse(r.headers.get('last-modified')), key = 'moi:' + location.pathname;
      if (!r.ok || !live || live <= Date.parse(document.lastModified) + 1000) return;
      if (sessionStorage[key] === String(live)) return;
      // never interrupt someone who is reading a dialog, typing or halfway down the page
      if (document.querySelector('dialog[open]') || /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName) || scrollY > innerHeight) return;
      sessionStorage[key] = String(live);
      location.reload();
    } catch (_) {}
  };
  fresh();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) fresh(); });
}
