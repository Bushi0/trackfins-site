(() => {
  const desk = document.querySelector('.desk'), tel = document.querySelector('.tel');
  const find = (root) => [(s) => root.querySelector(s), (s) => [...root.querySelectorAll(s)]];
  const [$, $$] = find(desk), [t$, t$$] = find(tel);
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ease = 'cubic-bezier(.2,.8,.2,1)', back = 'cubic-bezier(.3,1.5,.5,1)';
  const live = new Map();
  const press = (list, on) => list.forEach((b) => b.setAttribute('aria-pressed', String(b === on)));
  const rub = (n) => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0₽';

  // Число плавно меняется от from до to
  const frames = {};
  const count = (key, from, to, ms, show) => {
    cancelAnimationFrame(frames[key]);
    if (calm.matches) return show(to);
    const start = performance.now();
    const step = (t) => {
      const k = Math.min(1, Math.max(0, (t - start) / ms)), e = 1 - Math.pow(1 - k, 3);
      if (k === 1 || calm.matches) return show(to);
      show(Math.round((from + (to - from) * e) / 10) * 10);
      frames[key] = requestAnimationFrame(step);
    };
    frames[key] = requestAnimationFrame(step);
  };

  // Траты на первом экране, в обеих версиях
  [desk, tel].forEach((root, at) => {
  const [$, $$] = find(root);
  const rows = $$('[data-sum]');
  let shown = rows.reduce((a, r) => a + Number(r.dataset.sum), 0);
  rows.forEach((row) => row.addEventListener('click', () => {
    row.setAttribute('aria-pressed', String(row.getAttribute('aria-pressed') !== 'true'));
    const sum = rows.reduce((a, r) => a + (r.getAttribute('aria-pressed') === 'true' ? Number(r.dataset.sum) : 0), 0);
    $('[data-said]').textContent = 'Ушло за день ' + rub(sum);
    count('shown' + at, shown, sum, 480, (n) => {
      shown = n;
      $('[data-spent]').textContent = rub(n);
      $('[data-year]').textContent = rub(n * 52);
    });
  }));
  });

  // Экраны приложения
  const turn = (list, i) => list.forEach((s, k) => {
    s.classList.toggle('on', k === i);
    s.classList.toggle('before', k < i);
    if (k === i) s.removeAttribute('aria-hidden'); else s.setAttribute('aria-hidden', 'true');
  });
  const tabs = $$('[data-tab]'), shots = $$('.shot');
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    press(tabs, tab);
    tabs.forEach((t, k) => { t.querySelector('.tabtext').hidden = k !== i; });
    turn(shots, i);
  }));

  // Честный чек
  const heroes = $$('.hero'), out = (name) => $(`[data-out="${name}"]`);
  heroes.forEach((hero) => hero.addEventListener('click', () => {
    if (hero.getAttribute('aria-pressed') === 'true') return;
    press(heroes, hero);
    ['days', 'what', 'name'].forEach((k) => { out(k).textContent = hero.dataset[k]; });
    out('color').style.background = hero.dataset.color;
    out('img').src = hero.querySelector('img').getAttribute('src');
    if (!calm.matches) $$('[data-hero]').forEach((el) => el.animate(
      el.dataset.hero === 'pop' ? [{ scale: '0.4', rotate: '-24deg' }, {}] : [{ opacity: 0, translate: '0 22px' }, {}],
      { duration: 420, easing: back }));
  }));

  // Кешбэк: карты уходят в кошелёк, наверх выезжает самая выгодная
  const wallet = [[3200, 'на продукты', [5, 1, 1]], [600, 'на такси', [1, 10, 1]], [1400, 'на кафе', [1, 1, 7]], [2500, 'на маркетплейсы', [1, 5, 3]]];
  const buys = $$('.buy'), bank = $$('.wcard'), from = ['с зелёной', 'с жёлтой', 'с белой'];
  let wait = 0;
  const deal = (i) => {
    const [sum, what, rates] = wallet[i], got = rates.map((r) => Math.round(sum * r / 100));
    const order = [0, 1, 2].sort((a, b) => got[b] - got[a] || a - b), [first, second, third] = order;
    order.forEach((k, place) => {
      const el = bank[k], money = el.querySelector('.wsum');
      el.style.zIndex = place + 1;
      el.style.transition = calm.matches ? 'none' : `transform .5s ${ease} ${place * 70}ms`;
      el.style.transform = `translateY(${[0, 150, 246][place]}px)`;
      el.querySelector('.wrate').textContent = rates[k] + '% ' + (rates[k] === 1 ? 'на всё' : what);
      money.textContent = rub(got[k]);
      money.style.fontSize = place ? '26px' : '46px';
    });
    $('[data-best]').textContent = rub(got[first]);
    $('[data-gain]').textContent = 'На ' + rub(got[first] - got[second]) + ' больше, чем ' + (got[second] === got[third] ? 'с других карт' : from[second]);
    $('[data-told]').style.opacity = 1;
  };
  buys.forEach((buy, i) => buy.addEventListener('click', () => {
    if (buy.getAttribute('aria-pressed') === 'true') return;
    press(buys, buy);
    clearTimeout(wait);
    if (calm.matches) return deal(i);
    bank.forEach((el) => { el.style.transition = 'transform .24s cubic-bezier(.5,0,.9,.4)'; el.style.transform = 'translateY(352px)'; });
    $('[data-told]').style.opacity = 0;
    wait = setTimeout(deal, 270, i);
  }));

  // Шапка подчёркивает раздел, который сейчас на экране
  const parts = $$('section'), links = $$('.top .nav');
  let here = '';
  const spot = () => {
    const now = parts.filter((s) => s.getBoundingClientRect().top < innerHeight * 0.4).pop(), id = now ? now.id : '';
    if (id === here) return;
    here = id;
    links.forEach((a) => { if (id && a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
  };
  addEventListener('scroll', spot, { passive: true });
  spot();

  // Статьи: сначала четыре, остальные по кнопке или в своей рубрике
  [desk, tel].forEach((root) => {
  const [$, $$] = find(root);
  const cards = $$('[data-card]'), chips = $$('[data-cat]'), more = $('[data-more]');
  let cat = '', all = false;
  const filter = (fresh) => {
    cards.forEach((c, i) => { c.hidden = cat ? c.dataset.card !== cat : !all && i > 3; });
    more.hidden = Boolean(cat) || all || cards.length < 5;
    if (!fresh || calm.matches) return;
    cards.filter((c) => !c.hidden).slice(fresh === 'more' ? 4 : 0).forEach((c, i) => {
      if (live.has(c)) { live.get(c).cancel(); live.delete(c); }
      c.animate([{ opacity: 0, translate: '0 32px' }, {}], { duration: 460, delay: i * 60, easing: ease, fill: 'backwards' });
    });
  };
  chips.forEach((chip) => chip.addEventListener('click', () => { press(chips, chip); cat = chip.dataset.cat; filter('cat'); }));
  more.addEventListener('click', () => { all = true; filter('more'); cards[4].focus({ preventScroll: true }); });
  filter();
  });

  // Телефон: новый цвет разливается по разделу из нажатой кнопки
  const pour = (button, color) => {
    const layer = button.closest('section').querySelector('[data-pour]'), a = layer.getBoundingClientRect(), b = button.getBoundingClientRect();
    layer.parentElement.style.backgroundColor = layer.style.backgroundColor;
    layer.style.backgroundColor = color;
    if (calm.matches || !layer.animate) return;
    const x = b.left + b.width / 2 - a.left, y = b.top + b.height / 2 - a.top;
    const far = Math.hypot(Math.max(x, a.width - x), Math.max(y, a.height - y)), at = `px at ${x}px ${y}px)`;
    layer.animate([{ clipPath: 'circle(24' + at }, { clipPath: `circle(${far}` + at }], { duration: 620, easing: 'cubic-bezier(.45,0,.25,1)' });
  };
  const show = (el, from, ms, easing) => { if (!calm.matches && el.animate) el.animate([from, {}], { duration: ms, easing }); };

  // ИИ и карты магазинов, в обеих версиях
  [desk, tel].forEach((root) => {
    const [$, $$] = find(root);
    const notes = $$('[data-note]'), typed = $('[data-typed]'), kind = $('[data-kindbox]');
    let timer = 0;
    notes.forEach((note) => note.addEventListener('click', () => {
      if (note.getAttribute('aria-pressed') === 'true') return;
      press(notes, note);
      clearInterval(timer);
      const text = note.dataset.note;
      const answer = () => {
        $('[data-think]').style.backgroundColor = note.dataset.color;
        $('[data-kindname]').textContent = note.dataset.kind;
        $('[data-kindicon]').innerHTML = note.querySelector('span').innerHTML;
        kind.style.opacity = 1;
        show($('[data-kindicon]'), { scale: '0.4', rotate: '-24deg' }, 420, back);
        show($('[data-kindname]'), { opacity: 0, translate: '0 18px' }, 380, ease);
      };
      if (calm.matches) { typed.textContent = text; return answer(); }
      kind.style.opacity = 0;
      typed.textContent = '';
      let n = 0;
      timer = setInterval(() => {
        typed.textContent = text.slice(0, ++n);
        if (n < text.length) return;
        clearInterval(timer);
        timer = setTimeout(answer, 260);
      }, 38);
    }));

    const shops = $$('[data-shop]');
    shops.forEach((shop) => shop.addEventListener('click', () => {
      if (shop.getAttribute('aria-pressed') === 'true') return;
      press(shops, shop);
      const d = shop.dataset;
      pour(shop, d.color);
      [['letter', d.letter], ['name', d.shop], ['points', d.points], ['rub', d.rub], ['num', d.num]].forEach(([k, v]) => { $(`[data-loy${k}]`).textContent = v; });
      $('[data-loybars]').setAttribute('d', d.bars);
      $$('[data-loy]').forEach((el) => show(el, { opacity: 0, translate: '0 26px' }, 420, ease));
      show($('[data-loyletter]'), { opacity: 0, scale: '0.8' }, 620, ease);
    }));
  });

  const segs = t$$('.seg'), telShots = t$$('.shot'), words = t$$('[data-tabtext]');
  segs.forEach((seg, i) => seg.addEventListener('click', () => {
    if (seg.getAttribute('aria-pressed') === 'true') return;
    press(segs, seg);
    pour(seg, seg.dataset.color);
    words[0].textContent = seg.dataset.name;
    words[1].textContent = seg.dataset.text;
    words.forEach((w) => show(w, { opacity: 0, translate: '0 18px' }, 380, ease));
    turn(telShots, i);
  }));

  const telHeroes = t$$('.hero');
  telHeroes.forEach((hero) => hero.addEventListener('click', () => {
    if (hero.getAttribute('aria-pressed') === 'true') return;
    press(telHeroes, hero);
    pour(hero, hero.dataset.color);
    ['days', 'what', 'name'].forEach((k) => { t$(`[data-out="${k}"]`).textContent = hero.dataset[k]; });
    t$('[data-out="img"]').src = hero.querySelector('img').getAttribute('src');
    t$$('[data-hero]').forEach((el) => show(el, el.dataset.hero === 'pop' ? { scale: '0.4', rotate: '-24deg' } : { opacity: 0, translate: '0 22px' }, 420, back));
  }));

  const pushes = t$$('[data-push]');
  pushes.forEach((push) => push.addEventListener('click', () => {
    push.setAttribute('aria-pressed', String(push.getAttribute('aria-pressed') !== 'true'));
    t$('[data-noted]').textContent = rub(pushes.reduce((a, p) => a + (p.getAttribute('aria-pressed') === 'true' ? Number(p.dataset.push) : 0), 0));
  }));

  const menu = t$('.menu');
  t$('[data-open]').addEventListener('click', () => menu.showModal());
  t$$('[data-close]').forEach((x) => x.addEventListener('click', () => menu.close()));

  // Ссылки вида index.html#stati ведут в тот же раздел телефонной версии
  const jump = () => {
    const el = /^#[a-z]+$/.test(location.hash) && tel.offsetParent !== null && document.getElementById('t-' + location.hash.slice(1));
    if (el) el.scrollIntoView({ behavior: 'instant' });
  };
  addEventListener('hashchange', jump);
  jump();

  // Появление при прокрутке
  if (calm.matches || !document.body.animate || !window.IntersectionObserver) return;
  const moves = {
    rise: [[{ opacity: 0, translate: '0 44px' }, {}], 700, ease],
    left: [[{ opacity: 0, translate: '-28px 0' }, {}], 500, ease],
    right: [[{ opacity: 0, translate: '28px 0' }, {}], 500, ease],
    slide: [[{ opacity: 0, translate: '140px 0', rotate: '5deg' }, {}], 800, ease],
    pop: [[{ opacity: 0, scale: '0.3' }, { opacity: 1, offset: 0.5 }, {}], 520, back],
    bar: [[{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0 0 0)' }], 650, ease],
    flow: [[{ clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0 0)' }], 170, 'linear'],
    cut: [[{ translate: '0 -100%', opacity: 0 }, { opacity: 1, offset: 0.01 }, {}], 260, ease],
    drop: [[{ opacity: 0, translate: '0 -120px', rotate: '9deg' }, { opacity: 1, offset: 0.4 }, {}], 620, back],
    phone: [[{ translate: '0 260px' }, {}], 1000, ease],
    print: [[{ clipPath: 'inset(0 0 100% 0)', translate: '0 -36px' }, { clipPath: 'inset(0 0 0 0)', translate: '0 0' }], 900, 'cubic-bezier(.4,0,.3,1)']
  };
  moves.slip = [[{ translate: '0 -100%' }, {}], 900, 'cubic-bezier(.4,0,.3,1)'];
  const groups = new Map();
  const eye = new IntersectionObserver((list) => list.forEach((e) => {
    if (!e.isIntersecting) return;
    eye.unobserve(e.target);
    groups.get(e.target).forEach((el) => { if (live.has(el)) live.get(el).play(); });
  }), { rootMargin: '0px 0px -14% 0px' });
  [...$$('[data-an]'), ...t$$('[data-an]')].forEach((el) => {
    if (!el.closest('section').offsetParent) return;
    const m = moves[el.dataset.an];
    if (!m) return;
    const a = el.animate(m[0], { duration: m[1], easing: m[2], delay: Number(el.dataset.d || 0), fill: 'backwards' });
    live.set(el, a);
    a.onfinish = () => live.delete(el);
    if (el.closest('section').getBoundingClientRect().top < innerHeight * 0.86) return;
    a.pause();
    const box = 'self' in el.dataset ? el : el.parentElement;
    groups.set(box, [...(groups.get(box) || []), el]);
  });
  groups.forEach((_, box) => eye.observe(box));
  calm.addEventListener('change', () => { live.forEach((a) => a.cancel()); live.clear(); });
  count('salary', 0, 96000, 1100, (n) => { $('[data-salary]').textContent = rub(n); });
})();
