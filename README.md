# Unit Converter

A fast, offline unit converter for length, mass, temperature, speed and data, in a single static page.

## Features

- Five categories: **length**, **mass**, **temperature**, **speed** and **data** (decimal KB/MB/GB and binary KiB/MiB/GiB)
- Two-way conversion: type in either box and the other one updates
- One-click swap of the from/to units
- "All units" grid showing the value in every unit of the category at once
- Warns when a temperature is below absolute zero
- Remembers your last category, units and value (localStorage)
- Copy the result to the clipboard
- Responsive dark UI, no dependencies, no network calls

## How to run

Open `index.html` in any modern browser. That's it, no build step.

Run the tests (Node 18+):

```bash
node --test
```

## Project structure

| File | Purpose |
| --- | --- |
| `converter.js` | Pure conversion logic (works in the browser and in Node) |
| `app.js` | UI wiring |
| `index.html`, `style.css` | Page and styles |
| `test/converter.test.js` | Unit tests using Node's built-in test runner |

## Tech

Vanilla HTML, CSS and JavaScript. Tests use `node:test`.
