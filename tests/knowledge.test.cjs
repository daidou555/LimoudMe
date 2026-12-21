const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
process.chdir(path.join(__dirname, '..'));
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const knowledge = read('knowledge.json');
const courses = new Map();
function visit(node) {
  for (const c of node.courses || []) courses.set(c.id, read(c.file));
  for (const child of node.children || []) visit(child);
}
visit(read('bibliotheque.json'));

test('identifiants, domaines, sources et liens entre notions', () => {
  assert.equal(knowledge.version, 1);
  const ids = new Set(knowledge.notions.map(n => n.id));
  const domains = new Set(knowledge.domains.map(d => d.id));
  assert.equal(ids.size, knowledge.notions.length);
  assert.equal(domains.size, knowledge.domains.length);
  for (const n of knowledge.notions) {
    assert.match(n.id, /^[a-z0-9-]+$/);
    for (const key of ['hebrew','french','category','definition','explanation']) assert.ok(n[key]);
    assert.ok(n.domains.length && n.domains.every(d => domains.has(d)));
    assert.ok(n.corpora.length);
    assert.ok(n.sources.length && n.sources.every(s => s.name && new URL(s.url).protocol === 'https:'));
    assert.ok(n.related.every(id => ids.has(id) && id !== n.id));
    for (const r of n.references || []) {
      const course = courses.get(r.course);
      assert.ok(course, JSON.stringify(r));
      const unit = (course.units || [course.unit]).find(u => u.id === r.unit);
      assert.ok(unit && unit.passages.some(p => p.id === r.passage), JSON.stringify(r));
    }
    for (const a of n.visualAids || []) {
      assert.ok(a.caption);
      if (a.type === 'image') {
        assert.ok(a.alt && /^assets\/visuals\/[a-z0-9_/-]+\.(svg|png|webp|jpe?g)$/.test(a.src));
        assert.ok(fs.existsSync(a.src));
      } else {
        assert.equal(a.type, 'table');
        assert.ok(a.headers.length >= 2 && a.headers.length <= 4);
        assert.ok(a.rows.length && a.rows.every(row => row.length === a.headers.length));
      }
    }
  }
});

test('syntaxe JavaScript des pages et des modules', () => {
  new vm.Script(fs.readFileSync('study-knowledge.js','utf8'));
  for (const file of ['index.html','etude.html','referentiel.html']) {
    const html = fs.readFileSync(file,'utf8');
    for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1], {filename:file});
  }
});

test('recherche et liens contextuels', () => {
  const context = vm.createContext({URLSearchParams});
  vm.runInContext(fs.readFileSync('study-knowledge.js','utf8') + ';globalThis.knowledge = StudyKnowledge;', context);
  const api = context.knowledge;
  assert.equal(api.normalize('תְּרוּמָה'), api.normalize('תרומה'));
  assert.equal(api.normalize('Térouma'), 'terouma');
  assert.equal(api.forPassage(knowledge,'bikourim2','bikourim-2-4','p1')[0].id,'bikourim');
  assert.match(api.studyUrl({course:'bikourim2',unit:'bikourim-2-4',passage:'p1'}), /passage=p1/);
});

test('Berakhot amouds restent ordonnés et leurs unités sont navigables', () => {
  const root = read('bibliotheque.json');
  let berakhot;
  function find(node) {
    for (const child of node.children || []) {
      if (child.id === '1' && (child.courses || []).some(c => c.id === 'berakhot')) berakhot = child;
      find(child);
    }
  }
  find(root);
  assert.deepEqual(berakhot.courses.map(c => c.id), ['berakhot','berakhot2b']);
  const a = read(berakhot.courses[0].file).unit;
  const b = read(berakhot.courses[1].file).unit;
  assert.equal(a.name, '2a — ב ע״א');
  assert.equal(b.name, '2b — ב ע״ב');
  assert.equal(b.passages[0].id, 'p1');
});
