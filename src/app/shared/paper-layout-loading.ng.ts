import { Component, ChangeDetectionStrategy } from '@angular/core';

@Component({
  selector: 'paper-layout-loading',
  host: { 'aria-busy': 'true' },
  template: `
    <div class="paper">
      <div class="cover"></div>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: block;
      }
      .paper {
        display: block;
        inline-size: var(--paper-inline-size);
        margin: var(--space-chapter) auto;
        border: 1px solid var(--paper-edge-color);
        box-shadow: var(--paper-shadow);
        background: var(--paper-color);
        min-block-size: 900px;
        @media (width <= 48em) {
          /* 768px: a folha ocupa a tela toda, sem contorno nas laterais */
          margin-block-start: 0;
          border-inline: none;
        }
      }
      .cover {
        display: block;
        block-size: var(--paper-cover-block-size);
        background: color-mix(in srgb, var(--paper-color), var(--text-color) 15%);
      }
    `,
  ],
})
export default class PaperLayoutLoading {}
