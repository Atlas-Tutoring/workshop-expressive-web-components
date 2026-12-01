import {LitElement, html} from 'lit';
import {customElement} from 'lit/decorators.js';

import {wsTimelineStyles} from './ws-timeline.styles.js';

/**
 * A vertical, chronological list of `<ws-timeline-item>` entries joined by a
 * connecting rail.
 *
 * @slot - `<ws-timeline-item>` elements, in chronological order.
 * @csspart list - The list container.
 */
@customElement('ws-timeline')
export class WsTimeline extends LitElement {
  static override styles = wsTimelineStyles;

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'list');
  }

  override render() {
    return html`<div class="list" part="list"><slot></slot></div>`;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ws-timeline': WsTimeline;
  }
}
