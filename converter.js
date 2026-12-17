/* Unit conversion logic — no DOM, works in the browser and in Node. */
(function (root) {
  'use strict';

  // Linear units: value in base unit = value * factor
  const CATEGORIES = {
    length: {
      label: 'Length',
      base: 'm',
      units: {
        mm: { name: 'Millimetre', factor: 0.001 },
        cm: { name: 'Centimetre', factor: 0.01 },
        m: { name: 'Metre', factor: 1 },
        km: { name: 'Kilometre', factor: 1000 },
        in: { name: 'Inch', factor: 0.0254 },
        ft: { name: 'Foot', factor: 0.3048 },
        yd: { name: 'Yard', factor: 0.9144 },
        mi: { name: 'Mile', factor: 1609.344 }
      }
    },
    mass: {
      label: 'Mass',
      base: 'kg',
      units: {
        mg: { name: 'Milligram', factor: 1e-6 },
        g: { name: 'Gram', factor: 0.001 },
        kg: { name: 'Kilogram', factor: 1 },
        t: { name: 'Tonne', factor: 1000 },
        oz: { name: 'Ounce', factor: 0.028349523125 },
        lb: { name: 'Pound', factor: 0.45359237 }
      }
    },
    temperature: {
      label: 'Temperature',
      base: 'C',
      units: {
        C: { name: 'Celsius', toBase: v => v, fromBase: v => v },
        F: { name: 'Fahrenheit', toBase: v => (v - 32) * 5 / 9, fromBase: v => v * 9 / 5 + 32 },
        K: { name: 'Kelvin', toBase: v => v - 273.15, fromBase: v => v + 273.15 }
      }
    },
    speed: {
      label: 'Speed',
      base: 'mps',
      units: {
        mps: { name: 'Metres / second', factor: 1 },
        kmh: { name: 'Kilometres / hour', factor: 1000 / 3600 },
        mph: { name: 'Miles / hour', factor: 1609.344 / 3600 },
        kn: { name: 'Knot', factor: 1852 / 3600 }
      }
    },
    data: {
      label: 'Data',
      base: 'B',
      units: {
        bit: { name: 'Bit', factor: 0.125 },
        B: { name: 'Byte', factor: 1 },
        KB: { name: 'Kilobyte', factor: 1e3 },
        MB: { name: 'Megabyte', factor: 1e6 },
        GB: { name: 'Gigabyte', factor: 1e9 },
        KiB: { name: 'Kibibyte', factor: 1024 },
        MiB: { name: 'Mebibyte', factor: 1024 ** 2 },
        GiB: { name: 'Gibibyte', factor: 1024 ** 3 }
      }
    }
  };

  function getUnit(category, unit) {
    const cat = CATEGORIES[category];
    if (!cat) throw new Error('Unknown category: ' + category);
    const u = cat.units[unit];
    if (!u) throw new Error('Unknown unit "' + unit + '" in ' + category);
    return u;
  }

  function convert(value, category, from, to) {
    const n = Number(value);
    if (!Number.isFinite(n)) throw new Error('Value must be a finite number');
    const a = getUnit(category, from);
    const b = getUnit(category, to);
    const base = a.toBase ? a.toBase(n) : n * a.factor;
    return b.fromBase ? b.fromBase(base) : base / b.factor;
  }

  function belowAbsoluteZero(value, unit) {
    const c = getUnit('temperature', unit).toBase(Number(value));
    return c < -273.15 - 1e-9;
  }

  function format(n) {
    if (n === 0) return '0';
    const abs = Math.abs(n);
    if (abs >= 1e12 || abs < 1e-6) return n.toExponential(6).replace(/\.?0+e/, 'e');
    return String(Number(n.toPrecision(12)));
  }

  const api = { CATEGORIES, convert, format, belowAbsoluteZero };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.Converter = api;
})(typeof window !== 'undefined' ? window : globalThis);
