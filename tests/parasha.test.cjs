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

test('mappe dimanche à la montée 1 et lundi à la montée 2', () => {
  const api = loadModule(() => { throw new Error('fetch non attendu'); });
  assert.equal(api.aliyahIndexForDate('2026-12-27'), 0);
  assert.equal(api.aliyahIndexForDate('2026-12-28'), 1);
  assert.equal(api.aliyahIndexForDate('2026-12-26'), 6);
});

test('charge la montée du dimanche Chémot 1:1–17', async () => {
  const calls = [];
  const aliyot = ['Exodus 1:1-1:17', 'Exodus 1:18-2:10', 'Exodus 2:11-2:25', 'Exodus 3:1-3:15', 'Exodus 3:16-4:17', 'Exodus 4:18-4:31', 'Exodus 5:1-6:1', 'Exodus 5:22-6:1'];
  const api = loadModule(async url => {
    const parsed = new URL(url);
    calls.push(parsed.pathname);
    if (parsed.pathname === '/api/calendars') return { ok: true, json: async () => ({ calendar_items: [{
      title: { en: 'Parashat Hashavua' }, displayValue: { en: 'Shemot', he: 'שמות' }, extraDetails: { aliyot }
    }] }) };
    return { ok: true, json: async () => ({ versions: [
      { versionTitle: 'Miqra according to the Masorah', languageFamilyName: 'hebrew', text: Array.from({ length: 17 }, (_, i) => 'hebreu-' + (i + 1)) },
      { versionTitle: 'Bible du Rabbinat 1899 [fr]', languageFamilyName: 'french', text: Array.from({ length: 17 }, (_, i) => 'français-' + (i + 1)) }
    ] }) };
  });
  const result = await api.load({ diaspora: true, date: '2026-12-27', timeZone: 'Europe/Paris' });
  assert.equal(result.data.unit.passages.length, 17);
  assert.equal(result.data.unit.passages[0].reference, 'Exodus 1:1');
  assert.equal(result.data.unit.passages.at(-1).reference, 'Exodus 1:17');
  assert.deepEqual(calls, ['/api/calendars', '/api/v3/texts/Exodus%201%3A1-1%3A17']);
});

test('charge la montée du lundi et garde les versets reliés à leur référence', async () => {
  const aliyot = [
    'Exodus 1:1-1:17', 'Exodus 1:18-2:10', 'Exodus 2:11-2:25', 'Exodus 3:1-3:15',
    'Exodus 3:16-4:17', 'Exodus 4:18-4:31', 'Exodus 5:1-6:1', 'Exodus 5:22-6:1'
  ];
  const hebrewRows = [Array.from({ length: 5 }, (_, i) => 'hébreu-' + (18 + i)), Array.from({ length: 10 }, (_, i) => 'hébreu-' + (i + 1))];
  const frenchRows = [Array.from({ length: 5 }, (_, i) => 'français-' + (18 + i)), Array.from({ length: 10 }, (_, i) => 'français-' + (i + 1))];
  let textUrl;
  const api = loadModule(async url => {
    const parsed = new URL(url);
    if (parsed.pathname === '/api/calendars') {
      assert.equal(parsed.searchParams.get('year'), '2026');
      assert.equal(parsed.searchParams.get('month'), '12');
      assert.equal(parsed.searchParams.get('day'), '28');
      return { ok: true, json: async () => ({ calendar_items: [{
        title: { en: 'Parashat Hashavua' }, displayValue: { en: 'Shemot', he: 'שמות' }, extraDetails: { aliyot }
      }] }) };
    }
    textUrl = parsed;
    return { ok: true, json: async () => ({ versions: [
      { versionTitle: 'Miqra according to the Masorah', languageFamilyName: 'hebrew', text: hebrewRows },
      { versionTitle: 'Bible du Rabbinat 1899 [fr]', languageFamilyName: 'french', text: frenchRows }
    ] }) };
  });
  const result = await api.load({ diaspora: true, date: '2026-12-28', timeZone: 'Europe/Paris' });
  assert.equal(result.data.unit.passages.length, 15);
  assert.equal(result.data.unit.passages[0].reference, 'Exodus 1:18');
  assert.equal(result.data.unit.passages[4].reference, 'Exodus 1:22');
  assert.equal(result.data.unit.passages[5].reference, 'Exodus 2:1');
  assert.equal(result.data.unit.passages.at(-1).reference, 'Exodus 2:10');
  assert.equal(result.data.unit.passages[0].translation[0], 'français-18');
  assert.equal(result.data.unit.name, 'Montée 2 — שמות');
  assert.equal(textUrl.pathname, '/api/v3/texts/Exodus%201%3A18-2%3A10');
  assert.equal(textUrl.searchParams.getAll('version').length, 2);
});

test('Rachi est récupéré à la demande depuis une version du domaine public', async () => {
  let calls = 0;
  const api = loadModule(async url => {
    if (url === './etude/paracha/rashi.json') return { ok: true, json: async () => ({ version: 1, entries: [] }) };
    calls++;
    const parsed = new URL(url);
    assert.equal(decodeURIComponent(parsed.pathname.split('/').pop()), 'Rashi on Exodus 1:1');
    return { ok: true, json: async () => ({ versions: [
      { versionTitle: "Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934", languageFamilyName: 'hebrew', text: [['רש״י']]}
    ] }) };
  });
  assert.equal(calls, 0);
  const comments = await api.rashi('Exodus 1:1');
  assert.equal(comments[0].text, 'רש״י');
  assert.equal(comments[0].translation, '');
  assert.equal(calls, 1);
});
test('charge les sept montées de la semaine dans l’ordre et en un parcours commun', async () => {
  const aliyot = [
    'Exodus 1:1-1:17', 'Exodus 1:18-1:22', 'Exodus 2:1-2:5', 'Exodus 2:6-2:10',
    'Exodus 3:1-3:5', 'Exodus 3:6-3:10', 'Exodus 3:11-3:15'
  ];
  const requests = [];
  const api = loadModule(async url => {
    const parsed = new URL(url);
    requests.push(parsed.pathname);
    if (parsed.pathname === '/api/calendars') return { ok: true, json: async () => ({ calendar_items: [{
      title: { en: 'Parashat Hashavua' }, displayValue: { en: 'Shemot', he: 'שמות' }, extraDetails: { aliyot }
    }] }) };
    const reference = decodeURIComponent(parsed.pathname.split('/').pop());
    const match = /Exodus (\d+):(\d+)-(?:(\d+):)?(\d+)/.exec(reference);
    const startChapter = Number(match[1]), startVerse = Number(match[2]), endChapter = Number(match[3] || match[1]), endVerse = Number(match[4]);
    const count = endChapter === startChapter ? endVerse - startVerse + 1 : 1;
    return { ok: true, json: async () => ({ versions: [
      { versionTitle: 'Miqra according to the Masorah', languageFamilyName: 'hebrew', text: Array.from({ length: count }, () => 'hebreu') },
      { versionTitle: 'Bible du Rabbinat 1899 [fr]', languageFamilyName: 'french', text: Array.from({ length: count }, () => 'français') }
    ] }) };
  });
  const result = await api.loadWeek({ diaspora: true, date: '2026-12-28', timeZone: 'Europe/Paris' });
  assert.equal(result.units.length, 7);
  assert.equal(result.units[0].name, 'Montée 1 — שמות');
  assert.equal(result.units[6].name, 'Montée 7 — שמות');
  assert.equal(result.units[1].passages[0].reference, 'Exodus 1:18');
  assert.equal(result.units[6].passages.at(-1).reference, 'Exodus 3:15');
  assert.equal(requests.filter(path => path === '/api/calendars').length, 1);
  assert.equal(requests.filter(path => path.startsWith('/api/v3/texts/')).length, 7);
});
