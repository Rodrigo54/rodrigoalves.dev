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
    <main class="content">
      <ng-content></ng-content>
    </main>
    <aside class="menubar">
      <menubar />
    </aside>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      /* A página inteira rola, e as laterais (faixas de cima e de baixo, na tela estreita) ficam presas. No toque quem
         rola é o documento, para o navegador recolher as barras dele. */
      :host {
        display: grid;
        grid-template-columns: 20rem minmax(0, 1fr) 3.75rem;
        /* auto, e não minmax(100dvh, auto): com altura fixa a linha pararia em 100dvh, o conteúdo vazaria dela e as
           laterais se soltariam na rolagem. */
        grid-template-rows: auto;
        min-block-size: 100dvh;
        @media (width <= 73.125em) {
          /* 1170px */
          grid-template-columns: minmax(0, 1fr);
          grid-template-rows: var(--top-bar-block-size) 1fr var(--bottom-bar-block-size);
          /* O que recebe foco ou âncora não para embaixo das faixas (no toque, quem cuida é o <html>, no global.css). */
          scroll-padding-block: var(--top-bar-block-size) var(--bottom-bar-block-size);
        }
        /* O degradê fica parado na janela. Não usa background-attachment: fixed, que o Safari do iOS ignora. */
        &::before {
          content: '';
          position: fixed;
          inset: 0 0 auto;
          z-index: -1;
          block-size: 100lvh;
          background: var(--backdrop);
        }
        /* Com mouse a barra de rolagem ocupa espaço, e atrás da barra da janela o navegador pinta só uma cor lisa.
           Rolando aqui, o degradê do elemento segue por trás dela. O espaço dela fica sempre reservado, para a página
           que não rola não ficar mais larga que as outras. */
        @media (hover: hover) and (pointer: fine) {
          block-size: 100dvh;
          overflow-y: auto;
          scrollbar-gutter: stable;
          background: var(--backdrop);
        }
      }
      .content {
        display: block;
        /* Bloco de contenção dos .visually-hidden (position: absolute): sem isso eles são posicionados em relação à
           janela e criam uma segunda rolagem no <html>. */
        position: relative;
      }
      .sidebar,
      .menubar {
        display: block;
        position: sticky;
        inset-block-start: 0;
        block-size: 100dvh;
      }
      .sidebar {
        overflow-y: auto;
      }
      @media (width <= 73.125em) {
        /* 1170px: as faixas ocupam a grade toda para poderem acompanhar a rolagem. O conteúdo passa por baixo
           delas, e a cor lisa é a da ponta do degradê em que cada uma fica. */
        .content {
          grid-area: 2 / 1;
        }
        .sidebar,
        .menubar {
          grid-area: 1 / 1 / -1 / -1;
          z-index: 1;
        }
        .sidebar {
          block-size: var(--top-bar-block-size);
          overflow-y: visible;
          background: var(--backdrop-start-color);
        }
        .menubar {
          align-self: end;
          inset-block: auto 0;
          block-size: var(--bottom-bar-block-size);
          background: var(--backdrop-end-color);
        }
      }
    `,
  ],
})
export default class LayoutComponent {}
