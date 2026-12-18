import { provideContent, withMarkdownRenderer } from '@analogjs/content';
import { provideFileRouter } from '@analogjs/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { ApplicationConfig, isDevMode, provideZonelessChangeDetection } from '@angular/core';
import { provideClientHydration, withIncrementalHydration } from '@angular/platform-browser';
import { withViewTransitions } from '@angular/router';
import { provideServiceWorker } from '@angular/service-worker';
import { provideFocusHeadingOnNavigation } from '@utils/focus-heading-on-navigation';
import { provideReloadOnUnrecoverable } from '@utils/reload-on-unrecoverable';

export const appConfig: ApplicationConfig = {
  providers: [
    provideZonelessChangeDetection(),
    provideHttpClient(withFetch()),
    provideClientHydration(withIncrementalHydration()),
    provideContent(withMarkdownRenderer()),
    // Cross-fade entre rotas onde há View Transitions; a primeira (hidratação) não anima.
    provideFileRouter(withViewTransitions({ skipInitialTransition: true })),
    provideServiceWorker('ngsw-worker.js', {
      enabled: !isDevMode(),
      registrationStrategy: 'registerWhenStable:30000',
    }),
    provideReloadOnUnrecoverable(),
    provideFocusHeadingOnNavigation(),
  ],
};
