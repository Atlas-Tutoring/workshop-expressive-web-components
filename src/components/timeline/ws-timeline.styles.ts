import {css} from 'lit';

export const wsTimelineStyles = css`
  :host {
    display: block;
    font-family: var(
      --ws-font-family,
      'Google Sans Flex',
      system-ui,
      sans-serif
    );
  }

  :host([hidden]) {
    display: none;
  }

  .list {
    display: grid;
    gap: 0;
  }
`;

export const wsTimelineItemStyles = css`
  :host {
    --_marker-size: var(--ws-timeline-marker-size, 8px);
    display: grid;
    gap: var(--ws-timeline-gap, 12px);
    grid-template-columns: var(--_marker-size) minmax(0, 1fr);
    position: relative;
  }

  :host([hidden]) {
    display: none;
  }

  .track {
    display: grid;
    grid-template-rows: auto 1fr;
    justify-items: center;
    padding-block-start: var(--ws-timeline-marker-offset, 5px);
  }

  .marker {
    background: var(
      --ws-timeline-marker-color,
      var(--ws-color-outline-variant, #e3e6ed)
    );
    block-size: var(--_marker-size);
    border-radius: 50%;
    box-sizing: border-box;
    inline-size: var(--_marker-size);
  }

  :host([current]) .marker {
    background: var(
      --ws-timeline-current-color,
      var(--ws-color-primary, #7c5cff)
    );
    box-shadow: 0 0 0 3px
      color-mix(
        in srgb,
        var(--ws-timeline-current-color, var(--ws-color-primary, #7c5cff)) 22%,
        transparent
      );
  }

  .rail {
    background: var(
      --ws-timeline-rail-color,
      var(--ws-color-outline-variant, #e3e6ed)
    );
    inline-size: 1px;
    margin-block-start: 6px;
    min-block-size: 12px;
  }

  :host(:last-child) .rail {
    display: none;
  }

  .content {
    min-inline-size: 0;
    padding-block-end: var(--ws-timeline-spacing, 20px);
  }

  :host(:last-child) .content {
    padding-block-end: 0;
  }
`;
