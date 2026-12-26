'use strict';
// New attributed entries are optional. Legacy rashi[] comments remain supported by the reader.
const StudyContributions = (() => {
  function node(tag,text) {
    const element = document.createElement(tag);
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function safeLink(name,url) {
    try {
      const parsed = new URL(url, location.href);
      if (!['https:','http:'].includes(parsed.protocol) && parsed.origin !== location.origin) return null;
      const link = node('a',name); link.href = parsed.href;
      if (parsed.origin !== location.origin) {link.target='_blank';link.rel='noopener noreferrer'}
      return link;
    } catch { return null }
  }
  function label(block,title,value) {
    if (!value) return;
    block.append(node('h4',title));
    if (typeof value === 'string') block.append(StudyMarkdown.block(value));
    else if (Array.isArray(value)) for (const part of value) block.append(StudyMarkdown.block(part));
  }
  function render(container, contributions, authors) {
    container.replaceChildren();
    const entries = Array.isArray(contributions) ? contributions.filter(c => c && (c.authorId || c.author) && (c.work || c.reference || c.originalText || c.explanation)) : [];
    container.hidden = entries.length === 0;
    if (!entries.length) return;
    container.append(node('h3','Éclairages et commentaires'));
    for (const contribution of entries) {
      const details=node('details');details.className='contribution';
      const summary=node('summary');
      const author=StudyAuthors.find(authors,contribution.authorId);
      summary.textContent=(author?.french||contribution.author||'Contribution')+' · '+(contribution.work||contribution.type||'Éclairage');
      details.append(summary);
      const body=node('div');body.className='contribution-body';
      const authorLink=author&&safeLink(author.french,StudyAuthors.url(author.id));
      if(authorLink){const byline=node('p','Auteur : ');byline.append(authorLink);body.append(byline)}
      const citation=[contribution.work,contribution.reference].filter(Boolean).join(' · ');
      if(citation)body.append(node('p',citation));
      if(contribution.attribution==='course-summary') body.append(node('p','Synthèse du cours, reformulée pour cette étude. Ce passage n’est pas une citation verbatim.'));
      if(contribution.attribution==='exact-quote') body.append(node('p','Citation exacte signalée par la source.'));
      if(contribution.date)body.append(node('p','Date du cours : '+contribution.date));
      if(contribution.originalText) {
        body.append(node('h4','Texte original'));
        const original=node('blockquote',contribution.originalText);
        if(contribution.originalLanguage==='hebrew'||contribution.originalLanguage==='aramaic'){original.lang='he';original.dir='rtl';original.classList.add('he','contribution-original')}
        body.append(original);
      }
      label(body,'Traduction',contribution.translation);
      label(body,'Explication pédagogique',contribution.explanation);
      if(contribution.sourceUrl){const link=safeLink(contribution.sourceLabel||'Consulter la source',contribution.sourceUrl);if(link){const line=node('p');line.append(link);body.append(line)}}
      if(contribution.notionUrl){const link=safeLink('Ouvrir le cours dans Notion',contribution.notionUrl);if(link){const line=node('p');line.append(link);body.append(line)}}
      details.append(body);container.append(details);
    }
  }
  return {render};
})();
