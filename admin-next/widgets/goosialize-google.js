(() => {
  'use strict';
  const TAG = window.__GRAV_WIDGET_TAG || 'grav-widget-goosialize-google-overview';
  if (customElements.get(TAG)) return;

  const base = '/goosialize-google';
  const apiUrl = path => {
    const server = String(window.__GRAV_API_SERVER_URL || '').replace(/\/+$/, '');
    const prefix = String(window.__GRAV_API_PREFIX || '/api/v1').replace(/^\/?/, '/').replace(/\/+$/, '');
    return server + prefix + path;
  };
  async function get(path, signal) {
    const headers = { Accept: 'application/json' };
    if (window.__GRAV_API_TOKEN) headers['X-API-Token'] = window.__GRAV_API_TOKEN;
    const response = await fetch(apiUrl(path), {method:'GET', headers, credentials:'same-origin', cache:'no-store', signal});
    if (!response.ok) throw new Error('Reporting unavailable');
    const data = await response.json();
    if (data?.ok === false) throw new Error('Reporting unavailable');
    return data;
  }
  function el(tag, text, cls) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (cls) node.className = cls;
    return node;
  }
  const number = value => value == null || value === '' || !Number.isFinite(Number(value)) ? null : Number(value);
  const count = value => number(value) === null ? '—' : Math.round(number(value)).toLocaleString();
  const decimal = value => number(value) === null ? '—' : number(value).toLocaleString(undefined,{minimumFractionDigits:1,maximumFractionDigits:1});
  const percent = value => number(value) === null ? '—' : decimal(number(value)*100)+'%';
  const duration = value => {
    if (number(value) === null) return '—';
    const seconds = Math.max(0, Math.round(number(value)));
    return seconds >= 60 ? Math.floor(seconds/60)+'m '+seconds%60+'s' : seconds+'s';
  };
  const GA_METRICS = [
    ['Active users','activeUsers',count], ['Sessions','sessions',count], ['Views','screenPageViews',count],
    ['Engagement','engagementRate',percent], ['Avg. session','averageSessionDuration',duration], ['Key events','keyEvents',count]
  ];
  const SC_METRICS = [
    ['Search clicks','clicks',count], ['Search impressions','impressions',count],
    ['Search CTR','ctr',percent], ['Avg. position','position',decimal]
  ];
  const svgEl = (tag, attrs={}) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg',tag);
    for (const [k,v] of Object.entries(attrs)) node.setAttribute(k,String(v));
    return node;
  };
  const day = value => {
    const match=String(value??'').match(/^(\d{4})-?(\d{2})-?(\d{2})$/);
    if (!match) return NaN;
    const n=Date.UTC(+match[1],+match[2]-1,+match[3]);
    return n/86400000;
  };
  function dateLabel(index) {
    return new Date(index*86400000).toLocaleDateString(undefined,{month:'short',day:'numeric',timeZone:'UTC'});
  }
  function chart(rows, period) {
    const values=rows.map(r=>({
      d:day(r?.dimensions?.date), sessions:number(r?.metrics?.sessions), views:number(r?.metrics?.screenPageViews)
    })).filter(r=>Number.isFinite(r.d)).sort((a,b)=>a.d-b.d);
    if (!values.length) return el('p','No trend data in this period.','empty');
    const from = Number.isFinite(day(period?.start_date)) ? day(period.start_date) : values[0].d;
    const to = Number.isFinite(day(period?.end_date)) ? day(period.end_date) : values.at(-1).d;
    const width=600,height=168,left=38,right=13,top=10,bottom=29;
    const max=Math.max(1,...values.flatMap(r=>[r.sessions??0,r.views??0]));
    const yMax=Math.max(4,Math.ceil(max/4)*4), x=d=>left+(d-from)/Math.max(1,to-from)*(width-left-right),
      y=v=>height-bottom-Math.max(0,v)/yMax*(height-bottom-top);
    const wrapper=el('div');
    const svg=svgEl('svg',{viewBox:`0 0 ${width} ${height}`,role:'img','aria-label':'Daily sessions and page views for the selected GA4 market',class:'trend-svg'});
    for(let i=0;i<5;i++){
      const n=yMax*i/4, yy=y(n);
      svg.append(svgEl('line',{x1:left,x2:width-right,y1:yy,y2:yy,class:'chart-grid'}));
      const label=svgEl('text',{x:left-7,y:yy+3,'text-anchor':'end',class:'chart-label'});
      label.textContent=count(n);svg.append(label);
    }
    for (const [d,anchor] of [[from,'start'],[to,'end']]){
      const label=svgEl('text',{x:x(d),y:height-7,'text-anchor':anchor,class:'chart-label'});
      label.textContent=dateLabel(d);svg.append(label);
    }
    // Never invent values for days absent from the source report.
    for(const [key,css,label] of [['views','views-line','Views'],['sessions','sessions-line','Sessions']]){
      let path='',prev=null;
      for(const row of values){
        const v=row[key];
        if(v===null||row.d<from||row.d>to){prev=null;continue;}
        path+=(prev!==null&&row.d===prev+1?' L':' M')+x(row.d).toFixed(2)+' '+y(v).toFixed(2);
        const dot=svgEl('circle',{cx:x(row.d),cy:y(v),r:2.6,class:css+' chart-dot'});
        const tip=svgEl('title');tip.textContent=dateLabel(row.d)+' · '+label+': '+count(v);dot.append(tip);svg.append(dot);
        prev=row.d;
      }
      svg.append(svgEl('path',{d:path,fill:'none',class:css+' chart-line','stroke-linejoin':'round','stroke-linecap':'round'}));
    }
    const legend=el('div',undefined,'legend');
    for(const [name,css] of [['Views','views-swatch'],['Sessions','sessions-swatch']]){
      const item=el('span'); item.append(el('i',undefined,css),document.createTextNode(name));legend.append(item);
    }
    wrapper.append(svg,legend);return wrapper;
  }
  function metricCards(container, definitions, values) {
    container.replaceChildren();
    for(const [label,key,format] of definitions){
      const metric=el('div',undefined,'metric');
      let value=values?.[key];
      if(key==='position' && number(values?.impressions)===0) value=null;
      metric.append(el('strong',format(value)),el('span',label));container.append(metric);
    }
  }
  function ranking(rows, titleKey, metricKey, format=count) {
    const table=el('div',undefined,'ranking');
    for (const row of rows.slice(0,5)) {
      const item=el('div',undefined,'rank-row');
      const name=String(titleKey(row)??'').trim()||'(not set)';
      const text=el('span',name,'rank-label');text.title=name;
      item.append(text,el('strong',format(metricKey(row)),'rank-value'));table.append(item);
    }
    return table;
  }
  function channels(rows) {
    const list=el('div',undefined,'channels');
    const data=rows.map(r=>({name:String(r?.dimensions?.sessionDefaultChannelGroup??'(not set)'),value:number(r?.metrics?.sessions)}))
      .filter(r=>r.value!==null&&r.value>=0).sort((a,b)=>b.value-a.value);
    const total=data.reduce((sum,r)=>sum+r.value,0);
    for(const item of data.slice(0,5)){
      const row=el('div',undefined,'channel');
      const label=el('div',undefined,'channel-label');
      label.append(el('span',item.name),el('strong',count(item.value)));
      const track=el('div',undefined,'track'),fill=el('div',undefined,'fill');
      fill.style.width=(total>0?100*item.value/total:0)+'%';track.append(fill);
      row.append(label,track);list.append(row);
    }
    return list;
  }
  class GoogleOverview extends HTMLElement {
    connectedCallback() {
      this.gaAbort?.abort();this.scAbort?.abort();
      this.market='all';this.gaProperty=null;this.scProperty=null;this.period=null;
      this.render();
      this.load('ga');this.load('sc');
    }
    disconnectedCallback() {this.gaAbort?.abort();this.scAbort?.abort();}
    async load(source) {
      const ga=source==='ga';
      this[source+'Abort']?.abort();
      const request=new AbortController();this[source+'Abort']=request;
      const active=()=>this.isConnected&&!request.signal.aborted&&this[source+'Abort']===request;
      const defs=ga?GA_METRICS:SC_METRICS, metrics=ga?this.gaMetrics:this.scMetrics;
      const status=ga?this.gaStatus:this.scStatus;
      const packages=ga?['overview','trend','top_pages','audience']:['overview','content'];
      const targets=ga?[this.trend,this.pages,this.channels]:[this.queries];
      metricCards(metrics,defs,null); status.textContent='Loading reports…';
      for(const target of targets)target.replaceChildren(el('p','Loading report…','empty'));
      if(ga)this.country.disabled=true;
      const errors=[];
      try{
        const propertyKey=ga?'property_id':'site_url';
        const propertySlot=source+'Property';
        if(!this[propertySlot]){
          const list=await get(base+(ga?'/properties':'/search-console/properties'),request.signal);
          if(!active())return;
          const property=list?.data?.[0]?.[propertyKey];
          if(!property)throw new Error('No authorized property');
          this[propertySlot]=String(property);
          if(ga){
            const choices=list?.reporting_scope?.countries;
            this.country.replaceChildren();
            const countries=Array.isArray(choices)&&choices.length?choices:[{id:'all',label:'All countries'}];
            for(const choice of countries){
              const option=el('option',String(choice.label));option.value=String(choice.id);this.country.append(option);
            }
            if(!countries.some(c=>String(c.id)===this.market))this.market='all';
            this.country.value=this.market;this.countryGroup.hidden=countries.length<2;
            this.hostRestricted=Boolean(list?.reporting_scope?.hostnames?.length);
          }
        }
        // Overview first, then independent detail packages. One failure does not hide other data.
        for(const name of packages){
          try{
            const query=new URLSearchParams({[propertyKey]:this[propertySlot],days:'30',package:name});
            if(ga)query.set('country',this.market);
            const result=await get(base+(ga?'/analytics':'/search-console/performance')+'?'+query.toString(),request.signal);
            if(!active())return;
            if(name==='overview'){
              if(!result.overview)throw new Error('Overview unavailable');
              metricCards(metrics,defs,result.overview);
              if(ga)this.period=result.period;
            }else if(name==='trend'){
              const rows=result.trend;
              this.trend.replaceChildren(Array.isArray(rows)?chart(rows,this.period):el('p','Report unavailable.','empty'));
            }else if(name==='top_pages'){
              const rows=result.top_pages;
              this.pages.replaceChildren(Array.isArray(rows)&&rows.length?ranking(rows,r=>r?.dimensions?.pagePath,r=>r?.metrics?.screenPageViews):el('p','No pages reported.','empty'));
            }else if(name==='audience'){
              const rows=result.traffic_channels;
              this.channels.replaceChildren(Array.isArray(rows)&&rows.length?channels(rows):el('p','No channels reported.','empty'));
            }else if(name==='content'){
              const rows=result.top_queries;
              this.queries.replaceChildren(Array.isArray(rows)&&rows.length?ranking(rows,r=>r?.query,r=>r?.clicks):el('p','No search queries reported.','empty'));
            }
          }catch(error){
            if(!active())return;
            errors.push(name);
            const target={trend:this.trend,top_pages:this.pages,audience:this.channels,content:this.queries}[name];
            if(target)target.replaceChildren(el('p','Report unavailable.','empty'));
          }
        }
      }catch(error){
        if(!active())return;
        errors.push('property');
        for(const target of targets)target.replaceChildren(el('p','Report unavailable.','empty'));
      }finally{
        if(active()){
          status.textContent=errors.length?'Some reports are unavailable. Open Google Dashboard to check the connection.':
            ga?('Last 30 days · '+(this.country.selectedOptions[0]?.textContent??'All countries')+(this.hostRestricted?' · Site hostnames only':'')):
              'Last 30 days · All countries';
          if(ga)this.country.disabled=false;
        }
      }
    }
    render() {
      const root=this.shadowRoot||this.attachShadow({mode:'open'}); root.replaceChildren();
      const style=el('style');style.textContent=`
        :host{display:block;color:var(--foreground);font:inherit;container-type:inline-size}
        *{box-sizing:border-box}
        [hidden]{display:none!important}
        .panel{border:1px solid var(--border);background:var(--card);border-radius:.5rem;padding:1rem}
        header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.65rem;margin-bottom:.9rem}
        h2{font-size:.9rem;line-height:1.4;margin:0;font-weight:650}
        a{color:var(--primary);font-size:.75rem;font-weight:600;text-decoration:none}
        a:hover{text-decoration:underline}
        .sources,.details{display:grid;grid-template-columns:minmax(0,1fr);gap:.65rem}
        .sources{margin-bottom:.65rem}
        .section{min-width:0;border:1px solid var(--border);border-radius:.45rem;padding:.75rem;background:var(--card)}
        .section h3{margin:0;font-size:.78rem;font-weight:650;line-height:1.35}
        .section-head{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:.4rem;margin-bottom:.65rem}
        .metric-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.45rem}
        .metric{display:flex;flex-direction:column;justify-content:center;min-height:3.3rem;min-width:0;padding:.55rem;border:1px solid var(--border);border-radius:.375rem}
        .metric strong{font-size:1.24rem;line-height:1.25;font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
        .metric span,.status,.caption,.empty,.country-label{font-size:.7rem;color:var(--muted-foreground)}
        .status{margin:.5rem 0 0;line-height:1.4;min-height:1em}
        .country-label{display:flex;align-items:center;gap:.35rem}
        select{max-width:100%;border:1px solid var(--border);background:var(--background);color:var(--foreground);border-radius:.3rem;font:inherit;font-size:.72rem;padding:.25rem .4rem}
        select:focus-visible{outline:2px solid var(--primary);outline-offset:1px}
        .trend-svg{width:100%;height:auto;display:block;max-height:12.5rem}
        .chart-grid{stroke:var(--border);stroke-width:1}
        .chart-label{fill:var(--muted-foreground);font-size:10px;font-family:inherit}
        .views-line{stroke:var(--primary);color:var(--primary)}
        .sessions-line{stroke:#60a5fa;color:#60a5fa}
        .chart-line{stroke-width:2.2}
        .chart-dot{fill:currentColor;stroke-width:1}
        .legend{display:flex;justify-content:flex-end;gap:.7rem;color:var(--muted-foreground);font-size:.68rem}
        .legend span{display:inline-flex;align-items:center;gap:.3rem}
        .legend i{width:8px;height:8px;border-radius:50%;display:inline-block}
        .views-swatch{background:var(--primary)}.sessions-swatch{background:#60a5fa}
        .channels{display:grid;gap:.55rem}
        .channel-label{display:flex;justify-content:space-between;gap:.5rem;font-size:.72rem}
        .channel-label span{overflow-wrap:anywhere;min-width:0}
        .channel-label strong,.rank-value{font-variant-numeric:tabular-nums;white-space:nowrap;font-size:.72rem}
        .track{height:5px;border-radius:999px;background:var(--muted);overflow:hidden;margin-top:.25rem}
        .fill{height:100%;background:var(--primary);border-radius:999px}
        .rank-row{display:flex;align-items:baseline;justify-content:space-between;gap:.6rem;padding:.42rem 0;border-bottom:1px solid var(--border)}
        .rank-row:last-child{border-bottom:0}
        .rank-label{font-size:.72rem;min-width:0;overflow-wrap:anywhere;line-height:1.3}
        .empty{margin:.65rem 0;line-height:1.45}
        .caption{white-space:nowrap}
        @container (min-width: 720px){
          .sources{grid-template-columns:minmax(0,3fr) minmax(0,2fr)}
          .ga-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
          .details{grid-template-columns:minmax(0,1fr) minmax(0,1fr)}
        }
        @container (max-width: 340px){.metric-grid{grid-template-columns:minmax(0,1fr)}}
      `;
      const panel=el('section',undefined,'panel');
      const header=el('header');header.append(el('h2','Goosialize Google — Overview'));
      const link=el('a','Open Google Dashboard →');
      const admin=window.location.pathname.replace(/\/+$/,'').replace(/\/dashboard$/,'')+'/';
      link.href=admin+'plugin/goosialize-google';header.append(link);
      const sources=el('div',undefined,'sources');
      const ga=el('section',undefined,'section'), gaHead=el('div',undefined,'section-head');
      this.countryGroup=el('label',undefined,'country-label');this.countryGroup.hidden=true;
      this.country=el('select');this.country.setAttribute('aria-label','Analytics country');
      this.country.addEventListener('change',()=>{this.market=this.country.value;this.load('ga');});
      this.countryGroup.append(document.createTextNode('Country'),this.country);
      gaHead.append(el('h3','Google Analytics'),this.countryGroup);
      this.gaMetrics=el('div',undefined,'metric-grid ga-grid');this.gaMetrics.setAttribute('aria-label','Google Analytics overview');
      this.gaStatus=el('p',undefined,'status');this.gaStatus.setAttribute('role','status');
      ga.append(gaHead,this.gaMetrics,this.gaStatus);
      const sc=el('section',undefined,'section'), scHead=el('div',undefined,'section-head');
      scHead.append(el('h3','Search Console'));
      this.scMetrics=el('div',undefined,'metric-grid');this.scMetrics.setAttribute('aria-label','Search Console overview');
      this.scStatus=el('p',undefined,'status');this.scStatus.setAttribute('role','status');
      sc.append(scHead,this.scMetrics,this.scStatus);sources.append(ga,sc);
      const details=el('div',undefined,'details');
      const detail=(title,caption)=>{
        const card=el('section',undefined,'section'),head=el('div',undefined,'section-head'),body=el('div');
        head.append(el('h3',title),el('span',caption,'caption'));card.append(head,body);details.append(card);return body;
      };
      this.trend=detail('Visitors over time','GA4 · 30 days');
      this.channels=detail('Traffic channels','GA4 · Sessions');
      this.pages=detail('Top 5 pages','GA4 · Views');
      this.queries=detail('Top 5 search queries','Search Console · Clicks');
      panel.append(header,sources,details);root.append(style,panel);
    }
  }
  class GoogleHome extends HTMLElement {
    connectedCallback() {
      const current = window.location.pathname.replace(/\/+$/, '');
      const admin = String(window.__GRAV_CONFIG__?.basePath || '').replace(/\/+$/, '');
      if (!admin.startsWith('/') || admin.startsWith('//') ||
          (current !== admin && current !== admin + '/dashboard')) return;
      const target = admin + '/plugin/goosialize-google';
      const link = el('a','Open Goosialize Google');
      link.href = target;
      this.replaceChildren(link);
      window.location.replace(target);
    }
  }
  customElements.define(TAG,TAG === 'grav-widget-goosialize-google-home' ? GoogleHome : GoogleOverview);
})();
