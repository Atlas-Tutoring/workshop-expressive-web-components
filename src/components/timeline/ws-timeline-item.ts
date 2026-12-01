import {LitElement, html} from 'lit';
import {customElement, property} from 'lit/decorators.js';

import {wsTimelineItemStyles} from './ws-timeline.styles.js';

/**
 * One entry in a `<ws-timeline>`: a marker on the rail and free-form content.
 *
 * @slot - Entry content, such as a time, a title and supporting text.
 * @csspart marker - The dot on the rail.
 * @csspart rail - The line joining this entry to the next one.
 * @csspart content - The wrapper around the slotted content.
 */
@customElement('ws-timeline-item')
export class WsTimelineItem extends LitElement {
  static override styles = wsTimelineItemStyles;

  /**
   * Highlights the entry as the current or next one with a filled, ringed
   * marker. Purely visual: say what makes it current in the content too.
   */
  @property({type: Boolean, reflect: true})
  current = false;

  override connectedCallback() {
    super.connectedCallback();
    if (!this.hasAttribute('role')) this.setAttribute('role', 'listitem');
  }

  override render() {
    return html`
      <span class="track" aria-hidden="true">
        <span class="marker" part="marker"></span>
        <span class="rail" part="rail"></span>
      </span>
      <div class="content" part="content"><slot></slot></div>
    `;
  }
}

declare global {
  interface HTMLElementTagNameMap {
    'ws-timeline-item': WsTimelineItem;
  }
}
