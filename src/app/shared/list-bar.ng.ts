import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Faixa de altura fixa das listagens: o título no topo e a paginação no rodapé ficam com a mesma altura e o
 * mesmo recuo, direto no fundo da janela.
 */
@Component({
  selector: 'list-bar',
  template: `<ng-content />`,
  styles: `
    :host {
      display: flex;
      align-items: center;
      block-size: 4.5rem;
      /* O mesmo recuo dos cards, definido no posts-list. */
      padding-inline: var(--list-inset);
      @media (width <= 73.125em) {
        /* 1170px */
        block-size: 3rem;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ListBar {}
