'use strict';
// A visual aid is optional, local and declarative. Never interpret HTML from the corpus.
const StudyVisuals = (() => {
  const nonempty = s => typeof s === 'string' && s.trim().length > 0;
  function valid(a) {
    if (!a || !nonempty(a.caption)) return false;
    if (a.type === 'image') return typeof a.src === 'string' && /^assets\/visuals\/(?:[a-z0-9_-]+\/)*[a-z0-9_-]+\.(?:svg|png|webp|jpg|jpeg)$/.test(a.src) && nonempty(a.alt);
    if (a.type === 'table') return Array.isArray(a.headers) && a.headers.length >= 2 && a.headers.length <= 4 && a.headers.every(nonempty) && Array.isArray(a.rows) && a.rows.length > 0 && a.rows.every(row => Array.isArray(row) && row.length === a.headers.length && row.every(nonempty));
    return false;
  }
  function el(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function figureFor(aid) {
    const figure = el('figure');
    figure.className = 'visual-figure';
    figure.append(el('figcaption', aid.caption));
    if (aid.type === 'table') {
      const wrap = el('div'); wrap.className = 'visual-scroll';
      const table = el('table'); table.setAttribute('aria-label', aid.caption);
      const head = el('thead'), tr = el('tr');
      for (const header of aid.headers) {
        const cell = el('th', header); cell.scope = 'col'; cell.dir = 'auto'; tr.append(cell);
      }
      head.append(tr); table.append(head);
      const body = el('tbody');
      for (const row of aid.rows) {
        const line = el('tr');
        for (const value of row) { const cell = el('td', value); cell.dir = 'auto'; line.append(cell); }
        body.append(line);
      }
      table.append(body); wrap.append(table); figure.append(wrap);
    } else {
      const img = el('img'); img.alt = aid.alt; img.loading = 'lazy'; img.decoding = 'async';
      img.addEventListener('error', () => { img.replaceWith(el('p', aid.alt)); }, {once:true});
      img.src = './' + aid.src; figure.append(img);
    }
    return figure;
  }
  function renderMany(container, aids) {
    container.replaceChildren();
    container.hidden = true;
    const items = Array.isArray(aids) ? aids.filter(valid) : [];
    if (!items.length) return;
    container.append(el('h3', items.length === 1 ? 'Aide visuelle' : 'Aides visuelles'));
    for (const aid of items) container.append(figureFor(aid));
    container.hidden = false;
  }
  function render(container, aid) {
    renderMany(container, [aid]);
  }
  return {valid, render, renderMany};
})();
