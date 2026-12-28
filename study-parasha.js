'use strict';
const StudyParasha = (() => {
  const calendarUrl = 'https://www.sefaria.org/api/calendars';
  const textUrl = 'https://www.sefaria.org/api/v3/texts/';
  const torahEdition = 'Miqra according to the Masorah';
  const frenchEdition = 'Bible du Rabbinat 1899 [fr]';
  const rashiEdition = "Pentateuch with Rashi's commentary by M. Rosenbaum and A.M. Silbermann, 1929-1934";
  const progressPrefix = 'limoudme.paracha.calendar.v1';
  const rashiCache = new Map();
  let localRashiPromise = null;

  function aliyahIndexForDate(isoDate) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) throw Error('Date invalide.');
    const date = new Date(isoDate + 'T00:00:00Z');
    if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate) throw Error('Date invalide.');
    return date.getUTCDay();
  }
  function browserTimeZone() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Europe/Paris'; }
    catch (error) { return 'Europe/Paris'; }
  }
  function dateInZone(timeZone, now = new Date()) {
    const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).formatToParts(now);
    const values = Object.fromEntries(parts.filter(part => part.type !== 'literal').map(part => [part.type, part.value]));
    return values.year + '-' + values.month + '-' + values.day;
  }
  async function json(url) {
    const response = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-cache' });
    if (!response.ok) throw Error('Sefaria a répondu HTTP ' + response.status + '.');
    return response.json();
  }
  function referenceParts(reference) {
    const match = /^(.+?)\s+(\d+):(\d+)-(?:(\d+):)?(\d+)$/.exec(reference);
    if (!match) throw Error('Référence de montée Sefaria inattendue : ' + reference);
    return { book: match[1], startChapter: Number(match[2]), startVerse: Number(match[3]), endChapter: Number(match[4] || match[2]), endVerse: Number(match[5]) };
  }
  function chapterRows(value) {
    if (!Array.isArray(value)) return [];
    return value.every(item => typeof item === 'string') ? [value] : value.flatMap(chapterRows);
  }
  function verseSegments(value, reference) {
    const parts = referenceParts(reference);
    const rows = chapterRows(value);
    const result = [];
    rows.forEach((row, chapterOffset) => {
      const chapter = parts.startChapter + chapterOffset;
      const firstVerse = chapter === parts.startChapter ? parts.startVerse : 1;
      row.forEach((text, verseOffset) => result.push({
        reference: parts.book + ' ' + chapter + ':' + (firstVerse + verseOffset),
        text: typeof text === 'string' ? text : ''
      }));
    });
    if (!result.length) throw Error('Sefaria n’a renvoyé aucun verset.');
    return result;
  }
  function textVersion(payload, title, language) {
    return (payload.versions || []).find(version =>
      version.versionTitle === title && version.languageFamilyName === language
    ) || null;
  }
  function cleanText(value) {
    const parser = new DOMParser();
    const text = parser.parseFromString(String(value || ''), 'text/html').body.textContent || '';
    return text.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim();
  }
  async function calendarData({ diaspora = true, date = null, timeZone = browserTimeZone() } = {}) {
    const selectedDate = date || dateInZone(timeZone);
    const day = aliyahIndexForDate(selectedDate);
    const [year, month, dayOfMonth] = selectedDate.split('-');
    const calendarQuery = new URLSearchParams({ year, month, day: dayOfMonth, timezone: timeZone, diaspora: diaspora ? '1' : '0' });
    const calendar = await json(calendarUrl + '?' + calendarQuery.toString());
    const weekly = (calendar.calendar_items || []).find(item => item.title?.en === 'Parashat Hashavua');
    const aliyot = weekly?.extraDetails?.aliyot;
    if (!Array.isArray(aliyot) || aliyot.length < 7) throw Error('Le calendrier Sefaria ne fournit pas les sept montées de la paracha.');
    return { weekly, aliyot: aliyot.slice(0, 7), day, diaspora };
  }
  function parashaName(weekly) {
    return weekly.displayValue?.he || weekly.displayValue?.en || 'Paracha';
  }
  function parashaSlug(weekly) {
    return String(weekly.displayValue?.en || weekly.displayValue?.he || 'paracha').normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'paracha';
  }
  function routeFor(weekly, diaspora) {
    return 'paracha-' + parashaSlug(weekly) + '-' + (diaspora ? 'diaspora' : 'israel');
  }
  function sourcesFor(reference) {
    const sourceRef = encodeURIComponent(reference).replace(/%20/g, '.').replace(/%3A/g, '.').replace(/%2D/g, '-');
    return [
      { name: 'Miqra according to the Masorah · CC BY-SA · Sefaria', url: 'https://www.sefaria.org/' + sourceRef + '?lang=he&vhe=hebrew%7CMiqra_according_to_the_Masorah' },
      { name: 'Bible du Rabbinat 1899 [fr] · domaine public · Sefaria', url: 'https://www.sefaria.org/' + sourceRef + '?lang=fr&ven=french%7CBible_du_Rabbinat_1899_%5Bfr%5D' },
      { name: 'Rachi sur la Torah · hébreu · domaine public · Sefaria', url: 'https://www.sefaria.org/Rashi_on_' + sourceRef + '?lang=he' }
    ];
  }
  async function buildAliyah(weekly, reference, aliyahNumber, diaspora) {
    const query = new URL(textUrl + encodeURIComponent(reference));
    query.searchParams.append('version', 'hebrew|' + torahEdition);
    query.searchParams.append('version', 'french|' + frenchEdition);
    query.searchParams.set('return_format', 'text_only');
    const textData = await json(query.href);
    const hebrewVersion = textVersion(textData, torahEdition, 'hebrew');
    if (!hebrewVersion) throw Error('L’édition hébraïque avec té’amim n’est pas disponible.');
    const hebrewVerses = verseSegments(hebrewVersion.text, reference);
    const frenchVersion = textVersion(textData, frenchEdition, 'french');
    const frenchVerses = frenchVersion ? verseSegments(frenchVersion.text, reference) : [];
    if (frenchVerses.length && frenchVerses.length !== hebrewVerses.length) throw Error('Les versets hébreux et français ne correspondent pas.');
    const portions = referenceParts(reference);
    const name = parashaName(weekly);
    const verses = hebrewVerses.map((verse, index) => {
      const french = frenchVerses[index]?.text ? cleanText(frenchVerses[index].text) : '';
      return {
        id: 'verse-' + index,
        kind: 'Paracha',
        title: verse.reference,
        reference: verse.reference,
        text: cleanText(verse.text),
        translation: [french || 'La traduction française de ce verset est indisponible dans l’édition sélectionnée.'],
        explanation: '',
        rashi: []
      };
    });
    return {
      portions,
      unit: {
        id: 'paracha-' + parashaSlug(weekly) + '-' + (diaspora ? 'diaspora' : 'israel') + '-aliyah-' + aliyahNumber,
        name: 'Montée ' + aliyahNumber + ' — ' + name,
        passages: verses,
        summary: [],
        quiz: []
      }
    };
  }
  async function load({ diaspora = true, date = null, timeZone = browserTimeZone() } = {}) {
    const info = await calendarData({ diaspora, date, timeZone });
    const aliyahNumber = info.day + 1;
    const reference = info.aliyot[info.day];
    const built = await buildAliyah(info.weekly, reference, aliyahNumber, diaspora);
    const name = parashaName(info.weekly);
    return {
      route: routeFor(info.weekly, diaspora),
      calendarMode: diaspora ? 'Diaspora' : 'Israël',
      data: {
        domain: 'Tanakh',
        tractate: { id: 'torah', name: 'Torah', hebrew: 'תורה' },
        chapter: { id: String(built.portions.startChapter), name },
        commentary: 'Rachi',
        sources: sourcesFor(reference),
        catalogNote: 'Calendrier ' + (diaspora ? 'Diaspora' : 'Israël') + ' · Montée ' + aliyahNumber + ' sur 7 · textes de Sefaria.',
        unit: built.unit
      },
      units: null
    };
  }
  async function loadWeek({ diaspora = true, date = null, timeZone = browserTimeZone() } = {}) {
    const info = await calendarData({ diaspora, date, timeZone });
    const built = await Promise.all(info.aliyot.map((reference, index) => buildAliyah(info.weekly, reference, index + 1, diaspora)));
    const first = referenceParts(info.aliyot[0]), last = referenceParts(info.aliyot[6]);
    const wholeReference = first.book + ' ' + first.startChapter + ':' + first.startVerse + '-' + last.endChapter + ':' + last.endVerse;
    const name = parashaName(info.weekly);
    return {
      route: routeFor(info.weekly, diaspora),
      calendarMode: diaspora ? 'Diaspora' : 'Israël',
      data: {
        domain: 'Tanakh',
        tractate: { id: 'torah', name: 'Torah', hebrew: 'תורה' },
        chapter: { id: String(first.startChapter), name },
        commentary: 'Rachi',
        sources: sourcesFor(wholeReference),
        catalogNote: 'Calendrier ' + (diaspora ? 'Diaspora' : 'Israël') + ' · choisissez l’une des 7 montées de ' + name + '. Textes de Sefaria.'
      },
      units: built.map(item => item.unit)
    };
  }
  async function localRashiEntries() {
    if (!localRashiPromise) {
      localRashiPromise = (async () => {
        try {
          const response = await fetch('./etude/paracha/rashi.json', { headers: { Accept: 'application/json' }, cache: 'no-cache' });
          if (!response.ok) return [];
          const payload = await response.json();
          return Array.isArray(payload.entries) ? payload.entries.filter(entry =>
            entry && typeof entry.reference === 'string' && Number.isInteger(entry.commentIndex) && entry.commentIndex >= 0
          ) : [];
        } catch (error) {
          return [];
        }
      })();
    }
    return localRashiPromise;
  }
  async function rashi(reference) {
    if (rashiCache.has(reference)) return rashiCache.get(reference);
    const promise = (async () => {
      const sourcePromise = (async () => {
        const query = new URL(textUrl + encodeURIComponent('Rashi on ' + reference));
        query.searchParams.append('version', 'hebrew|' + rashiEdition);
        query.searchParams.set('return_format', 'text_only');
        const payload = await json(query.href);
        const version = textVersion(payload, rashiEdition, 'hebrew');
        if (!version) throw Error('Le texte hébreu de Rachi n’est pas disponible.');
        return chapterRows(version.text).flat().map(cleanText);
      })();
      const [sourceResult, entries] = await Promise.allSettled([sourcePromise, localRashiEntries()]);
      const sourceComments = sourceResult.status === 'fulfilled' ? sourceResult.value : [];
      const localComments = entries.status === 'fulfilled'
        ? entries.value.filter(entry => entry.reference === reference).sort((a, b) => a.commentIndex - b.commentIndex)
        : [];
      if (sourceResult.status === 'rejected' && !localComments.length) throw sourceResult.reason;
      const byIndex = new Map(localComments.map(entry => [entry.commentIndex, entry]));
      const count = Math.max(sourceComments.length, ...localComments.map(entry => entry.commentIndex + 1), 0);
      return Array.from({ length: count }, (_, commentIndex) => {
        const local = byIndex.get(commentIndex) || {};
        return {
          reference: local.commentaryReference || 'Rashi on ' + reference,
          commentIndex,
          text: cleanText(local.hebrewText) || sourceComments[commentIndex] || '',
          translation: typeof local.translation === 'string' ? local.translation : '',
          explanation: typeof local.explanation === 'string' ? local.explanation : ''
        };
      }).filter(comment => comment.text || comment.translation || comment.explanation);
    })().catch(error => { rashiCache.delete(reference); throw error; });
    rashiCache.set(reference, promise);
    return promise;
  }
  return { load, loadWeek, rashi, aliyahIndexForDate };
})();