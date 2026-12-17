(function () {
  'use strict';
  const { CATEGORIES, convert, format, belowAbsoluteZero } = window.Converter;

  const $ = id => document.getElementById(id);
  const tabs = $('tabs');
  const fromValue = $('fromValue');
  const toValue = $('toValue');
  const fromUnit = $('fromUnit');
  const toUnit = $('toUnit');
  const formula = $('formula');
  const table = $('table');
  const toast = $('toast');

  const DEFAULTS = {
    length: ['km', 'mi'], mass: ['kg', 'lb'], temperature: ['C', 'F'],
    speed: ['kmh', 'mph'], data: ['GB', 'GiB']
  };

  let category = 'length';

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem('unit-converter') || 'null');
      if (saved && CATEGORIES[saved.category]) return saved;
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  function save() {
    try {
      localStorage.setItem('unit-converter', JSON.stringify({
        category, from: fromUnit.value, to: toUnit.value, value: fromValue.value
      }));
    } catch (e) { /* ignore */ }
  }

  function renderTabs() {
    tabs.innerHTML = '';
    Object.entries(CATEGORIES).forEach(([key, cat]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.role = 'tab';
      b.textContent = cat.label;
      b.setAttribute('aria-selected', String(key === category));
      b.addEventListener('click', () => setCategory(key));
      tabs.appendChild(b);
    });
  }

  function fillSelect(select, selected) {
    select.innerHTML = '';
    Object.entries(CATEGORIES[category].units).forEach(([key, u]) => {
      const o = document.createElement('option');
      o.value = key;
      o.textContent = `${u.name} (${key})`;
      if (key === selected) o.selected = true;
      select.appendChild(o);
    });
  }

  function setCategory(key, from, to) {
    category = key;
    const [df, dt] = DEFAULTS[key];
    renderTabs();
    fillSelect(fromUnit, from || df);
    fillSelect(toUnit, to || dt);
    update('from');
  }

  function update(direction) {
    const src = direction === 'from' ? fromValue : toValue;
    const dst = direction === 'from' ? toValue : fromValue;
    const a = direction === 'from' ? fromUnit.value : toUnit.value;
    const b = direction === 'from' ? toUnit.value : fromUnit.value;

    src.classList.remove('invalid');
    formula.classList.remove('warn');

    if (src.value.trim() === '' || !Number.isFinite(Number(src.value))) {
      dst.value = '';
      formula.textContent = 'Enter a number to convert.';
      table.innerHTML = '';
      if (src.value.trim() !== '') src.classList.add('invalid');
      return;
    }

    dst.value = format(convert(src.value, category, a, b));

    const base = Number(fromValue.value);
    const one = format(convert(1, category, fromUnit.value, toUnit.value));
    formula.textContent = category === 'temperature'
      ? `${format(base)} ${fromUnit.value} = ${toValue.value} ${toUnit.value}`
      : `1 ${fromUnit.value} = ${one} ${toUnit.value}`;

    if (category === 'temperature' && belowAbsoluteZero(base, fromUnit.value)) {
      formula.textContent = 'That is below absolute zero (−273.15 °C).';
      formula.classList.add('warn');
      fromValue.classList.add('invalid');
    }

    renderTable(base);
    save();
  }

  function renderTable(value) {
    table.innerHTML = '';
    Object.entries(CATEGORIES[category].units).forEach(([key, u]) => {
      const li = document.createElement('li');
      if (key === toUnit.value) li.className = 'active';
      const v = document.createElement('span');
      v.textContent = format(convert(value, category, fromUnit.value, key));
      const k = document.createElement('span');
      k.textContent = key;
      k.title = u.name;
      li.append(v, k);
      table.appendChild(li);
    });
  }

  fromValue.addEventListener('input', () => update('from'));
  toValue.addEventListener('input', () => update('to'));
  fromUnit.addEventListener('change', () => update('from'));
  toUnit.addEventListener('change', () => update('from'));

  $('swap').addEventListener('click', () => {
    const f = fromUnit.value;
    fromUnit.value = toUnit.value;
    toUnit.value = f;
    update('from');
  });

  $('copy').addEventListener('click', async () => {
    const text = `${fromValue.value} ${fromUnit.value} = ${toValue.value} ${toUnit.value}`;
    try {
      await navigator.clipboard.writeText(text);
      toast.textContent = 'Copied!';
    } catch (e) {
      toast.textContent = text;
    }
    setTimeout(() => { toast.textContent = ''; }, 1800);
  });

  const saved = load();
  if (saved) {
    fromValue.value = saved.value;
    setCategory(saved.category, saved.from, saved.to);
  } else {
    setCategory('length');
  }
})();
