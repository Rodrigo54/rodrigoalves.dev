import { ApplicationInitStatus, DOCUMENT } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { SwUpdate, UnrecoverableStateEvent, VersionEvent } from '@angular/service-worker';
import { Subject } from 'rxjs';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { provideReloadOnUnrecoverable } from './reload-on-unrecoverable';

async function setup(isEnabled: boolean) {
  const unrecoverable = new Subject<UnrecoverableStateEvent>();
  const versionUpdates = new Subject<VersionEvent>();
  const reload = vi.fn();
  TestBed.configureTestingModule({
    providers: [
      { provide: SwUpdate, useValue: { isEnabled, unrecoverable, versionUpdates } },
      { provide: DOCUMENT, useValue: { defaultView: { location: { reload } } } },
      provideReloadOnUnrecoverable(),
    ],
  });
  await TestBed.inject(ApplicationInitStatus).donePromise;
  return { unrecoverable, versionUpdates, reload };
}

describe('provideReloadOnUnrecoverable', () => {
  afterEach(() => TestBed.resetTestingModule());

  it('recarrega a página quando o worker entra em estado irrecuperável', async () => {
    const { unrecoverable, reload } = await setup(true);
    unrecoverable.next({ type: 'UNRECOVERABLE_STATE', reason: 'chunk apagado' });
    expect(reload).toHaveBeenCalledOnce();
  });

  it('não recarrega quando uma versão nova fica pronta', async () => {
    const { versionUpdates, reload } = await setup(true);
    versionUpdates.next({
      type: 'VERSION_READY',
      currentVersion: { hash: 'antigo' },
      latestVersion: { hash: 'novo' },
    });
    expect(reload).not.toHaveBeenCalled();
  });

  it('não assina nada quando o service worker está desligado', async () => {
    const { unrecoverable, reload } = await setup(false);
    unrecoverable.next({ type: 'UNRECOVERABLE_STATE', reason: 'chunk apagado' });
    expect(reload).not.toHaveBeenCalled();
  });
});
