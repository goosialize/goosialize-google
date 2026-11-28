'use strict';

// Exercise the actual renderer without credentials, network or browser storage.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '../../admin-next/pages/goosialize-google.js'), 'utf8');
const start = source.indexOf('    appendVisitorLocations(');
const end = source.indexOf('    appendAdminInsight(', start);
assert.ok(start >= 0 && end > start);

class Node {
  constructor(tag, text = '') {
    this.tag = tag;
    this.textContent = text;
    this.children = [];
    this.className = '';
  }
  append(...children) { this.children.push(...children); }
}

const context = {
  element: (tag, text) => new Node(tag, text),
  document: { createTextNode: (text) => new Node('#text', text) },
  googleInfoIcon: () => new Node('span'),
  googleMetricHelp: (text) => text,
  formatInteger: (value) => String(Math.round(value)),
  visitorCountryMap: () => new Node('div')
};
const renderer = vm.runInNewContext('({' + source.slice(start, end) + '})', context);
const row = (country, city, activeUsers) => ({
  dimensions: { country, city }, metrics: { activeUsers }
});
function render(countries, cities) {
  const root = new Node('div');
  renderer.appendVisitorLocations(root, countries, cities);
  assert.equal(root.children.length, 1);
  const card = root.children[0];
  assert.equal(card.children.length, 3);
  return card.children[2].children;
}
const entries = (list) => list.children
  .filter(node => node.className === 'goosialize-google-location-row')
  .map(node => node.children.map(child => child.textContent));

let [countries, cities] = render(
  [row('Cyprus', '', 3), row('Greece', '', 81), row('(not set)', '', 99),
   row('Unlisted country', '', 5), row('Germany', '', 0), row('Invalid', '', 'n/a')],
  [row('Greece', 'Athens', 36), row('Cyprus', 'Limassol', 4),
   row('Germany', '(NOT SET)', 90), row('United States', ' Athens ', 2),
   row('(not set)', 'Berlin', 1), row('Greece', '', 100)]
);
assert.equal(countries.children[0].textContent, 'Top countries');
assert.equal(cities.children[0].textContent, 'Top cities');
assert.deepEqual(entries(countries), [
  ['Greece', '81'], ['Unlisted country', '5'], ['Cyprus', '3'], ['Germany', '0']
]);
assert.deepEqual(entries(cities), [
  ['Athens, Greece', '36'], ['Limassol, Cyprus', '4'], ['Athens, United States', '2'], ['Berlin', '1']
]);
[countries, cities] = render([row('Greece', '', 81)], []);
assert.deepEqual(entries(cities), []);
assert.match(cities.children[1].textContent, /did not report city-level/);
[countries, cities] = render(null, [row('Cyprus', 'Limassol', 4)]);
assert.deepEqual(entries(countries), []);
assert.match(countries.children[1].textContent, /did not report country-level/);
assert.deepEqual(entries(cities), [['Limassol, Cyprus', '4']]);
const pending = new Node('div');
renderer.appendVisitorLocations(pending, undefined, undefined);
assert.equal(pending.children.length, 0);
[countries, cities] = render([], []);
assert.equal(entries(countries).length, 0);
assert.equal(entries(cities).length, 0);
[countries] = render(Array.from({ length: 10 }, (_, i) => row('Country ' + i, '', i)), []);
assert.equal(entries(countries).length, 8);
assert.deepEqual(entries(countries)[0], ['Country 9', '9']);
assert.ok(!/countryPoints|goosialize-google-map-dot|appendGeoMap/.test(source));
console.log('VISITOR_LOCATIONS_RENDERER_CONTRACT=PASS');
