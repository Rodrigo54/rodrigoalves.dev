import { isPlatformBrowser, ViewportScroller } from '@angular/common';
import { DOCUMENT, inject, Injectable, PLATFORM_ID } from '@angular/core';

/** O layout ocupa a janela e rola a página nos aparelhos com mouse; no toque quem rola é o documento. */
const WINDOW_LAYOUT_SELECTOR = 'layout';

/**
 * Rolagem da página para o router (volta à posição anterior, topo na página nova) e para o "Voltar ao topo".
 * O ViewportScroller padrão só conhece a janela. Aqui os dois roladores possíveis recebem a mesma posição:
 * o que não rola ignora o pedido e fica em zero.
 */
@Injectable()
export class PageScroller implements ViewportScroller {
  readonly #document = inject(DOCUMENT);
  readonly #isBrowser = isPlatformBrowser(inject(PLATFORM_ID));

  /** Sem efeito: o recuo das faixas fixas vem do scroll-padding do CSS. */
  setOffset() {}

  getScrollPosition(): [number, number] {
    const scrollers = this.#getScrollers();
    return [
      Math.max(0, ...scrollers.map(({ scrollLeft }) => scrollLeft)),
      Math.max(0, ...scrollers.map(({ scrollTop }) => scrollTop)),
    ];
  }

  scrollToPosition([left, top]: [number, number], options?: ScrollOptions) {
    for (const scroller of this.#getScrollers()) scroller.scrollTo({ ...options, left, top });
  }

  scrollToAnchor(anchor: string, options?: ScrollOptions) {
    if (this.#isBrowser) this.#document.getElementById(anchor)?.scrollIntoView(options);
  }

  setHistoryScrollRestoration(scrollRestoration: ScrollRestoration) {
    if (this.#isBrowser) this.#document.defaultView!.history.scrollRestoration = scrollRestoration;
  }

  #getScrollers(): Element[] {
    if (!this.#isBrowser) return [];
    return [this.#document.documentElement, ...this.#document.querySelectorAll(WINDOW_LAYOUT_SELECTOR)];
  }
}
