import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Faixa de altura fixa das listagens: o título no topo e a paginação no rodapé ficam com a mesma altura e o
 * mesmo recuo. A borda fica do lado que separa a faixa da lista (edge).
 */
@Component({
  selector: 'list-bar',
  host: {
    '[class]': 'edge()',
  },
  template: `<ng-content />`,
  styles: `
    :host {
      --list-bar-border: 1px solid color-mix(in srgb, var(--paper-edge-color), transparent 50%);
      display: flex;
      align-items: center;
      block-size: 4.5rem;
      /* O mesmo recuo da .posts do posts-list: o título e a paginação alinham com os cards. */
      padding-inline: 20px;
      @media (width <= 73.125em) {
        /* 1170px */
        block-size: 3rem;
      }
    }
    :host(.top) {
      border-block-start: var(--list-bar-border);
    }
    :host(.bottom) {
      border-block-end: var(--list-bar-border);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListBar {
  edge = input.required<'top' | 'bottom'>();
}
