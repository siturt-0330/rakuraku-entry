// e2r の「学校検索」などのポップアップの動きを記録する。DevTools のコンソールに貼って Enter。
// そのあと画面で操作し、最後にコンソールで  copy(__rec())  と打つと、記録がクリップボードに入る。
// セッション ID（P2SESSION など）は記録から消す。入力欄の値は学校・学部・学科の欄だけ残す。
(() => {
  const log = [];
  const scrub = (s) => String(s).replace(/(P2SESSION|SESSION|sid|token)=[^&'"\s]*/gi, '$1=X');あ
  const clean = (root) => {
    const c = root.cloneNode(true);
    c.querySelectorAll?.('script,style').forEach((e) => e.remove());
    c.querySelectorAll?.('select').forEach((s) => { const o = [...s.options]; if (o.length > 12) o.slice(6, -3).forEach((x) => x.remove()); });
    return scrub(c.outerHTML ?? '').replace(/\s+/g, ' ').slice(0, 20000);
  };
  const push = (type, data) => log.push({ t: Math.round(performance.now()), type, ...data });

  // 通信（XHR・fetch）の URL と返事
  const open = XMLHttpRequest.prototype.open;
  XMLHttpRequest.prototype.open = function (m, u, ...r) { this.__u = `${m} ${u}`; return open.call(this, m, u, ...r); };
  const send = XMLHttpRequest.prototype.send;
  XMLHttpRequest.prototype.send = function (body) {
    this.addEventListener('load', () => push('xhr', { url: scrub(this.__u), body: scrub(body ?? '').slice(0, 500), res: scrub(this.responseText ?? '').slice(0, 6000) }));
    return send.call(this, body);
  };
  const f = window.fetch;
  window.fetch = async (...a) => { const r = await f(...a); r.clone().text().then((t) => push('fetch', { url: scrub(a[0]), res: scrub(t).slice(0, 6000) })); return r; };

  // クリックしたもの
  const onClick = (e) => {
    const el = e.target.closest('a,button,input,td,li,span,div');
    push('click', { tag: el?.tagName, text: (el?.value || el?.textContent || '').trim().slice(0, 60), onclick: scrub(el?.getAttribute?.('onclick') ?? ''), href: scrub(el?.getAttribute?.('href') ?? ''), html: scrub(el?.outerHTML ?? '').slice(0, 400) });
  };
  document.addEventListener('click', onClick, true);
  document.addEventListener('change', (e) => push('change', { name: e.target.name, value: e.target.value }), true);

  // 画面の変化（ポップアップが開く・一覧が出る）。iframe の中も見る
  let timer;
  const snap = () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      const pops = [...document.querySelectorAll('body *')].filter((e) => {
        const s = getComputedStyle(e);
        return (s.position === 'fixed' || s.position === 'absolute') && +s.zIndex > 0 && e.offsetWidth > 200 && e.offsetHeight > 150;
      });
      const frames = [...document.querySelectorAll('iframe')].map((fr) => {
        try { return { src: scrub(fr.src), html: clean(fr.contentDocument.body) }; } catch { return { src: scrub(fr.src), html: '(別のサイト)' }; }
      });
      push('dom', { popups: pops.slice(0, 3).map(clean), frames });
    }, 400);
  };
  new MutationObserver(snap).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['style', 'class'] });
  const hook = (fr) => fr.addEventListener('load', () => {
    try {
      const d = fr.contentDocument;
      d.addEventListener('click', onClick, true);
      new MutationObserver(snap).observe(d.body, { childList: true, subtree: true });
      snap();
    } catch {}
  });
  document.querySelectorAll('iframe').forEach(hook);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => n.tagName === 'IFRAME' && hook(n)))).observe(document.body, { childList: true, subtree: true });

  // 学校検索のボタンと、それが呼ぶ関数の中身
  const b = [...document.querySelectorAll('input[type=button],button,a')].find((x) => /学校検索/.test(x.value || x.textContent));
  const oc = b?.getAttribute('onclick') ?? '';
  const fns = [...new Set([...oc.matchAll(/([A-Za-z_$][\w$]*)\s*\(/g)].map((m) => m[1]))];
  push('button', { onclick: scrub(oc), fns: fns.map((n) => ({ n, src: scrub(String(window[n] ?? '')).slice(0, 4000) })), scripts: [...document.scripts].map((s) => scrub(s.src)).filter(Boolean) });

  window.__rec = () => {
    const fields = Object.fromEntries([...document.querySelectorAll('input[type=text],input[type=hidden]')].filter((i) => /^I2[234]|school|gakko|gakubu|gakka/i.test(i.name)).map((i) => [i.name, i.value]));
    return JSON.stringify({ log, fields }, null, 1);
  };
  console.log('記録を始めました。学校検索で操作したら  copy(__rec())  と打ってください');
})();
