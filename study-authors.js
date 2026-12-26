'use strict';
// One small shared registry keeps author identity separate from work titles.
const StudyAuthors = (() => {
  let registry;
  async function load() {
    if (!registry) registry = fetch('./auteurs.json', {cache:'no-cache'}).then(response => {
      if (!response.ok) throw Error('auteurs.json : HTTP ' + response.status);
      return response.json();
    }).then(data => {
      if (data.version !== 1 || !Array.isArray(data.authors)) throw Error('Référentiel des auteurs invalide');
      const ids = new Set();
      for (const author of data.authors) {
        if (!author.id || !author.french || ids.has(author.id)) throw Error('Fiche auteur invalide : ' + author.id);
        ids.add(author.id);
      }
      return data;
    }).catch(error => {registry = null; throw error});
    return registry;
  }
  function find(data,id) { return data?.authors.find(author => author.id === id) || null; }
  function url(id) { return './auteurs.html#' + encodeURIComponent(id); }
  return {load,find,url};
})();
