import { afterNextRender, ChangeDetectionStrategy, Component, DOCUMENT, effect, inject } from '@angular/core';
import { ColorScheme, Scheme } from '@utils/color-scheme.service';

const GISCUS_THEMES: Record<Scheme, string> = {
  dark: 'noborder_dark',
  // Paleta clara que também atende quem tem tritanopia.
  light: 'light_tritanopia',
};

@Component({
  selector: 'comments',
  imports: [],
  template: `
    <h2>Comentários</h2>
    <div id="comments" class="giscus"></div>
  `,
  styles: `
    :host {
      display: block;
      /* Último bloco da página: só renderiza perto da tela. A altura estimada evita pulos na rolagem. */
      content-visibility: auto;
      contain-intrinsic-size: auto none auto 30rem;
      /* A largura do papel; no celular, onde ele ocupa a tela toda, sobra o recuo dos lados. */
      width: min(var(--paper-inline-size), 100% - 2 * var(--space-group));
      margin: var(--space-chapter) auto;
    }
    h2 {
      margin: 0 0 var(--space-group);
      font-size: var(--font-size-x-large);
      font-family: var(--font-heading);
      color: var(--text-color);
      font-weight: var(--font-weight-regular);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Comments {
  document = inject(DOCUMENT);
  colorScheme = inject(ColorScheme);

  #themeRef = effect(() => {
    const giscusTheme = GISCUS_THEMES[this.colorScheme.scheme()];
    this.sendMessage({
      setConfig: {
        theme: giscusTheme,
      },
    });
  });

  #ref = afterNextRender(() => {
    const giscusTheme = GISCUS_THEMES[this.colorScheme.scheme()];
    const giscusScript = this.document.createElement('script');
    giscusScript.src = 'https://giscus.app/client.js';
    giscusScript.setAttribute('src', 'https://giscus.app/client.js');
    giscusScript.setAttribute('data-repo', 'rodrigo54/rodrigoalves.dev');
    giscusScript.setAttribute('data-repo-id', 'MDEwOlJlcG9zaXRvcnkzNjM5NzI5OQ==');
    giscusScript.setAttribute('data-category', 'Blog');
    giscusScript.setAttribute('data-category-id', 'DIC_kwDOAitg884CrRZt');
    giscusScript.setAttribute('data-mapping', 'pathname');
    giscusScript.setAttribute('data-strict', '0');
    giscusScript.setAttribute('data-reactions-enabled', '1');
    giscusScript.setAttribute('data-emit-metadata', '0');
    giscusScript.setAttribute('data-input-position', 'bottom');
    giscusScript.setAttribute('data-theme', giscusTheme);
    giscusScript.setAttribute('data-lang', 'pt');
    giscusScript.setAttribute('crossorigin', 'anonymous');
    giscusScript.setAttribute('async', '');
    this.document.head.appendChild(giscusScript);
  });

  sendMessage<T>(message: T) {
    const iframe = this.document.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage({ giscus: message }, 'https://giscus.app');
  }
}
