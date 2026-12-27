const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function loadModule(fetchImpl) {
  const context = {
    fetch: fetchImpl,
    URL,
    URLSearchParams,
    Date,
    Intl,
    Map,
    Error,
    DOMParser: class {
      parseFromString(value) {
        return { body: { textContent: String(value).replace(/<[^>]*>/g, '') } };
      }
    }
  };
  vm.runInNewContext(fs.readFileSync(require.resolve('../study-parasha.js'), 'utf8') + '\nthis.result = StudyParasha;', context);
  return context.result;
}

test('fusionne traduction locale avec le texte hébreu récupéré à la demande', async () => {
  const api = loadModule(async url => {
    if (url === './etude/paracha/rashi.json') return { ok: true, json: async () => ({ version: 1, entries: [{
      id: 'rashi-exodus-1-1-1', reference: 'Exodus 1:1', commentaryReference: 'Rashi on Exodus 1:1',
      commentIndex: 0, hebrewText: '', translation: 'Traduction intégrale.', explanation: 'Précision pédagogique.'
    }] }) };
    return { ok: true, json: async () => ({ versions: [{
      versionTitle: "Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934",
      languageFamilyName: 'hebrew', text: ['Commentaire vocalisé']
    }] }) };
  });
  const result = await api.rashi('Exodus 1:1');
  assert.equal(result.length, 1);
  assert.equal(result[0].text, 'Commentaire vocalisé');
  assert.equal(result[0].translation, 'Traduction intégrale.');
  assert.equal(result[0].explanation, 'Précision pédagogique.');
});

test('laisse accessible le commentaire original quand il n’y a pas encore de traduction locale', async () => {
  const api = loadModule(async url => {
    if (url === './etude/paracha/rashi.json') return { ok: true, json: async () => ({ version: 1, entries: [] }) };
    return { ok: true, json: async () => ({ versions: [{
      versionTitle: "Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934",
      languageFamilyName: 'hebrew', text: ['Rachi en hébreu']
    }] }) };
  });
  const result = await api.rashi('Exodus 1:2');
  assert.equal(result[0].text, 'Rachi en hébreu');
  assert.equal(result[0].translation, '');
});

test('conserve un contenu local même si la source Sefaria est indisponible', async () => {
  const api = loadModule(async url => {
    if (url === './etude/paracha/rashi.json') return { ok: true, json: async () => ({ version: 1, entries: [{
      id: 'rashi-exodus-1-3-1', reference: 'Exodus 1:3', commentaryReference: 'Rashi on Exodus 1:3',
      commentIndex: 0, hebrewText: 'טקסט vocalisé', translation: 'Traduction locale.'
    }] }) };
    return { ok: false, status: 503 };
  });
  const result = await api.rashi('Exodus 1:3');
  assert.equal(result[0].text, 'טקסט vocalisé');
  assert.equal(result[0].translation, 'Traduction locale.');
});
