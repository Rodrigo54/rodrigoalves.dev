import { DOCUMENT, EnvironmentProviders, inject, provideAppInitializer } from '@angular/core';
import { SwUpdate } from '@angular/service-worker';

/**
 * Recarrega a página quando o service worker não consegue mais servir a versão em uso (cache limpo e
 * chunk já apagado do servidor). Versão nova (VERSION_READY) não dispara nada: entra na próxima carga,
 * sem interromper a leitura.
 */
export function provideReloadOnUnrecoverable(): EnvironmentProviders {
  return provideAppInitializer(() => {
    const updates = inject(SwUpdate);
    const location = inject(DOCUMENT).defaultView?.location;
    if (!updates.isEnabled || !location) return;
    updates.unrecoverable.subscribe(() => location.reload());
  });
}
