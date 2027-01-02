// The "Tools" menu in the header, shared by the TypeDoc pages and the tool pages.
// To add a tool, add a line here. Paths are relative to the site's root.
(function () {
  const tools = [
    { name: 'One rep max', path: 'tools/strength/index.html', about: 'Estimated maximum and training loads from one set' },
    { name: 'Calorie needs', path: 'tools/energy/index.html', about: 'Resting and daily energy for an adult' },
    { name: 'Time predictor', path: 'tools/cardio-performance/index.html', about: 'Running and swimming times from past results' },
    { name: 'Race profile', path: 'profile/index.html', about: 'Predictions, age grade and training paces from one result' },
  ];

  function add() {
    const header = document.querySelector('.tsd-toolbar-contents') ?? document.querySelector('body > header');
    if (!header) return;
    const base = document.documentElement.dataset.base || './';

    const menu = document.createElement('details');
    menu.className = 'fjs-tools';
    const label = document.createElement('summary');
    label.textContent = 'Tools';
    const list = document.createElement('ul');
    for (const tool of tools) {
      const link = document.createElement('a');
      link.href = base + tool.path;
      const about = document.createElement('span');
      about.textContent = tool.about;
      link.append(tool.name, about);
      const item = document.createElement('li');
      item.append(link);
      list.append(item);
    }
    menu.append(label, list);
    // Beside the title or logo, where it stays visible on narrow screens.
    header.firstElementChild.after(menu);

    document.addEventListener('click', (event) => {
      if (!menu.contains(event.target)) menu.open = false;
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menu.open) {
        menu.open = false;
        label.focus();
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', add);
  else add();
})();
