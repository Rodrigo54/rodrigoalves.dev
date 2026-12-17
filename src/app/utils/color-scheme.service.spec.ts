import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { ColorScheme } from './color-scheme.service';

const STORAGE_KEY = 'theme';

/** Simula a preferência do sistema; `change` dispara o evento da media query. */
function mockSystemScheme(initial: 'light' | 'dark') {
  const listeners: ((event: { matches: boolean }) => void)[] = [];
  const query = {
    matches: initial === 'dark',
    addEventListener: (_type: string, listener: (event: { matches: boolean }) => void) => listeners.push(listener),
  };
  vi.stubGlobal('matchMedia', () => query);
  return {
    change(scheme: 'light' | 'dark') {
      query.matches = scheme === 'dark';
      listeners.forEach(listener => listener({ matches: query.matches }));
    },
  };
}

function getColorSchemeMeta() {
  return document.querySelector<HTMLMetaElement>('meta[name="color-scheme"]')!;
}

describe('ColorScheme', () => {
  beforeEach(() => {
    localStorage.clear();
    document.head.innerHTML = `
      <meta name="color-scheme" content="light dark">
      <meta name="theme-color" content="#F7F5EB" media="(prefers-color-scheme: light)">
      <meta name="theme-color" content="#1e1e1e" media="(prefers-color-scheme: dark)">
    `;
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    TestBed.resetTestingModule();
  });

  it('segue o sistema quando não há escolha gravada', () => {
    mockSystemScheme('light');
    const colorScheme = TestBed.inject(ColorScheme);

    expect(colorScheme.scheme()).toBe('light');
    expect(getColorSchemeMeta().content).toBe('light dark');
  });

  it('acompanha a mudança do sistema sem escolha gravada', () => {
    const system = mockSystemScheme('light');
    const colorScheme = TestBed.inject(ColorScheme);

    system.change('dark');

    expect(colorScheme.scheme()).toBe('dark');
  });

  it('respeita a escolha gravada no formato do injectLocalStorage', () => {
    mockSystemScheme('dark');
    localStorage.setItem(STORAGE_KEY, JSON.stringify('light'));
    const colorScheme = TestBed.inject(ColorScheme);

    expect(colorScheme.scheme()).toBe('light');
    expect(getColorSchemeMeta().content).toBe('light');
  });

  it('ignora valor gravado inválido e segue o sistema', () => {
    mockSystemScheme('dark');
    localStorage.setItem(STORAGE_KEY, '{corrompido');
    const colorScheme = TestBed.inject(ColorScheme);

    expect(colorScheme.scheme()).toBe('dark');
  });

  it('grava a escolha quando ela diverge do sistema', () => {
    mockSystemScheme('light');
    const colorScheme = TestBed.inject(ColorScheme);

    colorScheme.toggle();

    expect(colorScheme.scheme()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify('dark'));
    expect(getColorSchemeMeta().content).toBe('dark');
  });

  it('apaga a escolha quando o destino coincide com o sistema', () => {
    mockSystemScheme('light');
    localStorage.setItem(STORAGE_KEY, JSON.stringify('dark'));
    const colorScheme = TestBed.inject(ColorScheme);

    colorScheme.toggle();

    expect(colorScheme.scheme()).toBe('light');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(getColorSchemeMeta().content).toBe('light dark');
  });

  it('mantém a escolha gravada quando o sistema passa a coincidir com ela', () => {
    const system = mockSystemScheme('light');
    localStorage.setItem(STORAGE_KEY, JSON.stringify('dark'));
    const colorScheme = TestBed.inject(ColorScheme);

    system.change('dark');
    system.change('light');

    expect(colorScheme.scheme()).toBe('dark');
    expect(localStorage.getItem(STORAGE_KEY)).toBe(JSON.stringify('dark'));
  });

  it('usa a cor da escolha em todas as metas theme-color', () => {
    mockSystemScheme('light');
    const colorScheme = TestBed.inject(ColorScheme);

    colorScheme.toggle();

    const colors = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')].map(
      meta => meta.content,
    );
    expect(colors).toEqual(['#1e1e1e', '#1e1e1e']);
  });

  it('sincroniza a escolha feita em outra aba', () => {
    mockSystemScheme('light');
    const colorScheme = TestBed.inject(ColorScheme);

    window.dispatchEvent(new StorageEvent('storage', { key: STORAGE_KEY, newValue: JSON.stringify('dark') }));

    expect(colorScheme.scheme()).toBe('dark');
    expect(getColorSchemeMeta().content).toBe('dark');
  });
});
