'use strict';
// A single recursive catalogue drives both navigation and study routes.
const StudyLibrary = (() => {
  let manifest;
  const courseCache = new Map();
  async function json(path) {
    const response = await fetch('./' + path, {cache:'no-cache'});
    if (!response.ok) throw Error(path + ' : HTTP ' + response.status);
    return response.json();
  }
  async function load() {
    if (!manifest) {
      manifest = json('bibliotheque.json').then(root => {
        if (root.version !== 1 || !Array.isArray(root.children)) throw Error('Bibliothèque invalide');
        const routes = new Set(), slug = /^[a-z0-9][a-z0-9-]*$/;
        function visit(node) {
          const ids = new Set();
          for (const child of node.children || []) {
            if (!slug.test(child.id) || !child.label || ids.has(child.id)) throw Error('Dossier invalide : ' + child.id);
            ids.add(child.id); visit(child);
          }
          for (const course of node.courses || []) {
            const hasLocalFile = typeof course.file === 'string' && /^etude\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/.test(course.file);
            const hasDynamicHref = typeof course.href === 'string' && course.href.length > 0;
            if (!slug.test(course.id) || routes.has(course.id) || (!hasLocalFile && !hasDynamicHref)) throw Error('Parcours invalide : ' + course.id);
            routes.add(course.id);
          }
        }
        visit(root); return root;
      }).catch(error => {manifest = null; throw error});
    }
    return manifest;
  }
  function trail(root, path) {
    const result = []; let node = root;
    for (const id of path) {
      node = (node.children || []).find(child => child.id === id);
      if (!node) return null;
      result.push(node);
    }
    return result;
  }
  function findCourse(root, id, path = []) {
    const course = (root.courses || []).find(item => item.id === id);
    if (course) return {course, path};
    for (const child of root.children || []) {
      const match = findCourse(child, id, [...path, child.id]);
      if (match) return match;
    }
    return null;
  }
  function loadCourse(course) {
    if (!courseCache.has(course.file)) {
      courseCache.set(course.file, json(course.file).then(data => {
        const units = data.units || [data.unit];
        if (!units.length || units.some(u => !u?.id || !u.name || !u.passages?.length || !u.quiz?.length) || new Set(units.map(u => u.id)).size !== units.length) throw Error('Unités invalides : ' + course.id);
        return {data, units};
      }).catch(error => {courseCache.delete(course.file); throw error}));
    }
    return courseCache.get(course.file);
  }
  const folderUrl = (path = []) => './index.html' + (path.length ? '#/' + path.map(encodeURIComponent).join('/') : '');
  function studyUrl(course, unit) {
    const params = new URLSearchParams({parcours:course.id});
    if (unit) params.set('unite', unit.id);
    return './etude.html?' + params;
  }
  return {load, trail, findCourse, loadCourse, folderUrl, studyUrl};
})();
