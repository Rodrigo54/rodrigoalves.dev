import { ViewportScroller } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, DOCUMENT, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { boxHomeSolid } from '@ng-icons/boxicons/solid';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { iconoirArrowUp, iconoirCell2x2, iconoirTableRows } from '@ng-icons/iconoir';
import { matDarkModeOutline, matLightModeOutline } from '@ng-icons/material-icons/outline';
import { ColorScheme } from '@utils/color-scheme.service';
import { injectLocalStorage } from 'ngxtension/inject-local-storage';

@Component({
  selector: 'menubar',
  template: `
    <!-- Os rótulos dizem a ação do clique (o estado seguinte), por isso não há aria-pressed. -->
    <div class="top-icons">
      <a class="icon-button" routerLink="/blog" aria-label="Ir para o blog">
        <ng-icon name="boxHomeSolid" />
      </a>
    </div>
    <div class="bottom-icons">
      <button type="button" class="icon-button only-dark-scheme" (click)="toggleTheme()" aria-label="Ativar tema claro">
        <ng-icon name="matDarkModeOutline" />
      </button>
      <button
        type="button"
        class="icon-button only-light-scheme"
        (click)="toggleTheme()"
        aria-label="Ativar tema escuro">
        <ng-icon name="matLightModeOutline" />
      </button>
      <button type="button" class="icon-button grid-button" (click)="toggleGrid()" [attr.aria-label]="gridLabel()">
        <ng-icon [name]="gridIcon()" />
      </button>
      <button type="button" class="icon-button" (click)="toTop()" aria-label="Voltar ao topo">
        <ng-icon name="iconoirArrowUp" />
      </button>
    </div>
  `,
  styles: [
    `
      :host {
        --ng-icon__size: 1.875rem;
        color: var(--text-color);
        display: grid;
        grid-template-columns: 1fr;
        grid-template-rows: auto 1fr auto;
        grid-template-areas: 'top-icons' '.' 'bottom-icons';
        height: 100%;
        padding: var(--space-block) 0;
        @media (width <= 73.125em) {
          /* 1170px */
          --ng-icon__size: 1.6rem;
          grid-template-columns: auto 1fr auto;
          grid-template-rows: 1fr;
          grid-template-areas: 'top-icons . bottom-icons';
          padding: 0 var(--space-group);
        }
        @media (width <= 48em) {
          /* 768px */
          .grid-button {
            display: none;
          }
        }
      }
      .top-icons,
      .bottom-icons {
        display: flex;
        flex-flow: column nowrap;
        justify-content: center;
        align-items: center;
        gap: var(--space-section);
        @media (width <= 73.125em) {
          /* 1170px */
          flex-flow: row nowrap;
        }
      }
      .top-icons {
        grid-area: top-icons;
      }
      .bottom-icons {
        grid-area: bottom-icons;
      }
      .icon-button {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        inline-size: 2.5rem;
        block-size: 2.5rem;
        padding: 0;
        border: none;
        border-radius: 50%;
        background: none;
        color: inherit;
        cursor: pointer;
        transition:
          background-color 0.3s,
          color 0.3s;
        &:hover {
          background: var(--primary-color);
          color: var(--primary-color-contrast);
        }
      }
    `,
  ],
  imports: [NgIcon, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  viewProviders: [
    provideIcons({
      boxHomeSolid,
      iconoirArrowUp,
      iconoirCell2x2,
      iconoirTableRows,
      matDarkModeOutline,
      matLightModeOutline,
    }),
  ],
})
export default class Menubar {
  document = inject(DOCUMENT);
  gridType = injectLocalStorage<'cell' | 'row'>('grid', { defaultValue: 'row' });
  viewportScroller = inject(ViewportScroller);
  colorScheme = inject(ColorScheme);
  gridIcon = computed(() => (this.gridType() === 'row' ? 'iconoirCell2x2' : 'iconoirTableRows'));
  gridLabel = computed(() => (this.gridType() === 'row' ? 'Mostrar artigos em grade' : 'Mostrar artigos em lista'));

  toTop() {
    const prefersReducedMotion = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.viewportScroller.scrollToPosition([0, 0], { behavior: prefersReducedMotion ? 'instant' : 'smooth' });
  }

  toggleGrid() {
    this.gridType.update(icon => (icon === 'row' ? 'cell' : 'row'));
  }

  toggleTheme() {
    this.colorScheme.toggle();
  }
}
