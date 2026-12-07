import { isPlatformBrowser } from '@angular/common';
import { computed, DOCUMENT, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export type Scheme = 'light' | 'dark';

/** Chave e formato (JSON) herdados do injectLocalStorage, para manter a escolha de quem já visitou. */
const STORAGE_KEY = 'theme';
const FOLLOW_SYSTEM = 'light dark';
const DARK_QUERY = '(prefers-color-scheme: dark)';
const THEME_COLORS: Record<Scheme, string> = { light: '#F7F5EB', dark: '#1e1e1e' };

/** Valor ausente, inválido ou corrompido significa "seguir o sistema". */
function parseStoredScheme(value: string | null): Scheme | undefined {
  try {
    const parsed: unknown = JSON.parse(value ?? 'null');
    return parsed === 'light' || parsed === 'dark' ? parsed : undefined;
  } catch {
    return undefined;
  }
}

/**
 * Esquema claro/escuro: segue o sistema e guarda só a escolha que diverge dele.
 * O CSS reage à <meta name="color-scheme">; este serviço mantém meta, theme-color e storage em sincronia.
 */
@Injectable({ providedIn: 'root' })
export class ColorScheme {
  readonly #document = inject(DOCUMENT);
  readonly #systemScheme = signal<Scheme>('dark');
  readonly #storedScheme = signal<Scheme | undefined>(undefined);

  /** Esquema renderizado: a escolha gravada ou, sem ela, o do sistema. */
  readonly scheme = computed(() => this.#storedScheme() ?? this.#systemScheme());

  constructor() {
    const window = this.#document.defaultView;
    if (!isPlatformBrowser(inject(PLATFORM_ID)) || !window) return;

    const darkQuery = window.matchMedia(DARK_QUERY);
    this.#systemScheme.set(darkQuery.matches ? 'dark' : 'light');
    darkQuery.addEventListener('change', (event) => this.#systemScheme.set(event.matches ? 'dark' : 'light'));

    this.#storedScheme.set(this.#readStoredScheme());
    window.addEventListener('storage', (event) => {
      if (event.key !== STORAGE_KEY) return;
      this.#storedScheme.set(parseStoredScheme(event.newValue));
      this.#applyToDocument();
    });
    this.#applyToDocument();
  }

  /**
   * Vai para o oposto do que está na tela. Se o destino coincide com o sistema, apaga a escolha
   * (volta a seguir o sistema) em vez de gravar, para não fixar o tema sem a pessoa perceber.
   */
  toggle() {
    const target: Scheme = this.scheme() === 'dark' ? 'light' : 'dark';
    const stored = target === this.#systemScheme() ? undefined : target;
    this.#storedScheme.set(stored);
    this.#writeStorage(stored);
    this.#applyToDocument();
  }

  #applyToDocument() {
    const stored = this.#storedScheme();
    const colorSchemeMeta = this.#document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]');
    if (colorSchemeMeta) colorSchemeMeta.content = stored ?? FOLLOW_SYSTEM;

    // Cada meta theme-color tem a media de um esquema; com escolha manual, todas usam a cor escolhida.
    for (const meta of this.#document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')) {
      const metaScheme: Scheme = meta.getAttribute('media')?.includes('dark') ? 'dark' : 'light';
      meta.content = THEME_COLORS[stored ?? metaScheme];
    }
  }

  #readStoredScheme() {
    try {
      return parseStoredScheme(localStorage.getItem(STORAGE_KEY));
    } catch {
      return undefined;
    }
  }

  #writeStorage(scheme: Scheme | undefined) {
    try {
      if (scheme) localStorage.setItem(STORAGE_KEY, JSON.stringify(scheme));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Armazenamento bloqueado: a troca vale só nesta visita, o tema já foi aplicado na página.
    }
  }
}
