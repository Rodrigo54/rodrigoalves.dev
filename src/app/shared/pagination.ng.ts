import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { ListBar } from '@shared/list-bar.ng';
import { matArrowBackIosOutline, matArrowForwardIosOutline } from '@ng-icons/material-icons/outline';

@Component({
  selector: 'pagination',
  imports: [ListBar, NgIcon, RouterLink],
  providers: [
    provideIcons({
      matArrowBackIosOutline,
      matArrowForwardIosOutline,
    }),
  ],
  template: `
    <list-bar>
      <div class="pagination-prev">
        @if (showPrev()) {
          <a [routerLink]="[]" [queryParams]="{ page: previousPage() }" aria-label="Página Anterior">
            <ng-icon name="matArrowBackIosOutline" />
            <span>Página Anterior</span>
          </a>
        }
      </div>
      <div class="pagination-info">
        <p><span>Página</span> {{ page() }} de {{ total() }}</p>
      </div>
      <div class="pagination-next">
        @if (showNext()) {
          <a [routerLink]="[]" [queryParams]="{ page: nextPage() }" aria-label="Próxima Página">
            <span>Próxima Página</span>
            <ng-icon name="matArrowForwardIosOutline" />
          </a>
        }
      </div>
    </list-bar>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: block;
        margin-top: auto;
        color: var(--text-color);
        /* Altura e recuo vêm do list-bar; aqui só a divisão em três colunas. */
        list-bar {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          align-items: center;
        }
        a {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: var(--space-item);
          padding: var(--space-tight) var(--space-item);
          border-radius: 6px;
          color: var(--text-color);
          text-decoration: none;
          transition:
            background-color 0.3s,
            color 0.3s;
          &:hover {
            background: var(--primary-color);
            color: var(--primary-color-contrast);
          }
        }
        .pagination-next {
          display: block;
          justify-self: end;
        }
        .pagination-prev {
          display: block;
          justify-self: start;
        }
        .pagination-info {
          display: block;
          justify-self: center;
          text-align: center;
          p {
            margin: 0;
            font-size: var(--font-size-ui);
            @media (width <= 28.125em) {
              /* 450px */
              span {
                display: none;
              }
            }
          }
        }
        @media (width <= 73.125em) {
          /* 1170px */
          font-size: var(--font-size-small);
          a {
            span {
              display: none;
              visibility: hidden;
            }
          }
        }
      }
    `,
  ],
})
export class Pagination {
  page = input(1);
  total = input.required<number>();

  showPrev = computed(() => {
    const isFirst = this.page() === 1;
    return !isFirst && this.total() > 1;
  });

  showNext = computed(() => {
    const isLast = this.page() === this.total();
    return !isLast && this.total() > 1;
  });

  nextPage = computed(() => this.page() + 1);
  previousPage = computed(() => this.page() - 1);
}
