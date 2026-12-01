import {fixture, assert} from '@open-wc/testing';
import {html} from 'lit/static-html.js';

import '../components/timeline/ws-timeline.js';
import '../components/timeline/ws-timeline-item.js';
import type {WsTimeline} from '../components/timeline/ws-timeline.js';
import type {WsTimelineItem} from '../components/timeline/ws-timeline-item.js';

suite('ws-timeline', () => {
  test('exposes list semantics and slots its items', async () => {
    const el = await fixture<WsTimeline>(
      html`<ws-timeline>
        <ws-timeline-item current>First</ws-timeline-item>
        <ws-timeline-item>Second</ws-timeline-item>
      </ws-timeline>`
    );
    assert.equal(el.getAttribute('role'), 'list');
    const items = el.querySelectorAll<WsTimelineItem>('ws-timeline-item');
    assert.equal(items.length, 2);
    assert.equal(items[0].getAttribute('role'), 'listitem');
    assert.isTrue(items[0].current);
    assert.isFalse(items[1].current);
    assert.equal(
      items[0].shadowRoot!.querySelector('.track')!.getAttribute('aria-hidden'),
      'true'
    );
  });

  test('reflects current and hides the rail after the last item', async () => {
    const el = await fixture<WsTimeline>(
      html`<ws-timeline>
        <ws-timeline-item>First</ws-timeline-item>
        <ws-timeline-item>Second</ws-timeline-item>
      </ws-timeline>`
    );
    const [first, last] =
      el.querySelectorAll<WsTimelineItem>('ws-timeline-item');
    first.current = true;
    await first.updateComplete;
    assert.isTrue(first.hasAttribute('current'));
    const rail = (item: WsTimelineItem) =>
      getComputedStyle(item.shadowRoot!.querySelector('.rail')!).display;
    assert.notEqual(rail(first), 'none');
    assert.equal(rail(last), 'none');
  });

  test('keeps an author-provided role', async () => {
    const el = await fixture<WsTimeline>(
      html`<ws-timeline role="presentation"></ws-timeline>`
    );
    assert.equal(el.getAttribute('role'), 'presentation');
  });
});
