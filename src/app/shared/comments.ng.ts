import { afterNextRender, ChangeDetectionStrategy, Component, DOCUMENT, effect, inject, signal } from '@angular/core';
import { ColorScheme } from '@utils/color-scheme.service';
import { buildGiscusTheme, GISCUS_BASE_THEMES } from '@utils/giscus-theme';

const GISCUS_ORIGIN = 'https://giscus.app';

@Component({
  selector: 'comments',
  imports: [],
  host: {
    '(window:message)': 'handleMessage($event)',
  },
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

  /** O iframe só recebe o tema depois de montado; a primeira mensagem dele avisa isso. */
  isWidgetReady = signal(false);

  #themeRef = effect(() => {
    const scheme = this.colorScheme.scheme();
    if (!this.isWidgetReady()) return;
    const pageStyles = getComputedStyle(this.document.documentElement);
    this.sendMessage({ setConfig: { theme: buildGiscusTheme(scheme, pageStyles) } });
  });

  #ref = afterNextRender(() => {
    const giscusTheme = GISCUS_BASE_THEMES[this.colorScheme.scheme()];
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

  handleMessage(event: MessageEvent) {
    if (event.origin === GISCUS_ORIGIN) this.isWidgetReady.set(true);
  }

  sendMessage<T>(message: T) {
    const iframe = this.document.querySelector<HTMLIFrameElement>('iframe.giscus-frame');
    if (!iframe || !iframe.contentWindow) return;
    iframe.contentWindow.postMessage({ giscus: message }, GISCUS_ORIGIN);
  }
}
