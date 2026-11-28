'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const root = path.join(__dirname, '../..');
const source = fs.readFileSync(path.join(root,'admin-next/pages/goosialize-google.js'),'utf8');
const asset = fs.readFileSync(path.join(root,'admin-next/assets/world.svg'));
assert.equal(crypto.createHash('sha256').update(asset).digest('hex'),
  'bd88701266cc1effb9cbdf95e18933ff5dd2abbb99e0ceb801506c9ad1c8f829');
const start = source.indexOf('  const WORLD_MAP_WIDTH =');
const end = source.indexOf('  function formatPercent(value)',start);
assert.ok(start >= 0 && end > start);
class Node {
  constructor(tag,text='') { this.tag=tag;this.textContent=text;this.children=[];this.attributes={};this.listeners={}; }
  append(...children) { this.children.push(...children); }
  setAttribute(key,value) { this.attributes[key]=String(value); }
  removeAttribute(key) { delete this.attributes[key]; }
  addEventListener(event,callback) { this.listeners[event]=callback; }
}
const fixture={element:(tag,text)=>new Node(tag,text),formatInteger:String,
  document:{createElementNS:(ns,tag)=>new Node(tag),createTextNode:text=>new Node('#text',text)}};
const {render, anchors}=vm.runInNewContext(source.slice(start,end)+';({render:visitorCountryMap,anchors:WORLD_COUNTRY_ANCHORS})',fixture);
assert.equal(Object.keys(anchors).length,256);
for(const [id,point] of Object.entries(anchors)){
  assert.ok(asset.toString().includes('id="'+id+'"'));
  assert.ok(point.every(Number.isFinite));
  assert.ok(point[0]>=0&&point[0]<=1009.6727&&point[1]>=0&&point[1]<=665.96301);
}
const row=(country,countryId,activeUsers)=>({dimensions:{country,countryId},metrics:{activeUsers}});
const map=render([row('Greece','GR',81),row('Cyprus','CY',5),row('United States','US',9),
  row('Unknown country','ZZ',4),row('Missing code','',3),row('(not set)','DE',9),row('Germany','DE',0)]);
const [svg,tooltip,note]=map.children;
assert.equal(svg.attributes.viewBox,'0 0 1009.6727 665.96301');
assert.equal(svg.attributes.preserveAspectRatio,'xMidYMid meet');
const [image,group]=svg.children;
assert.equal(image.attributes.width,'1009.6727');
assert.equal(image.attributes.height,'665.96301');
assert.equal(group.attributes.visibility,'hidden');
image.listeners.load();
assert.equal(group.attributes.visibility,undefined);
assert.equal(group.children.length,3);
assert.deepEqual(group.children.map(c=>c.attributes['data-country-id']),['GR','US','CY']);
for(const pin of group.children){
  const id=pin.attributes['data-country-id'];
  assert.equal(Number(pin.attributes.cx),anchors[id][0]);
  assert.equal(Number(pin.attributes.cy),anchors[id][1]);
}
group.children[0].listeners.focus();
assert.equal(tooltip.textContent,'Greece: 81 active users');
assert.ok(note.children[0].textContent.includes('2 location row(s)'));
image.listeners.error();
assert.equal(group.attributes.visibility,'hidden');
assert.ok(note.textContent.includes('could not be loaded'));
const noMap=render([row('Greece','',10)]);
assert.equal(noMap.children.length,1);
assert.ok(noMap.children[0].textContent.includes('Map unavailable'));
console.log('COUNTRY_MAP_RENDERER_CONTRACT=PASS');
