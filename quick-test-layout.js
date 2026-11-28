(() => {
  const heading = document.querySelector('main.landing > h1');
  const resetPanel = document.querySelector('.reset-panel');
  if (heading && resetPanel) heading.after(resetPanel);
  document.querySelectorAll('.scenario-grid .test-scenario').forEach(card => {
    const detail = document.createElement('details');
    detail.className = card.className;
    const summary = document.createElement('summary');
    const title = document.createElement('span');
    const heading = card.querySelector('h2');
    title.className = 'scenario-title';
    title.textContent = heading.textContent;
    heading.remove();
    summary.append(card.querySelector('.scenario-badge'), title);
    detail.append(summary, ...Array.from(card.childNodes));
    card.replaceWith(detail);
  });
})();
