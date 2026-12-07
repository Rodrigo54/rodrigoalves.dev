import { Component, DOCUMENT, inject, linkedSignal, ChangeDetectionStrategy } from '@angular/core';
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
    <div class="top-icons">
      <ng-icon name="boxHomeSolid" [routerLink]="['/blog']" aria-hidden="false" aria-label="Go to blog" />
    </div>
    <div class="bottom-icons">
      <ng-icon class="only-dark-scheme" (click)="toggleTheme()" name="matDarkModeOutline" aria-label="Toggle theme" />
      <ng-icon class="only-light-scheme" (click)="toggleTheme()" name="matLightModeOutline" aria-label="Toggle theme" />
      <ng-icon class="grid-icon" [name]="gridIcon()" (click)="toggleGrid()" aria-label="Toggle grid" />
      <ng-icon (click)="toTop()" name="iconoirArrowUp" aria-label="Scroll to top" />
    </div>
  `,
  styles: [
    `
      :host {
        --ng-icon__size: 2rem;
        color: var(--text-color);
        display: grid;
        grid-template-columns: 1fr;
        grid-template-rows: 2rem 1fr auto;
        grid-template-areas: 'top-icons' '.' 'bottom-icons';
        height: 100%;
        padding: 2rem 0.8rem;
        @media (max-width: 1170px) {
          --ng-icon__size: 1.6rem;
          grid-template-columns: 2rem 1fr auto;
          grid-template-rows: 1fr;
          grid-template-areas: 'top-icons . bottom-icons';
          padding: 0.8rem 1rem;
        }
        @media (max-width: 768px) {
          .grid-icon {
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
        gap: 2rem;
        @media (max-width: 1170px) {
          flex-flow: row nowrap;
          gap: 2rem;
        }
      }
      .top-icons {
        grid-area: top-icons;
      }
      .bottom-icons {
        grid-area: bottom-icons;
      }
      ng-icon {
        cursor: pointer;
        transition: color 0.5s;
        &:hover {
          color: var(--primary-color);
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
  colorScheme = inject(ColorScheme);
  gridIcon = linkedSignal(() => (this.gridType() === 'row' ? 'iconoirCell2x2' : 'iconoirTableRows'));

  toTop() {
    const prefersReducedMotion = this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.document.getElementById('content')?.scroll({ top: 0, behavior: prefersReducedMotion ? 'instant' : 'smooth' });
  }

  toggleGrid() {
    this.gridType.update((icon) => (icon === 'row' ? 'cell' : 'row'));
  }

  toggleTheme() {
    this.colorScheme.toggle();
  }
}
