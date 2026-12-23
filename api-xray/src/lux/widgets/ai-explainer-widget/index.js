import {html, css, nothing} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXWidgetElement, decorators, getHeaders} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';
import {health} from '../../calls.js';
const {name,description,discoverable,bestFor}=decorators;
@customElement('x-1885084-api-xray-api-xray-lux-ai-explainer-widget')
@name('Failure explainer')
@description('Explain a failed sample using deterministic server diagnostics.')
@discoverable(false)
@bestFor('Understanding API X-Ray integration failures')
export default class AiExplainerWidget extends AIUXWidgetElement {
  static styles=css`:host {display:block; min-width:0;}`;
  static properties={call:{attribute:false},_busy:{state:true},_answer:{state:true},_error:{state:true}};
  willUpdate(changed) {
    if (changed.has('call')) {
      this._busy=false;
      this._error='';
      this._answer=null;
      this._job=null;
    }
  }
  async explain() {
    if (this._busy || health(this.call)==='healthy') return;
    this._busy=true;
    this._error='';
    const job={};
    this._job=job;
    try {
      // Only a demo ID goes to the scoped REST API. An external sn_ws.RESTMessageV2
      // adapter, if added, belongs exclusively in the server-side Script Include.
      const [res]=await Promise.all([
        fetch('/api/x_1885084_api_xray/xray/explain/'+encodeURIComponent(this.call.id),{
          headers:{...getHeaders(), 'X-UserToken':globalThis.__CSRF_TOKEN__||globalThis.g_ck||''},credentials:'same-origin',signal:AbortSignal.timeout(10000)
        }),
        new Promise(resolve=>setTimeout(resolve,1200))
      ]);
      if (!res.ok) throw new Error(String(res.status));
      const {result}=await res.json();
      if (result?.mode!=='mock' || !result.cause || !result.fix) throw new Error('Invalid diagnosis');
      if (this._job===job) {
        const retainedFocus=this.renderRoot.activeElement?.tagName==='BUTTON';
        this._answer=result;
        await this.updateComplete;
        if (retainedFocus && this._job===job) this.renderRoot.querySelector('h3')?.focus();
      }
    } catch {
      if (this._job===job) this._error=i18n.getMessage('Explanation unavailable. Check your session and the API X-Ray REST installation, then try again.');
    } finally {
      if (this._job===job) this._busy=false;
    }
  }
  render() {
    if (!this.call) return nothing;
    const ok=health(this.call)==='healthy';
    const answer=this._answer;
    return html`<section class="xr-card xr-explain p-4 sm:p-5">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <h2 class="text-lg font-bold">${i18n.getMessage('Diagnosis')} <span class="xr-muted text-sm font-normal">· ${i18n.getMessage('Mock AI')}</span></h2>
        ${ok||answer ? nothing : html`<button class="xr-button xr-primary" aria-disabled=${!!this._busy}
          @click=${this.explain}>${this._busy?i18n.getMessage('Checking response…'):i18n.getMessage('Explain failure in plain English')}</button>`}
      </div>
      <div role="status" aria-live="polite">
        ${ok ? html`<p class="mt-2">${i18n.getMessage('The response matches the required values and types.')}</p>`:nothing}
        ${this._busy ? html`<div class="mt-4 grid gap-2 motion-safe:animate-pulse" aria-hidden="true">
          <div class="xr-skeleton w-full"></div><div class="xr-skeleton w-2/3"></div></div>`:nothing}
        ${answer ? html`<div class="mt-3 grid gap-2">
          <span class="xr-chip justify-self-start" data-kind="silent">${answer.severity} · ${answer.impact}</span>
          <h3 tabindex="-1" class="text-base font-bold">${i18n.getMessage('Root cause')}</h3><p>${answer.cause}</p>
          <h3 class="text-base font-bold">${i18n.getMessage('Likely fix')}</h3><p>${answer.fix}</p>
        </div>`:nothing}
        ${this._error?html`<p class="mt-3">${this._error}</p>`:nothing}
      </div>
    </section>`;
  }
}
