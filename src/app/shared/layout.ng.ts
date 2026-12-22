import { Component, ChangeDetectionStrategy } from '@angular/core';
import Menubar from '@shared/menubar.ng';
import Sidebar from '@shared/sidebar.ng';

@Component({
  selector: 'layout',
  imports: [Menubar, Sidebar],
  template: `
    <aside class="sidebar">
      <sidebar />
    </aside>
    <main class="content" id="content">
      <ng-content></ng-content>
    </main>
    <aside class="menubar">
      <menubar />
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: grid;
        grid-template-columns: 20rem 1fr 3.75rem;
        grid-template-rows: 100dvh;
        grid-template-areas: 'sidebar content menubar';
        max-height: 100dvh;
        max-width: 100dvw;
        overflow: hidden;
        background: linear-gradient(to bottom, var(--backdrop-start-color), var(--backdrop-end-color));
        @media (width <= 73.125em) {
          /* 1170px */
          grid-template-columns: auto;
          grid-template-rows: 4.5rem 1fr 3.75rem;
          grid-template-areas: 'sidebar' 'content' 'menubar';
        }
      }
      .sidebar {
        display: block;
        grid-area: sidebar;
      }
      .content {
        display: block;
        /* Contêiner de scroll vira o bloco de contenção: sem isso, um .visually-hidden (position: absolute)
           no fim da lista é posicionado em relação à página e estica o scroll do <html>. */
        position: relative;
        grid-area: content;
        overflow: auto;
      }
      .menubar {
        display: block;
        grid-area: menubar;
      }
    `,
  ],
})
export default class LayoutComponent {}
