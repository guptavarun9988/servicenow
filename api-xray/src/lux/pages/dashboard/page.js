import {html,css,nothing} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXElement,decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {sampleCalls, health, counts, retry} from '../../calls.js';
import '../../widgets/payload-inspector-widget/index.js';
import '../../widgets/ai-explainer-widget/index.js';

const {global}=decorators;
@global(false)
@customElement('x-1885084-api-xray-api-xray-lux-dashboard')
export default class ApiXrayDashboard extends AIUXElement {
  static styles = css`:host { display:block; min-width:0; }`;
  static properties = {
    _explained:{state:true}, _checking:{state:true}, _running:{state:true}, _current:{state:true}, _checks:{state:true}, _issue:{state:true}, _calls:{state:true}, _filter:{state:true}, _id:{state:true}, _notice:{state:true}
  };
  static async loader(ctx) {
    return {calls:sampleCalls(), route:ctx.pagePath};
  }
  constructor() {
    super();
    this._checks=[];
    this._filter='all';
    this._id='sap';
    this._notice='';
  }
  get calls() { return this._calls ?? this.loaderData?.calls ?? sampleCalls(); }
  choose(id, filter=this._filter) {
    this._filter=filter;
    this._id=id;
    this._notice='';
  }
  filterBy(filter) {
    const rows=this.calls.filter(c=>filter==='all'||health(c)===filter);
    this.choose(rows.find(c=>c.id===this._id)?.id ?? rows[0]?.id,filter);
  }
  complete(event) {
    const current=this.calls.find(c=>c.id===event.detail);
    if (!current || current.id!==this._id || health(current)==='healthy') return;
    this._calls=this.calls.map(c=>c.id===current.id ? retry(c) : c);
    this._filter='all';
    this._notice=current.name+' · '+i18n.getMessage('Simulated retry passed. No request was sent.');
  }
  reset() {
    this._calls=sampleCalls();
    this.choose('sap','all');
    this._notice=i18n.getMessage('Original sample calls restored.');
  }
  async runCheck(scenario) {
    if(this._running) return;
    this._running=true;
    this._issue='';
    const endpoint='/api/x_1885084_api_xray/checks/';
    const headers={'Content-Type':'application/json',Accept:'application/json','X-UserToken':globalThis.__CSRF_TOKEN__||globalThis.g_ck||''};
    try {
      const res=await fetch(endpoint+'vendor/'+scenario,{method:'POST',headers,body:'{}',signal:AbortSignal.timeout(20000)});
      if(!res.ok) throw Error(String(res.status));
      const {result}=await res.json();
      if(!result?.decision) throw Error('No result');
      this._checks=[result,...this._checks].slice(0,6);
      this._current=result;
      for(let i=0;i<4;i++){
        await new Promise(resolve=>setTimeout(resolve,1100));
        const trace=await fetch(endpoint+'trace/'+result.id,{headers,signal:AbortSignal.timeout(5000)}).catch(()=>null);
        if(!trace?.ok) break;
        const log=(await trace.json()).result;
        if(log?.matched){
          result.log=log;
          this.requestUpdate();
          break;
        }
      }
    } catch {
      this._issue=i18n.getMessage('Check unavailable. Verify your PDI admin session and the Vendor Sync rule.');
    } finally {this._running=false;}
  }
  renderCheck() {
    const c=this._current;
    const expanded=!!c && this._explained===c.id;
    return html`<section class="xr-card xr-check p-5">
      <h2 class="text-xl font-bold">${i18n.getMessage('Vendor Sync')}</h2>
      <p class="xr-muted my-2">${i18n.getMessage('PDI loopback · Synthetic vendor · Admin only')}</p>
      <div class="flex flex-wrap gap-2 my-3">
        <button class="xr-button" ?disabled=${this._running} @click=${()=>this.runCheck('missing')}>${i18n.getMessage('Send without cost center')}</button>
        <button class="xr-button xr-primary" ?disabled=${this._running} @click=${()=>this.runCheck('corrected')}>${i18n.getMessage('Send with CC-410')}</button>
        <a class="xr-button" href="/x_1885084_api_xray_rule_list.do" target="_blank" rel="noopener">${i18n.getMessage('Validation rules')}</a>
      </div>
      <p role="status">${this._running?i18n.getMessage('Running check and matching log…'):this._issue}</p>
      ${this._checks.length>1?html`<div class="flex gap-2 flex-wrap my-3">${this._checks.map(item=>html`<button class="xr-filter" aria-pressed=${item===c} @click=${()=>{this._current=item;}}>${item.id.slice(0,8)} · ${item.decision.state}</button>`)}</div>`:nothing}
      ${c?html`<div class="xr-evidence">
        <div class="flex flex-wrap items-center gap-2 my-3"><span data-i18n-skip class="xr-chip" data-kind=${c.status>=200 && c.status<300?'healthy':'hard'}>HTTP ${c.status}</span>
          <span class="xr-chip" data-kind=${c.decision.state}>${c.decision.state==='healthy'?i18n.getMessage('Contract passed'):i18n.getMessage('Contract failed')}</span>
          <span data-i18n-skip class="xr-age">${c.ms} ms · ${c.id.slice(0,8)}</span></div>
        <div class="xr-contract-grid grid gap-3 md:grid-cols-3">
          ${[[i18n.getMessage('Request'),c.request],[i18n.getMessage('Response'),c.response],[i18n.getMessage('Required values'),c.expected]].map(([label,body])=>html`<div class="min-w-0"><h3 class="text-base font-bold my-2">${label}</h3><pre class="xr-code">${JSON.stringify(body,null,2)}</pre></div>`)}
        </div>
        <div class="xr-result mt-4">
          ${c.decision.state==='healthy'?html`<p>${i18n.getMessage('All required values match the response.')}</p>`:html`
            <button class="xr-button xr-primary xr-explain" aria-expanded=${String(expanded)} aria-controls="xr-reason"
              @click=${()=>{this._explained=expanded?null:c.id;}}>${expanded?i18n.getMessage('Hide explanation'):i18n.getMessage('Explain in plain English')}</button>
            <div id="xr-reason" ?hidden=${!expanded}>
              <h3 class="font-bold text-base mt-3">${i18n.getMessage('What went wrong?')}</h3>
              <p>${c.decision.cause}</p>
              <h3 class="font-bold text-base mt-3">${i18n.getMessage('What should I do next?')}</h3>
              <p>${c.decision.fix}</p>
            </div>`}
          <p class="xr-muted mt-3">${c.log?i18n.getMessage('Outbound HTTP log')+' · '+c.log.time+' UTC · HTTP '+c.log.status:i18n.getMessage('Log match unavailable')}</p>
        </div>
      </div>`:nothing}
    </section>`;
  }
  render() {
    const calls=this.calls;
    const total=counts(calls);
    const labels={all:i18n.getMessage('All'),silent:i18n.getMessage('Silent failures'),
      hard:i18n.getMessage('Hard errors'),healthy:i18n.getMessage('Healthy')};
    const status={healthy:labels.healthy,silent:i18n.getMessage('Silent failure'),hard:i18n.getMessage('Hard error')};
    const metrics={all:i18n.getMessage('Total calls · 24h'),healthy:i18n.getMessage('HTTP 200 · True OK'),
      silent:i18n.getMessage('Silent failures · 200'),hard:i18n.getMessage('Hard failures · 4xx/5xx')};
    const rows=calls.filter(c=>this._filter==='all'||health(c)===this._filter);
    const selected=rows.find(c=>c.id===this._id);
    return html`
      <main class="xr-wrap xr-content">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div><p class="xr-eyebrow">${i18n.getMessage('Outbound integrations')}</p>
            <h1 class="xr-title">${i18n.getMessage('Call inspector')}</h1></div>
          <div class="flex flex-wrap items-center gap-3">
            <button class="xr-button xr-primary" @click=${()=>{this._checking=!this._checking;}}>${this._checking?i18n.getMessage("View examples"):i18n.getMessage("Run contract check")}</button>
            ${this._checking?nothing:html`<span class="xr-muted text-sm">${i18n.getMessage('Sample data · Last 24 hours')}</span>
            <button class="xr-button" @click=${this.reset}>${i18n.getMessage('Reset demo')}</button>` }
          </div>
        </div>
        ${this._checking?this.renderCheck():html`<dl class="xr-metrics">
          ${Object.entries(metrics).map(([key,name])=>html`
            <div class="xr-metric" data-kind=${key}>
              <dt>${name}</dt><dd>${total[key]}</dd>
            </div>`)}
        </dl>
        <div class="flex flex-wrap gap-2" role="group" aria-label=${i18n.getMessage('Filter calls')}>
          ${Object.entries(labels).map(([key,label])=>html`
            <button class="xr-filter" aria-pressed=${this._filter===key}
              @click=${()=>this.filterBy(key)}>${label} <span>${total[key]}</span></button>`)}
        </div>
        <p role="status" class="xr-notice">${this._notice}</p>
        <div class="xr-split">
          <section class="xr-card self-start">
            <h2 class="xr-list-title">${i18n.getMessage('Integration calls')} · ${rows.length}</h2>
            ${rows.length===0 ? html`<p class="p-5">${i18n.getMessage('No failures in this group. Choose All or reset the demo.')}</p>` : nothing}
            ${rows.map(c=>html`<button class="xr-row" aria-pressed=${c.id===this._id}
              @click=${()=>this.choose(c.id)}>
              <span class="xr-mark" aria-hidden="true">${c.mark}</span>
              <span class="min-w-0">
                <span class="block font-semibold">${c.name}</span>
                <span class="xr-small" data-kind=${health(c)}>${c.status} · ${status[health(c)]}</span>
              </span>
              <span class="xr-age">${c.age}</span>
            </button>`)}
          </section>
          ${selected ? html`<div class="grid min-w-0 content-start gap-4">
            <x-1885084-api-xray-api-xray-lux-payload-inspector-widget .call=${selected} @retry-complete=${this.complete}></x-1885084-api-xray-api-xray-lux-payload-inspector-widget>
            <x-1885084-api-xray-api-xray-lux-ai-explainer-widget .call=${selected}></x-1885084-api-xray-api-xray-lux-ai-explainer-widget>
          </div>`:nothing}
        </div>
        `}
      </main>`;
  }
}
