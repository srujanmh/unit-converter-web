// Run with: node --test
const test = require('node:test');
const assert = require('node:assert/strict');
const { convert, format, belowAbsoluteZero, CATEGORIES } = require('../converter.js');

const close = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) <= eps * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('length conversions', () => {
  close(convert(1, 'length', 'km', 'm'), 1000);
  close(convert(1, 'length', 'mi', 'km'), 1.609344);
  close(convert(12, 'length', 'in', 'ft'), 1);
});

test('mass conversions', () => {
  close(convert(1, 'mass', 'kg', 'lb'), 2.2046226218);
  close(convert(16, 'mass', 'oz', 'lb'), 1);
});

test('temperature conversions', () => {
  close(convert(100, 'temperature', 'C', 'F'), 212);
  close(convert(32, 'temperature', 'F', 'C'), 0);
  close(convert(0, 'temperature', 'K', 'C'), -273.15);
  close(convert(-40, 'temperature', 'F', 'C'), -40);
});

test('speed and data conversions', () => {
  close(convert(36, 'speed', 'kmh', 'mps'), 10);
  close(convert(1, 'data', 'GiB', 'MiB'), 1024);
  close(convert(8, 'data', 'bit', 'B'), 1);
});

test('round trip through every unit returns the input', () => {
  for (const [cat, def] of Object.entries(CATEGORIES)) {
    for (const a of Object.keys(def.units)) {
      for (const b of Object.keys(def.units)) {
        close(convert(convert(42.5, cat, a, b), cat, b, a), 42.5, 1e-9);
      }
    }
  }
});

test('absolute zero check', () => {
  assert.equal(belowAbsoluteZero(-300, 'C'), true);
  assert.equal(belowAbsoluteZero(0, 'K'), false);
  assert.equal(belowAbsoluteZero(-460, 'F'), true);
});

test('invalid input throws', () => {
  assert.throws(() => convert('abc', 'length', 'm', 'km'));
  assert.throws(() => convert(1, 'length', 'm', 'lb'));
  assert.throws(() => convert(1, 'volume', 'l', 'ml'));
});

test('format', () => {
  assert.equal(format(0), '0');
  assert.equal(format(1.5), '1.5');
  assert.equal(format(0.1 + 0.2), '0.3');
  assert.equal(format(1e15), '1e+15');
});
