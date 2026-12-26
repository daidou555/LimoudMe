const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
process.chdir(path.join(__dirname, '..'));
const read = file => JSON.parse(fs.readFileSync(file, 'utf8'));
const authors = read('auteurs.json');
const study = read('etude/halakha/michna-beroura/orah-haim/184.json');
const passages = study.units.flatMap(unit => unit.passages);

test('auteurs are unique and works remain separate from author identities', () => {
  const ids = authors.authors.map(author => author.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const author of authors.authors) {
    assert.ok(author.french);
    assert.ok(Array.isArray(author.works));
    assert.ok(Array.isArray(author.sources));
  }
  assert.equal(authors.authors.find(author => author.id === 'israel-meir-kagan').works.includes('Michna Beroura'), true);
});

test('each new attribution resolves to one author and a source', () => {
  const ids = new Set(authors.authors.map(author => author.id));
  for (const passage of passages) {
    if (passage.textAttribution) assert.ok(ids.has(passage.textAttribution.authorId));
    for (const contribution of passage.contributions || []) {
      assert.ok(ids.has(contribution.authorId), contribution.authorId);
      assert.ok(contribution.work);
      if (contribution.attribution === 'course-summary') assert.ok(contribution.notionUrl || contribution.authorId === 'limoud-me');
      else assert.ok(contribution.sourceUrl);
    }
    for (const comment of passage.rashi || []) assert.ok(ids.has(comment.authorId));
  }
  const course = passages[0].contributions.find(c => c.authorId === 'dan-mimran');
  assert.equal(course.attribution, 'course-summary');
  assert.match(course.explanation, /reste à confirmer/);
});

test('legacy study data remain readable without a migration', () => {
  const legacy = read('etude/berakhot/1/2a.json');
  assert.ok(legacy.unit.passages.every(p => Array.isArray(p.rashi)));
  assert.equal(legacy.unit.passages[0].contributions, undefined);
});

test('reader and author pages have valid inline JavaScript', () => {
  for (const file of ['etude.html','auteurs.html','index.html']) {
    const html = fs.readFileSync(file,'utf8');
    for (const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(match[1], {filename:file});
  }
  new vm.Script(fs.readFileSync('study-authors.js','utf8'));
  const contributionRenderer = fs.readFileSync('study-contributions.js','utf8');
  new vm.Script(contributionRenderer);
  assert.doesNotMatch(contributionRenderer, /append\([^)]*\)\.append\(/, 'Element.append() returns undefined; append linked paragraphs in separate calls');
});
