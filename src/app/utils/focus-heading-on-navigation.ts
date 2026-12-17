import { isPlatformBrowser } from '@angular/common';
import {
  afterEveryRender,
  AfterRenderRef,
  DOCUMENT,
  EnvironmentProviders,
  inject,
  Injector,
  PLATFORM_ID,
  provideAppInitializer,
} from '@angular/core';
import { NavigationEnd, NavigationStart, Router } from '@angular/router';

const MAIN_HEADING_SELECTOR = 'main h1';

/**
 * Leva o foco ao <h1> da página nova depois de cada navegação interna, para o leitor de tela anunciar o
 * título e o próximo Tab seguir pelo conteúdo, não pelo menu. A primeira carga não mexe no foco, nem a
 * navegação para uma âncora (#id) da mesma página. O <h1> do post só aparece depois que o markdown
 * carrega, por isso a busca se repete a cada renderização até achá-lo ou até a próxima navegação.
 */
export function provideFocusHeadingOnNavigation(): EnvironmentProviders {
  return provideAppInitializer(() => {
    if (!isPlatformBrowser(inject(PLATFORM_ID))) return;
    const router = inject(Router);
    const document = inject(DOCUMENT);
    const injector = inject(Injector);
    let isInitialNavigation = true;
    let pendingFocus: AfterRenderRef | undefined;

    router.events.subscribe(event => {
      if (event instanceof NavigationStart) {
        pendingFocus?.destroy();
        return;
      }
      if (!(event instanceof NavigationEnd)) return;
      if (isInitialNavigation) {
        isInitialNavigation = false;
        return;
      }
      if (router.parseUrl(event.urlAfterRedirects).fragment) return;
      pendingFocus = afterEveryRender(
        () => {
          const heading = document.querySelector<HTMLElement>(MAIN_HEADING_SELECTOR);
          if (!heading) return;
          focusHeading(heading);
          pendingFocus?.destroy();
        },
        { injector },
      );
    });
  });
}

/** Foca o título sem rolar a página; tabindex -1 deixa focar por script sem entrar na ordem do Tab. */
function focusHeading(heading: HTMLElement) {
  heading.tabIndex = -1;
  heading.focus({ preventScroll: true });
}
