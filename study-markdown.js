'use strict';
// Markdown is confined to authored prose, never the canonical Hebrew text.
const StudyMarkdown = (() => {
  let parser;
  function getParser() {
    if (!parser && typeof markdownit === 'function') {
      parser = markdownit({html:false,linkify:false,typographer:false,breaks:true});
      // Source links and illustrations have their own structured fields.
      parser.disable(['image','link','autolink']);
    }
    return parser;
  }
  function render(container, value, inline = false) {
    const text = typeof value === 'string' ? value : '';
    container.classList.add('markdown');
    try {
      const md = getParser();
      if (!md) throw Error('Markdown unavailable');
      container.innerHTML = inline ? md.renderInline(text) : md.render(text);
      container.classList.remove('markdown-plain');
      for (const table of container.querySelectorAll('table')) {
        const wrapper = document.createElement('div');
        wrapper.className = 'markdown-table-scroll';
        table.before(wrapper);
        wrapper.append(table);
      }
    } catch (error) {
      // The text remains readable even when the external library is unavailable.
      container.textContent = text;
      container.classList.add('markdown-plain');
    }
    return container;
  }
  function block(text) {
    return render(document.createElement('div'), text);
  }
  return {render, block};
})();
