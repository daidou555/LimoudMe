'use strict';
// Shared catalogue and links. Study progress is never written by this module.
const StudyKnowledge = (() => {
  let catalogue;
  function load() {
    if (!catalogue) catalogue = fetch('./knowledge.json', {cache:'no-cache'}).then(response => {
      if (!response.ok) throw Error('HTTP ' + response.status);
      return response.json();
    }).then(data => {
      if (data.version !== 1 || !Array.isArray(data.domains) || !Array.isArray(data.notions)) throw Error('Référentiel invalide');
      return data;
    }).catch(error => { catalogue = null; throw error });
    return catalogue;
  }
  function normalize(text) {
    return String(text || '').normalize('NFD').replace(/\p{M}/gu,'').toLocaleLowerCase('fr').replace(/[’']/g,'').trim();
  }
  function forPassage(data, course, unit, passage) {
    return data.notions.filter(n => (n.references || []).some(r => r.course === course && r.unit === unit && r.passage === passage));
  }
  function notionUrl(id) { return './referentiel.html#' + encodeURIComponent(id); }
  function studyUrl(ref) {
    return './etude.html?' + new URLSearchParams({parcours:ref.course, unite:ref.unit, passage:ref.passage});
  }
  function el(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function link(label, href) {
    const a = el('a', label); a.href = href; return a;
  }
  function content(container, notion, data, onRelated) {
    container.replaceChildren();
    const title = el('h2', notion.french + ' · ');
    const he = el('span', notion.hebrew); he.dir = 'rtl'; he.lang = 'he'; title.append(he); container.append(title);
    container.append(el('p', notion.definition));
    if (notion.explanation) {
      const body = el('div');
      if (typeof StudyMarkdown !== 'undefined') StudyMarkdown.render(body, notion.explanation);
      else body.textContent = notion.explanation;
      container.append(body);
    }
    if (notion.example) container.append(el('h3','Exemple'), el('p',notion.example));
    if (typeof StudyVisuals !== 'undefined') {
      const visuals = el('section'); visuals.className = 'visual-aid';
      StudyVisuals.renderMany(visuals, notion.visualAids); container.append(visuals);
    }
    const sources = el('ul');
    for (const s of notion.sources || []) {
      const li = el('li');
      try {
        const url = new URL(s.url);
        if (!['https:','http:'].includes(url.protocol)) continue;
        const a = link(s.name, url.href); a.target = '_blank'; a.rel = 'noopener noreferrer'; li.append(a);
      } catch { continue }
      sources.append(li);
    }
    if (sources.childElementCount) container.append(el('h3','Sources'), sources);
    const related = el('div');
    for (const id of notion.related || []) {
      const other = data.notions.find(n => n.id === id);
      if (!other) continue;
      const a = link(other.french, notionUrl(id));
      if (onRelated) a.onclick = event => { event.preventDefault(); onRelated(other) };
      related.append(a, document.createTextNode(' · '));
    }
    if (related.childElementCount) container.append(el('h3','Notions associées'), related);
  }
  return {load, normalize, forPassage, notionUrl, studyUrl, el, link, content};
})();
