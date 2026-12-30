'use strict';
const fs = require('fs');
const vm = require('vm');
const assert = require('assert/strict');
const path = require('path');
class Element {
  constructor(tag='component') { this.tag=tag; this.children=[]; this.value=''; this.handlers={}; this.attributes={}; this._text=''; }
  append(...items) {this.children.push(...items);}
  replaceChildren(...items) {this.children=[...items]; this._text='';}
  setAttribute(name,value) {this.attributes[name]=value;}
  addEventListener(name,fn) {this.handlers[name]=fn;}
  set textContent(value) {this._text=String(value); this.children=[];}
  get textContent() {return this._text+this.children.map(x=>typeof x==='string'?x:x.textContent).join(' ');}
  checkValidity() {try {new URL(this.value);return true;}catch{return false;}}
}
const find=(root,predicate)=>predicate(root)?root:root.children.map(n=>find(n,predicate)).find(Boolean);
let Component;
const source=fs.readFileSync(path.resolve(__dirname,'../../admin-next/pages/goosialize-google.js'),'utf8');
vm.runInNewContext(source,{
  window:{__GRAV_PAGE_TAG:'test-google-admin'},
  customElements:{get:()=>undefined,define:(tag,ctor)=>{Component=ctor;}},
  HTMLElement:Element, document:{createElement:tag=>new Element(tag)},
  URL, URLSearchParams, console
});
async function run(){
  const cmp=new Component();
  const calls=[];
  cmp.apiGet=async url=>{
    calls.push(url);
    if(url.includes('/inspect?')) return {index_status:{verdict:'PASS',coverageState:'Submitted and indexed'}};
    if(url.includes('package=video')) return {overview:{clicks:4,impressions:20,ctr:.2,position:4},top_pages:[{page:'https://example.com/v',clicks:4}],top_queries:[{query:'test video',clicks:4}]};
    return {organic_social:[{dimensions:{sessionSource:'instagram',sessionMedium:'social',sessionCampaignName:'demo',sessionManualAdContent:'reel_ABC'},metrics:{sessions:2,activeUsers:2,keyEvents:1}}]};
  };
  cmp.product='search_console';cmp.propertyId='sc-domain:example.com';cmp.days=30;
  let root=new Element('root');cmp.appendVideoSocialTools(root);
  await find(root,n=>n.tag==='button'&&n.textContent==='Load video search report').handlers.click();
  const videoParams=new URL(calls[0],'https://test.example').searchParams;
  assert.equal(videoParams.get('site_url'),'sc-domain:example.com');assert.equal(videoParams.get('days'),'30');assert.equal(videoParams.get('package'),'video');
  assert.match(root.textContent,/Video search pages/);assert.match(root.textContent,/test video/);
  const inspection=find(root,n=>n.tag==='input');inspection.value='https://example.com/v';
  await find(root,n=>n.tag==='button'&&n.textContent==='Inspect indexed URL').handlers.click();
  assert.match(root.textContent,/Verdict: PASS/);assert.equal(new URL(calls[1],'https://test.example').searchParams.get('inspection_url'),inspection.value);
  cmp.apiGet=async()=>{throw new Error('Mock API unavailable');};
  await find(root,n=>n.tag==='button'&&n.textContent==='Load video search report').handlers.click();
  assert.match(root.textContent,/Mock API unavailable/);
  cmp.product='analytics';cmp.propertyId='12345';cmp.analyticsCountry='GR';cmp.analyticsReportingScope={hostnames:['example.com']};
  cmp.apiGet=async url=>{calls.push(url);return {organic_social:[{dimensions:{sessionSource:'instagram',sessionManualAdContent:'reel_ABC'},metrics:{sessions:2}}]};};
  root=new Element('root');cmp.appendVideoSocialTools(root);
  await find(root,n=>n.tag==='button'&&n.textContent==='Load organic social report').handlers.click();
  assert.match(root.textContent,/reel_ABC/);
  const params=new URL(calls[calls.length-1],'https://test.example').searchParams;
  assert.equal(params.get('property_id'),'12345');assert.equal(params.get('country'),'GR');
  find(root,n=>n.placeholder==='https://example.com/videos/tutorial').value='https://example.com/v?keep=1';
  find(root,n=>n.placeholder==='https://www.instagram.com/reel/ABC123/').value='https://www.instagram.com/reel/ABC123/';
  find(root,n=>n.placeholder==='video-seo').value='test-campaign';
  const trigger=find(root,n=>n.tag==='button'&&n.textContent==='Generate trackable link');
  trigger.handlers.click();
  const generated=find(root,n=>n.attributes['aria-label']==='Generated UTM URL');
  const utm=new URL(generated.value).searchParams;
  assert.equal(utm.get('keep'),'1');assert.equal(utm.get('utm_source'),'instagram');assert.equal(utm.get('utm_medium'),'social');assert.equal(utm.get('utm_content'),'reel_ABC123');
  find(root,n=>n.placeholder==='https://example.com/videos/tutorial').value='https://evil.example.org/v';
  trigger.handlers.click();assert.equal(generated.value,'');
  console.log('VIDEO_SOCIAL_ADMIN_UI=PASS');
}
run().catch(e=>{console.error(e);process.exitCode=1;});
