(() => {
  'use strict';
  const TAG = window.__GRAV_WIDGET_TAG || 'grav-widget-goosialize-google-overview';
  if (customElements.get(TAG)) return;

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
  async function overview(search, signal) {
    const base = '/goosialize-google';
    const list = await get(base + (search ? '/search-console/properties' : '/properties'), signal);
    const field = search ? 'site_url' : 'property_id';
    const property = list?.data?.[0]?.[field];
    if (!property) throw new Error('No authorized property');
    const q = new URLSearchParams({[field]:String(property), days:'30', package:'overview'});
    const result = await get(base + (search ? '/search-console/performance' : '/analytics') + '?' + q.toString(), signal);
    if (!result?.overview) throw new Error('Reporting unavailable');
    return result.overview;
  }
  function el(tag, text, cls) {
    const node = document.createElement(tag); if (text !== undefined) node.textContent = text; if (cls) node.className = cls; return node;
  }
  const format = value => value == null || !Number.isFinite(Number(value)) ? '—' : Math.round(Number(value)).toLocaleString();
  class GoogleOverview extends HTMLElement {
    connectedCallback() {
      if (this.abort) this.abort.abort();
      this.abort = new AbortController();
      this.render();
      const request = this.abort;
      Promise.allSettled([overview(false, request.signal), overview(true, request.signal)]).then(results => {
        if (!this.isConnected || request.signal.aborted) return;
        this.metrics.replaceChildren();
        const ga = results[0], sc = results[1];
        const entries = [
          ['Active users',ga.status==='fulfilled' ? ga.value.activeUsers : null],
          ['Sessions',ga.status==='fulfilled' ? ga.value.sessions : null],
          ['Search clicks',sc.status==='fulfilled' ? sc.value.clicks : null],
          ['Search impressions',sc.status==='fulfilled' ? sc.value.impressions : null]
        ];
        for (const [label,value] of entries) {
          const card = el('div',undefined,'metric');
          card.append(el('strong',format(value)),el('span',label));
          this.metrics.append(card);
        }
        this.status.textContent = results.some(x=>x.status==='rejected') ? 'Some reports are unavailable. Open Goosialize Google to check the connection.' : 'Google Analytics and Search Console • Last 30 days';
      });
    }
    disconnectedCallback() { this.abort?.abort(); }
    render() {
      const root = this.shadowRoot || this.attachShadow({mode:'open'});
      root.replaceChildren();
      const style=el('style');
      style.textContent=`
        :host{display:block;color:var(--foreground);font:inherit}
        .panel{border:1px solid var(--border);background:var(--card);border-radius:.5rem;padding:1rem}
        header{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem;margin-bottom:.8rem}
        h2{font-size:.875rem;line-height:1.4;margin:0;font-weight:650}
        a{color:var(--primary);font-size:.75rem;font-weight:600;text-decoration:none}
        a:hover{text-decoration:underline}
        .metrics{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,8.6rem),1fr));gap:.5rem}
        .metric{display:flex;flex-direction:column;justify-content:center;min-height:3.5rem;min-width:0;padding:.6rem;border:1px solid var(--border);border-radius:.375rem}
        .metric strong{font-size:1.35rem;line-height:1.25;font-weight:650;font-variant-numeric:tabular-nums;overflow-wrap:anywhere}
        .metric span,.status{font-size:.72rem;color:var(--muted-foreground)}
        .status{margin:.65rem 0 0;line-height:1.5}
      `;
      const panel=el('section',undefined,'panel');
      const header=el('header');
      header.append(el('h2','Goosialize Google — Overview'));
      const link=el('a','Open Google Dashboard →');
      const base=window.location.pathname.replace(/\/?$/, '/');
      link.href=base + 'plugin/goosialize-google';
      header.append(link);
      this.metrics=el('div',undefined,'metrics');
      this.metrics.setAttribute('aria-label','Google reporting overview');
      this.status=el('p','Loading live Google reporting…','status');
      this.status.setAttribute('role','status');
      panel.append(header,this.metrics,this.status);
      root.append(style,panel);
    }
  }
  customElements.define(TAG,GoogleOverview);
})();
