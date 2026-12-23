import {html, css, nothing, isServer} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXWidgetElement,decorators} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {health,differences,pretty,curl} from '../../calls.js';
const {name,description,discoverable,bestFor}=decorators;
@customElement('x-1885084-api-xray-api-xray-lux-payload-inspector-widget')
@name('Payload inspector')
@description('Compare a sample HTTP response with the expected business outcome.')
@discoverable(false)
@bestFor('Inspecting API X-Ray synthetic calls')
export default class PayloadInspectorWidget extends AIUXWidgetElement {
  static styles=css`:host {display:block; min-width:0;}`;
  static properties={call:{attribute:false},_tab:{state:true},_message:{state:true},
    _busy:{state:true},_manual:{state:true}};
  constructor() {
    super();
    this._tab=1;
    this._message='';
    this._busy=false;
  }
  willUpdate(changed) {
    if (changed.has('call')) {
      this._tab=1;
      this._message='';
      this._manual='';
      this._busy=false;
    }
  }
  activate(index) {
    this._tab=index;
    this._message='';
    this._manual='';
  }
  move(e) {
    const next={Home:0, End:2, ArrowRight:(this._tab+1)%3, ArrowLeft:(this._tab+2)%3}[e.key];
    if (typeof next!=='number') return;
    e.preventDefault();
    this.activate(next);
    this.renderRoot.querySelector('#tab-'+next)?.focus();
  }
  async copy(text) {
    if (isServer) return;
    const current=this.call;
    const tab=this._tab;
    try {
      await navigator.clipboard.writeText(text);
      if (current===this.call && tab===this._tab) this._message=i18n.getMessage('Copied to clipboard.');
    } catch {
      if (current!==this.call || tab!==this._tab) return;
      this._manual=text;
      this._message=i18n.getMessage('Clipboard blocked. Copy the selected text manually.');
      await this.updateComplete;
      this.renderRoot.querySelector('textarea')?.select();
    }
  }
  async simulate() {
    if (this._busy || health(this.call)==='healthy') return;
    const current=this.call;
    this._busy=true;
    await new Promise(resolve=>setTimeout(resolve,850));
    if (this.call!==current || !this.isConnected || !this._busy) return;
    this._busy=false;
    this.dispatchEvent(new CustomEvent('retry-complete',{detail:current.id,bubbles:true,composed:true}));
  }
  render() {
    const c=this.call;
    if (!c) return nothing;
    const state=health(c);
    const tabs=[i18n.getMessage('Request payload'),i18n.getMessage('Response JSON'),i18n.getMessage('Expected schema diff')];
    const payload=[c.request,c.response,{differences:differences(c.expected,c.response),expected:c.expected}][this._tab];
    const reason={sap:i18n.getMessage('Missing cost center'),workday:i18n.getMessage('No worker returned'),
      snow:i18n.getMessage('Incorrect row count type'),okta:i18n.getMessage('Insufficient scope'),ups:i18n.getMessage('Service unavailable')};
    return html`<section class="xr-card p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h2 class="text-xl font-bold">${c.name}</h2>
        <span class="xr-muted text-sm">${i18n.getMessage('Attempt')} ${c.attempt} · ${c.ms} ms</span>
      </div>
      <p data-i18n-skip class="xr-muted my-2 break-all font-mono text-sm">POST ${c.path}</p>
      <div class="mb-4 flex flex-wrap gap-2">
        <span data-i18n-skip class="xr-chip" data-kind=${state==='hard'?'hard':'healthy'}>HTTP ${c.status} ${{200:'OK',403:'Forbidden',503:'Unavailable'}[c.status]}</span>
        <span class="xr-chip" data-kind=${state}>${state==='healthy' ? i18n.getMessage('Business passed') :
          i18n.getMessage('Business failed')+' · '+reason[c.id]}</span>
      </div>
      <div role="tablist" class="xr-tabs" aria-label=${i18n.getMessage('Payload views')}>
        ${tabs.map((label,i)=>html`<button role="tab" id="tab-${i}" aria-selected=${i===this._tab}
          tabindex=${i===this._tab?0:-1} aria-controls="panel-${i}" @keydown=${this.move}
          @click=${()=>this.activate(i)}>${label}</button>`)}
      </div>
      ${tabs.map((_,i)=>html`<div role="tabpanel" id="panel-${i}" aria-labelledby="tab-${i}" ?hidden=${this._tab!==i}>
        ${this._tab===i ? html`<pre class="xr-code"><code>${pretty(payload)}</code></pre>` : nothing}
      </div>`)}
      <div class="mt-3 flex flex-wrap items-center gap-2">
        <button class="xr-button" @click=${()=>this.copy(pretty(payload))}>${i18n.getMessage('Copy JSON')}</button>
        <button class="xr-button" @click=${()=>this.copy(curl(c))}>${i18n.getMessage('Copy cURL')}</button>
        <button class="xr-button ml-auto" aria-disabled=${this._busy||state==='healthy'}
          @click=${this.simulate}>${this._busy?i18n.getMessage('Simulating…'):i18n.getMessage('Simulate retry')}</button>
      </div>
      <p role="status" class="xr-notice">${this._message}</p>
      ${this._manual ? html`<textarea class="w-full" readonly aria-label=${i18n.getMessage('Text to copy')} .value=${this._manual}></textarea>`:nothing}
    </section>`;
  }
}
