import {html,css} from 'lit';
import {customElement} from 'lit/decorators.js';
import {AIUXAppLayoutElement} from '@servicenow/aiux/aiux-components-core';
import {i18n} from '@servicenow/aiux/aiux-services';

@customElement('x-1885084-api-xray-api-xray-lux-layout')
export default class PortalLayout extends AIUXAppLayoutElement {
  static windowManagerEnabled = false;
  static appTheme = {primary_color:'#155b56'};
  static styles = css`:host { display:block; }`;
  renderLayout() {
    // The base renderPage() owns the page slot and navigation lifecycle.
    return html`<div class="xr-shell">
      <header class="xr-bar">
        <div class="xr-wrap flex flex-wrap items-center justify-between gap-3 py-4">
          <div class="flex items-center gap-3 text-xl font-bold">
            <span class="xr-logo" aria-hidden="true">⌁</span>${i18n.getMessage('API X-Ray')}
          </div>
          <span class="xr-mode">${i18n.getMessage('Integration monitor')}</span>
        </div>
      </header>
      <div id="main-content" tabindex="-1">${this.renderPage()}</div>
    </div>`;
  }
}
