---
layout: example.11ty.cjs
title: Workshop Expressive Web Components ⌲ Examples ⌲ Timeline
tags: example
name: Timeline
description: Vertical, chronological ws-timeline lists
order: 17
---

<p>Timelines list dated entries in order, joined by a rail, such as upcoming sessions or a change history.</p>

## Live demo

<div class="demo-panel">
  <ws-timeline>
    <ws-timeline-item current>
      <strong>Thu 3 Dec · 10:00</strong>
      <div>Python office hours</div>
      <ws-badge tone="success">Confirmed</ws-badge>
    </ws-timeline-item>
    <ws-timeline-item>
      <strong>Fri 4 Dec · 08:00</strong>
      <div>Algorithms review</div>
      <ws-badge tone="warning">Awaiting confirmation</ws-badge>
    </ws-timeline-item>
  </ws-timeline>
</div>

## Code

```html
<ws-timeline>
  <ws-timeline-item current>
    <strong>Thu 3 Dec · 10:00</strong>
    <div>Python office hours</div>
  </ws-timeline-item>
  <ws-timeline-item>
    <strong>Fri 4 Dec · 08:00</strong>
    <div>Algorithms review</div>
  </ws-timeline-item>
</ws-timeline>
```

## API

`ws-timeline` has no properties; it lays out its `ws-timeline-item` children and gives itself `role="list"` unless a role is set.

| Element            | Property  | Type      | Default | Description                                                        |
| ------------------ | --------- | --------- | ------- | ------------------------------------------------------------------ |
| `ws-timeline-item` | `current` | `boolean` | `false` | Fills and rings the marker to highlight the current or next entry. |

| Custom property               | Default                      | Description                          |
| ----------------------------- | ---------------------------- | ------------------------------------ |
| `--ws-timeline-marker-size`   | `8px`                        | Diameter of each marker.             |
| `--ws-timeline-marker-color`  | `--ws-color-outline-variant` | Marker color of ordinary entries.    |
| `--ws-timeline-current-color` | `--ws-color-primary`         | Marker color of `current` entries.   |
| `--ws-timeline-rail-color`    | `--ws-color-outline-variant` | Color of the connecting rail.        |
| `--ws-timeline-gap`           | `12px`                       | Space between the rail and content.  |
| `--ws-timeline-spacing`       | `20px`                       | Space below each entry but the last. |
| `--ws-timeline-marker-offset` | `5px`                        | Nudges the marker to the first line. |

CSS parts on `ws-timeline-item`: `marker`, `rail`, `content`. On `ws-timeline`: `list`.

## Slots

| Element            | Slot    | Description                               |
| ------------------ | ------- | ----------------------------------------- |
| `ws-timeline`      | default | `ws-timeline-item` elements, in order.    |
| `ws-timeline-item` | default | The entry content: time, title, metadata. |

## Events

Neither element emits component-specific events. Put links or buttons inside an item when an entry must be actionable.

## Accessibility notes

- The timeline is exposed as a list and each item as a list item, so assistive technology announces the count.
- The marker and rail are decorative and hidden from assistive technology.
- `current` is visual only. State what makes an entry current, such as its date or a status badge, in the item text.

## Design notes

- Order entries chronologically; mark at most one entry as `current`.
- Lead each item with its time so the list scans as a schedule.
- Keep entries short; link to a detail page rather than nesting long content.
