import {fixture, assert, oneEvent} from '@open-wc/testing';
import {html} from 'lit/static-html.js';

import '../components/drawer/ws-drawer.js';
import '../components/drawer/ws-drawer-item.js';
import '../components/drawer/ws-drawer-category.js';
import type {WsDrawer} from '../components/drawer/ws-drawer.js';
import type {WsDrawerItem} from '../components/drawer/ws-drawer-item.js';

suite('ws-drawer', () => {
  test('groups items under an optional category heading', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer
        ><ws-drawer-category category="Content">
          <ws-drawer-item
            item-id="courses"
            title="Courses"
          ></ws-drawer-item> </ws-drawer-category
      ></ws-drawer>
    `);
    const category = el.querySelector('ws-drawer-category')!;
    assert.equal(
      category.shadowRoot!.querySelector('h2')!.textContent,
      'Content'
    );
    assert.equal(
      category.shadowRoot!.querySelector('slot')!.assignedElements()[0]
        .localName,
      'ws-drawer-item'
    );
  });

  test('renders header, nav content, and footer slots', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer>
        <div slot="header">Atlas</div>
        <ws-drawer-item item-id="home" title="Home"></ws-drawer-item>
        <div slot="footer">Version 0.2.0</div>
      </ws-drawer>
    `);

    const headerSlot = el.shadowRoot!.querySelector<HTMLSlotElement>(
      'slot[name="header"]'
    )!;
    const defaultSlot = el.shadowRoot!.querySelector<HTMLSlotElement>(
      'nav slot:not([name])'
    )!;
    const footerSlot = el.shadowRoot!.querySelector<HTMLSlotElement>(
      'slot[name="footer"]'
    )!;

    assert.equal(headerSlot.assignedElements()[0].textContent, 'Atlas');
    assert.equal(defaultSlot.assignedElements()[0].localName, 'ws-drawer-item');
    assert.equal(footerSlot.assignedElements()[0].textContent, 'Version 0.2.0');
  });

  test('syncs selected-item-id to nested drawer items', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer selected-item-id="compose">
        <ws-drawer-item item-id="home" title="Home"></ws-drawer-item>
        <ws-drawer-item item-id="learn" title="Learn" expanded>
          <ws-drawer-item item-id="compose" title="Compose"></ws-drawer-item>
        </ws-drawer-item>
      </ws-drawer>
    `);
    const home = el.querySelector<WsDrawerItem>('[item-id="home"]')!;
    const compose = el.querySelector<WsDrawerItem>('[item-id="compose"]')!;

    await el.updateComplete;

    assert.isFalse(home.selected);
    assert.isTrue(compose.selected);

    el.selectedItemId = 'home';
    await el.updateComplete;

    assert.isTrue(home.selected);
    assert.isFalse(compose.selected);
  });

  test('toggles expansion instead of dispatching when an item has children', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer>
        <ws-drawer-item item-id="learn" title="Learn">
          <ws-drawer-item item-id="compose" title="Compose"></ws-drawer-item>
        </ws-drawer-item>
      </ws-drawer>
    `);
    const parent = el.querySelector<WsDrawerItem>('[item-id="learn"]')!;
    let eventCount = 0;
    el.addEventListener('ws-drawer-item-click', () => {
      eventCount += 1;
    });

    parent.shadowRoot!.querySelector<HTMLElement>('.item')!.click();
    await parent.updateComplete;

    assert.isTrue(parent.expanded);
    assert.equal(eventCount, 0);
  });

  test('prevents disabled item activation', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer>
        <ws-drawer-item
          item-id="locked"
          title="Locked"
          disabled
        ></ws-drawer-item>
      </ws-drawer>
    `);
    const locked = el.querySelector<WsDrawerItem>('[item-id="locked"]')!;
    let eventCount = 0;
    el.addEventListener('ws-drawer-item-click', () => {
      eventCount += 1;
    });

    locked.shadowRoot!.querySelector<HTMLElement>('.item')!.click();

    assert.equal(eventCount, 0);
  });

  test('dispatches ws-drawer-item-click from the drawer for leaf items', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer>
        <ws-drawer-item item-id="dashboard" title="Dashboard"></ws-drawer-item>
      </ws-drawer>
    `);
    const item = el.querySelector<WsDrawerItem>('[item-id="dashboard"]')!;
    const eventPromise = oneEvent(el, 'ws-drawer-item-click');

    item.shadowRoot!.querySelector<HTMLElement>('.item')!.click();
    const event = await eventPromise;

    assert.equal(event.target, el);
    assert.deepEqual(event.detail, {itemId: 'dashboard'});
  });

  test('rows never grow wider than the drawer for a long title', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer style="--ws-drawer-width: 240px">
        <ws-drawer-category category="Content">
          <ws-drawer-item item-id="group" title="Group" expanded>
            <ws-drawer-item item-id="long" title="A very long nested title that cannot possibly fit on one line" badge="Here"></ws-drawer-item>
          </ws-drawer-item>
        </ws-drawer-category>
      </ws-drawer>
    `);
    const category = el.querySelector('ws-drawer-category')!;
    const nested = el.querySelector<WsDrawerItem>('ws-drawer-item[item-id="long"]')!;
    await nested.updateComplete;
    const content = el.shadowRoot!.querySelector('.content')!;
    assert.isAtMost(category.shadowRoot!.querySelector('.items')!.getBoundingClientRect().width, content.getBoundingClientRect().width + 0.5);
    assert.isAtMost(nested.getBoundingClientRect().right, content.getBoundingClientRect().right + 0.5);
    assert.equal(content.scrollWidth, content.clientWidth, 'no horizontal overflow');
  });

  test('reads a badge-label instead of the bare badge', async () => {
    const item = await fixture<WsDrawerItem>(html`
      <ws-drawer-item item-id="sessions" title="Sessions" badge="3" badge-label="3 upcoming"></ws-drawer-item>
    `);
    const badge = item.shadowRoot!.querySelector('.badge')!;
    assert.equal(badge.textContent, '3');
    assert.equal(badge.getAttribute('aria-hidden'), 'true');
    assert.equal(item.shadowRoot!.querySelector('.visually-hidden')!.textContent, ', 3 upcoming');

    item.badgeLabel = '';
    await item.updateComplete;
    assert.isFalse(badge.hasAttribute('aria-hidden'));
    assert.isNull(item.shadowRoot!.querySelector('.visually-hidden'));
  });

  test('two-line rows take padding and subtitle colours from custom properties', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer
        selected-item-id="b"
        style="--ws-drawer-item-padding-block: 10px; --ws-drawer-item-padding-inline-start: 14px; --ws-drawer-item-padding-inline-end: 14px; --ws-drawer-item-subtitle-color: rgb(94, 94, 90); --ws-drawer-item-selected-subtitle-color: rgb(200, 199, 194)"
      >
        <ws-drawer-item item-id="a" title="Variables" subtitle="4/4"></ws-drawer-item>
        <ws-drawer-item item-id="b" title="Loops" subtitle="Reading · 1 min"></ws-drawer-item>
      </ws-drawer>
    `);
    const [first, second] = Array.from(el.querySelectorAll<WsDrawerItem>('ws-drawer-item'));
    await first.updateComplete;
    await second.updateComplete;
    const row = getComputedStyle(first.shadowRoot!.querySelector('.item')!);
    assert.equal(row.paddingTop, '10px');
    assert.equal(row.paddingBottom, '10px');
    assert.equal(row.paddingLeft, '14px');
    assert.equal(row.paddingRight, '14px');
    assert.equal(getComputedStyle(first.shadowRoot!.querySelector('.subtitle')!).color, 'rgb(94, 94, 90)');
    assert.isTrue(second.selected);
    assert.equal(getComputedStyle(second.shadowRoot!.querySelector('.subtitle')!).color, 'rgb(200, 199, 194)');
  });

  test('exposes the selected row to assistive technology as the current page', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer selected-item-id="b">
        <ws-drawer-item item-id="a" title="A"></ws-drawer-item>
        <ws-drawer-item item-id="b" title="B"></ws-drawer-item>
      </ws-drawer>
    `);
    const [first, second] = Array.from(el.querySelectorAll<WsDrawerItem>('ws-drawer-item'));
    await first.updateComplete;
    await second.updateComplete;
    assert.isNull(first.shadowRoot!.querySelector('.item')!.getAttribute('aria-current'));
    assert.equal(second.shadowRoot!.querySelector('.item')!.getAttribute('aria-current'), 'page');
  });

  test('does not mark a selected parent row as the current page', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer selected-item-id="parent">
        <ws-drawer-item item-id="parent" title="Parent">
          <ws-drawer-item item-id="child" title="Child"></ws-drawer-item>
        </ws-drawer-item>
      </ws-drawer>
    `);
    const parent = el.querySelector<WsDrawerItem>('ws-drawer-item[item-id="parent"]')!;
    const child = el.querySelector<WsDrawerItem>('ws-drawer-item[item-id="child"]')!;
    await parent.updateComplete;
    await child.updateComplete;
    assert.isTrue(parent.selected);
    assert.isNull(parent.shadowRoot!.querySelector('.item')!.getAttribute('aria-current'));
    assert.isNull(child.shadowRoot!.querySelector('.item')!.getAttribute('aria-current'));
  });

  test('keeps the default row padding without the custom properties', async () => {
    const item = await fixture<WsDrawerItem>(html`<ws-drawer-item item-id="a" title="A" subtitle="Meta"></ws-drawer-item>`);
    const row = getComputedStyle(item.shadowRoot!.querySelector('.item')!);
    assert.equal(row.paddingTop, '12px');
    assert.equal(row.paddingLeft, '12px');
    assert.equal(row.paddingRight, '8px');
  });

  test('styles the badge as a square uppercase tag from custom properties', async () => {
    const item = await fixture<WsDrawerItem>(html`
      <ws-drawer-item
        item-id="a"
        title="A"
        badge="Here"
        style="--ws-drawer-badge-font: 10px/1 monospace; --ws-drawer-badge-font-weight: 500; --ws-drawer-badge-letter-spacing: 0.6px; --ws-drawer-badge-text-transform: uppercase; --ws-drawer-badge-radius: 0; --ws-drawer-badge-padding-block: 4px; --ws-drawer-badge-padding-inline: 5px"
      ></ws-drawer-item>
    `);
    const badge = getComputedStyle(item.shadowRoot!.querySelector('.badge')!);
    assert.equal(badge.fontSize, '10px');
    assert.equal(badge.fontWeight, '500');
    assert.equal(badge.letterSpacing, '0.6px');
    assert.equal(badge.textTransform, 'uppercase');
    assert.equal(badge.borderTopLeftRadius, '0px');
    assert.equal(badge.paddingTop, '4px');
    assert.equal(badge.paddingLeft, '5px');
  });

  test('keeps the default badge look without the badge custom properties', async () => {
    const item = await fixture<WsDrawerItem>(html`<ws-drawer-item item-id="a" title="A" badge="3"></ws-drawer-item>`);
    const badge = getComputedStyle(item.shadowRoot!.querySelector('.badge')!);
    assert.equal(badge.fontWeight, '700');
    assert.equal(badge.textTransform, 'none');
    assert.equal(badge.paddingLeft, '8px');
  });

  test('renders item metadata, icon slot, badge, subtitle, and progress', async () => {
    const item = await fixture<WsDrawerItem>(html`
      <ws-drawer-item
        item-id="course"
        title="Course"
        subtitle="In progress"
        badge="3"
        progress="0.4"
      >
        <i slot="icon" class="ri-graduation-cap-line"></i>
      </ws-drawer-item>
    `);

    assert.equal(
      item.shadowRoot!.querySelector('.title')!.textContent,
      'Course'
    );
    assert.equal(
      item.shadowRoot!.querySelector('.subtitle')!.textContent,
      'In progress'
    );
    assert.equal(item.shadowRoot!.querySelector('.badge')!.textContent, '3');
    assert.equal(
      item
        .shadowRoot!.querySelector<HTMLSlotElement>('slot[name="icon"]')!
        .assignedElements()[0]
        .getAttribute('class'),
      'ri-graduation-cap-line'
    );
    assert.equal(
      item.shadowRoot!.querySelector('.progress-fill')!.getAttribute('style'),
      'inline-size: 40%'
    );
  });

  test('replaces filled progress with a completion icon', async () => {
    const item = await fixture<WsDrawerItem>(html`
      <ws-drawer-item
        item-id="complete"
        title="Complete"
        progress="1"
      ></ws-drawer-item>
    `);

    assert.isNull(item.shadowRoot!.querySelector('.progress-track'));
    assert.isNull(item.shadowRoot!.querySelector('.text .complete-icon'));
    assert.equal(
      item
        .shadowRoot!.querySelector('.item > .complete-icon')!
        .getAttribute('aria-label'),
      'Complete'
    );
  });

  test('supports keyboard activation and visible item navigation', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer>
        <ws-drawer-item item-id="home" title="Home"></ws-drawer-item>
        <ws-drawer-item item-id="learn" title="Learn" expanded>
          <ws-drawer-item item-id="compose" title="Compose"></ws-drawer-item>
        </ws-drawer-item>
        <ws-drawer-item item-id="settings" title="Settings"></ws-drawer-item>
      </ws-drawer>
    `);
    const home = el.querySelector<WsDrawerItem>('[item-id="home"]')!;
    const learn = el.querySelector<WsDrawerItem>('[item-id="learn"]')!;
    const compose = el.querySelector<WsDrawerItem>('[item-id="compose"]')!;
    const settings = el.querySelector<WsDrawerItem>('[item-id="settings"]')!;
    const homeButton = home.shadowRoot!.querySelector<HTMLElement>('.item')!;
    const learnButton = learn.shadowRoot!.querySelector<HTMLElement>('.item')!;
    const composeButton =
      compose.shadowRoot!.querySelector<HTMLElement>('.item')!;
    const settingsButton =
      settings.shadowRoot!.querySelector<HTMLElement>('.item')!;
    const eventPromise = oneEvent(el, 'ws-drawer-item-click');

    homeButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'Enter', bubbles: true})
    );
    const event = await eventPromise;
    assert.deepEqual(event.detail, {itemId: 'home'});

    homeButton.focus();
    homeButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true})
    );
    assert.equal(learn.shadowRoot!.activeElement, learnButton);

    learnButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true})
    );
    assert.equal(compose.shadowRoot!.activeElement, composeButton);

    composeButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowDown', bubbles: true})
    );
    assert.equal(settings.shadowRoot!.activeElement, settingsButton);

    settingsButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowUp', bubbles: true})
    );
    assert.equal(compose.shadowRoot!.activeElement, composeButton);
  });

  test('supports keyboard expansion, collapse, and parent focus', async () => {
    const el = await fixture<WsDrawer>(html`
      <ws-drawer>
        <ws-drawer-item item-id="learn" title="Learn">
          <ws-drawer-item item-id="compose" title="Compose"></ws-drawer-item>
        </ws-drawer-item>
      </ws-drawer>
    `);
    const learn = el.querySelector<WsDrawerItem>('[item-id="learn"]')!;
    const compose = el.querySelector<WsDrawerItem>('[item-id="compose"]')!;
    const learnButton = learn.shadowRoot!.querySelector<HTMLElement>('.item')!;
    const composeButton =
      compose.shadowRoot!.querySelector<HTMLElement>('.item')!;

    learnButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowRight', bubbles: true})
    );
    await learn.updateComplete;
    assert.isTrue(learn.expanded);

    composeButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true})
    );
    assert.equal(learn.shadowRoot!.activeElement, learnButton);

    learnButton.dispatchEvent(
      new KeyboardEvent('keydown', {key: 'ArrowLeft', bubbles: true})
    );
    await learn.updateComplete;
    assert.isFalse(learn.expanded);
  });
});
