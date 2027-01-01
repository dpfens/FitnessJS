// Reads the form, runs the calculations in calc.js and draws the three panels.
(function () {
  const { MILE, distances, zoneNames, predict, profile, snippets } = RaceProfile;
  const form = document.getElementById('inputs');
  const $ = (id) => document.getElementById(id);
  const SVG = 'http://www.w3.org/2000/svg';

  // Finish times the page accepts, as seconds per km.
  const FASTEST = 130;
  const SLOWEST = 900;

  const clock = (total) => {
    const s = Math.round(total);
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const pad = (n) => String(n).padStart(2, '0');
    return h ? `${h}:${pad(m)}:${pad(s % 60)}` : `${m}:${pad(s % 60)}`;
  };
  const parseTime = (text) =>
    /^(\d+:)?\d{1,3}:[0-5]\d$/.test(text.trim())
      ? text.trim().split(':').reduce((total, part) => total * 60 + Number(part), 0)
      : NaN;
  const perUnit = () => (form.units.value === 'mi' ? MILE / 1000 : 1);
  const pace = (secondsPerKm) => clock(secondsPerKm * perUnit());

  const el = (name, attributes, text) => {
    const node = document.createElementNS(SVG, name);
    for (const [key, value] of Object.entries(attributes)) node.setAttribute(key, value);
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function setSliderRange() {
    const km = distances[form.distance.value].meters / 1000;
    form.timeSlider.min = Math.ceil(km * FASTEST);
    form.timeSlider.max = Math.floor(km * SLOWEST);
  }

  function read() {
    return {
      distance: form.distance.value,
      seconds: parseTime(form.time.value),
      age: Number(form.age.value),
      gender: Number(form.gender.value),
      fahrenheit: Number(form.fahrenheit.value),
    };
  }

  let hover = null; // redrawn with the chart
  let lastValid; // the most recent result that could be worked out

  function drawChart(input) {
    const svg = $('chart');
    const width = Math.max(280, svg.clientWidth);
    const height = 260;
    const left = 48, right = 12, top = 10, bottom = 28;
    svg.setAttribute('viewBox', `0 0 ${width} ${height}`);
    svg.replaceChildren();

    const first = distances.mile.meters, last = distances.marathon.meters;
    const points = Array.from({ length: 80 }, (_, i) => {
      const meters = first * (last / first) ** (i / 79);
      const times = predict(Fit, input, meters);
      const toPace = (s) => (s / (meters / 1000)) * perUnit();
      return { meters, times, riegel: toPace(times.riegel), cameron: toPace(times.cameron) };
    });
    const values = points.flatMap((p) => [p.riegel, p.cameron]);
    const step = [10, 15, 30, 60, 120, 300].find((s) => (Math.max(...values) - Math.min(...values)) / s <= 5) ?? 600;
    const low = Math.floor(Math.min(...values) / step) * step;
    const high = Math.ceil(Math.max(...values) / step) * step;
    const x = (m) => left + (Math.log(m / first) / Math.log(last / first)) * (width - left - right);
    const y = (v) => height - bottom - ((v - low) / (high - low || 1)) * (height - top - bottom);

    for (let v = low; v <= high; v += step) {
      svg.append(el('line', { class: 'grid', x1: left, x2: width - right, y1: y(v), y2: y(v) }));
      svg.append(el('text', { class: 'tick', x: left - 6, y: y(v) + 4, 'text-anchor': 'end' }, clock(v)));
    }
    for (const [key, d] of Object.entries(distances)) {
      if (key === 'half' && width < 500) continue; // it would collide with "Marathon"
      const anchor = key === 'mile' ? 'start' : key === 'marathon' ? 'end' : 'middle';
      svg.append(el('text', { class: 'tick', x: x(d.meters), y: height - 8, 'text-anchor': anchor }, d.short));
    }
    for (const model of ['riegel', 'cameron']) {
      const line = points.map((p, i) => `${i ? 'L' : 'M'}${x(p.meters).toFixed(1)} ${y(p[model]).toFixed(1)}`).join('');
      svg.append(el('path', { class: `line ${model}`, d: line }));
    }
    const own = distances[input.distance];
    const ownTime = predict(Fit, input, own.meters).riegel;
    svg.append(el('circle', { class: 'you', cx: x(own.meters), cy: y((ownTime / (own.meters / 1000)) * perUnit()), r: 5 }));

    const crosshair = el('line', { class: 'crosshair', y1: top, y2: height - bottom, visibility: 'hidden' });
    svg.append(crosshair);
    hover = (event) => {
      const box = svg.getBoundingClientRect();
      const at = ((event.clientX - box.left) / box.width) * width;
      const point = points.reduce((best, p) => (Math.abs(x(p.meters) - at) < Math.abs(x(best.meters) - at) ? p : best));
      const px = x(point.meters);
      crosshair.setAttribute('x1', px);
      crosshair.setAttribute('x2', px);
      crosshair.setAttribute('visibility', 'visible');
      const tip = $('tooltip');
      const distance = form.units.value === 'mi' ? `${(point.meters / MILE).toFixed(1)} mi` : `${(point.meters / 1000).toFixed(1)} km`;
      tip.textContent = `${distance}\nRiegel ${clock(point.times.riegel)} (${clock(point.riegel)})\nCameron ${clock(point.times.cameron)} (${clock(point.cameron)})`;
      tip.hidden = false;
      tip.style.left = `${Math.min(px / width * box.width + 10, box.width - tip.offsetWidth)}px`;
    };
  }

  const hideTooltip = () => {
    $('tooltip').hidden = true;
    $('chart').querySelector('.crosshair')?.setAttribute('visibility', 'hidden');
  };
  $('chart').addEventListener('pointermove', (event) => hover?.(event));
  $('chart').addEventListener('pointerdown', (event) => hover?.(event));
  $('chart').addEventListener('pointerleave', hideTooltip);

  // Conventional age-grade bands.
  const bands = [[90, 'World class'], [80, 'National class'], [70, 'Regional class'], [60, 'Local class'], [0, 'Keep building']];

  function drawGrade(percent) {
    const known = percent !== null;
    $('arc').style.strokeDashoffset = 100 - (known ? Math.min(percent, 100) : 0);
    $('grade').textContent = known ? `${percent.toFixed(1)}%` : '–';
    $('gradeLabel').textContent = !known
      ? 'There is no standard for this age and distance.'
      : percent > 100 ? 'Faster than the standard. Check the time?' : bands.find(([min]) => percent >= min)[1];
  }

  function drawZones(zones) {
    const seconds = zoneNames.flatMap((name) => zones[name].map((minutes) => minutes * 60));
    const slowest = Math.max(...seconds), fastest = Math.min(...seconds);
    const position = (minutes) => ((slowest - minutes * 60) / (slowest - fastest)) * 100;
    $('zones').replaceChildren(...zoneNames.map((name) => {
      const [from, to] = zones[name];
      const item = document.createElement('li');
      item.innerHTML = '<span class="zone"></span><span class="range"></span><span class="bar"><span></span></span>';
      item.querySelector('.zone').textContent = name;
      item.querySelector('.range').textContent = `${pace(from * 60)} – ${pace(to * 60)} /${form.units.value}`;
      const fill = item.querySelector('.bar span');
      fill.style.left = `${position(from)}%`;
      fill.style.width = `${position(to) - position(from)}%`;
      return item;
    }));
  }

  function render() {
    const input = read();
    const km = distances[input.distance].meters / 1000;
    const valid = input.seconds >= km * FASTEST && input.seconds <= km * SLOWEST;
    $('error').textContent = valid ? '' : `Enter a time between ${clock(Math.ceil(km * FASTEST))} and ${clock(Math.floor(km * SLOWEST))}, as mm:ss or h:mm:ss.`;
    form.time.setAttribute('aria-invalid', String(!valid));
    $('results').classList.toggle('stale', !valid);
    $('ageOut').textContent = input.age;
    $('tempOut').textContent = `${input.fahrenheit} °F / ${Math.round((input.fahrenheit - 32) / 1.8)} °C`;
    if (!valid) return;
    lastValid = input;

    form.timeSlider.value = input.seconds;
    $('timeOut').textContent = clock(input.seconds);

    const result = profile(Fit, input);
    drawChart(input);
    $('times').replaceChildren(...result.predictions.map((p) => {
      const row = document.createElement('tr');
      row.innerHTML = '<th scope="row"></th><td></td><td></td>';
      [p.label, clock(p.riegel), clock(p.cameron)].forEach((text, i) => { row.children[i].textContent = text; });
      return row;
    }));
    drawGrade(result.ageGrade);
    $('vdot').textContent = result.vdot.toFixed(1);
    drawZones(result.zones);
    for (const [panel, code] of Object.entries(snippets(input))) $(`code-${panel}`).textContent = code;
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('input', (event) => {
    if (event.target === form.timeSlider) form.time.value = clock(Number(form.timeSlider.value));
    if (event.target === form.distance) {
      // Carry the last valid result over to the new distance, so that it stays realistic.
      const { Riegel } = Fit.models.aerobic;
      const to = distances[form.distance.value].meters;
      const seconds = new Riegel(distances[lastValid.distance].meters, lastValid.seconds).time(to);
      const km = to / 1000;
      form.time.value = clock(Math.min(Math.max(seconds, Math.ceil(km * FASTEST)), Math.floor(km * SLOWEST)));
      setSliderRange();
    }
    render();
  });
  window.addEventListener('resize', render);

  setSliderRange();
  render();
})();
