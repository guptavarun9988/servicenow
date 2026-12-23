import {html,css} from 'lit'
import {customElement} from 'lit/decorators.js'
import {AIUXAppLayoutElement} from '@servicenow/aiux/aiux-components-core'
@customElement('x-12345-replay-ticket-time-machine-layout')
export default class ReplayLayout extends AIUXAppLayoutElement {
 static windowManagerEnabled=false
 static appTheme={primary_color:'#076558'}
 static styles=css`:host{display:block;min-width:0}`
 renderLayout(){return html`<div id="main-content" tabindex="-1">${this.renderPage()}</div>`}
}
