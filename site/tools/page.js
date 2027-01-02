// Reads a tool's form, asks calc.js for an answer and shows it. The form's
// data-tool attribute says which tool it is. Nothing is stored or sent.
(function () {
  const { LB, MILE, strength, energy, performance } = FitTools;
  const tools = { strength, energy, performance };
  const form = document.getElementById('inputs');
  const $ = (id) => document.getElementById(id);

  const number = (name) => {
    const text = form.elements[name]?.value.trim().replace(',', '.');
    return text ? Number(text) : undefined;
  };
  const choice = (name) => form.elements[name]?.value || undefined;
  const time = (name) => {
    const text = form.elements[name]?.value.trim();
    if (!text) return undefined;
    return /^(\d+:)?\d{1,3}:[0-5]\d$/.test(text)
      ? text.split(':').reduce((total, part) => total * 60 + Number(part), 0)
      : 0;
  };
  const times = (value, factor) => (value === undefined ? undefined : value * factor);
  const gender = () => (choice('gender') === undefined ? undefined : Number(choice('gender')));

  /** The form's values in the units calc.js works in. */
  const readers = {
    strength() {
      const kg = choice('units') === 'lb' ? LB : 1;
      return {
        units: choice('units'), gender: gender(), age: number('age'), exercise: choice('exercise'),
        load: times(number('load'), kg), reps: number('reps'),
        load2: times(number('load2'), kg), reps2: number('reps2'),
      };
    },
    energy() {
      const imperial = choice('units') === 'imperial';
      return {
        gender: gender(), age: number('age'), bodyFat: number('bodyFat'),
        weight: times(number('weight'), imperial ? LB : 1),
        height: times(number('height'), imperial ? 0.0254 : 0.01),
        activity: choice('activity') === undefined ? undefined : Number(choice('activity')),
      };
    },
    performance() {
      const swim = choice('sport') === 'swimming';
      const miles = choice('units') === 'mi';
      return {
        sport: choice('sport'), gender: gender(), age: number('age'),
        distance: number('distance'), seconds: time('time'), target: number('target'),
        distance2: number('distance2'), seconds2: time('time2'),
        mileage: swim ? undefined : times(number('mileage'), miles ? 1 : 1000 / MILE),
      };
    },
  };

  const el = (tag, text, className) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  };
  const rows = (pairs) => pairs.map(([label, value]) => {
    const row = el('tr');
    const head = el('th', label);
    head.scope = 'row';
    row.append(head, el('td', value));
    return row;
  });

  let previous;

  function render() {
    const name = form.dataset.tool;
    const result = tools[name](Fit, readers[name]());
    $('missing').textContent = result.missing ?? '';
    $('answer').hidden = Boolean(result.missing);
    if (result.missing) {
      previous = undefined;
      return;
    }
    if ($('title') && result.title) $('title').textContent = result.title;
    if (previous && previous !== result.headline) $('was').textContent = `Before your last change: ${previous.replace(/^About /, 'about ')}`;
    previous = result.headline;
    $('headline').textContent = result.headline;
    $('basis').textContent = result.basis;
    $('rows').replaceChildren(...rows(result.rows));
    $('notes').replaceChildren(...result.notes.map((note) => el('li', note)));
    if ($('loads')) $('loads').replaceChildren(...rows(result.table ?? []));

    $('more').hidden = result.next.length === 0;
    $('next').replaceChildren(...result.next.map((step) => {
      const item = el('li');
      const button = el('button', step.ask);
      button.type = 'button';
      button.addEventListener('click', () => {
        const field = form.elements[step.field];
        field.closest('details')?.setAttribute('open', '');
        field.focus();
        field.scrollIntoView({ block: 'center' });
      });
      const badge = el('span', step.measured ? 'Backed by research' : 'More tailored', step.measured ? 'badge measured' : 'badge');
      item.append(button, badge, el('p', step.gain));
      return item;
    }));
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', render);
  $('print')?.addEventListener('click', () => window.print());
  render();
})();
