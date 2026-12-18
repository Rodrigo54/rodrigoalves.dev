import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { CopyCode } from './copy-code.directive';

/** Mesmo formato que o transformer do Shiki gera: cabeçalho com botão e status antes do código. */
const BLOCK = `
  <pre class="shiki">
    <div class="code-header">
      <button class="copy" type="button"><svg></svg></button>
      <span class="visually-hidden" role="status"></span>
    </div>
    <code>  const answer = 42;\n</code>
  </pre>`;

@Component({
  imports: [CopyCode],
  template: `<article copyCode></article>`,
})
class Host {}

/** O HTML do markdown entra sem passar pelo sanitizador, como no analog-markdown. */
function renderBlock() {
  const fixture = TestBed.createComponent(Host);
  fixture.detectChanges();
  const element: HTMLElement = fixture.nativeElement;
  element.querySelector('article')!.innerHTML = BLOCK;
  return element;
}

describe('CopyCode', () => {
  const writeText = vi.fn<(text: string) => Promise<void>>();

  beforeEach(() => {
    vi.useFakeTimers();
    writeText.mockResolvedValue();
    vi.stubGlobal('navigator', { clipboard: { writeText } });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
    writeText.mockReset();
  });

  async function clickCopy() {
    const element = renderBlock();
    element.querySelector<HTMLElement>('button.copy svg')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    await vi.waitFor(() => expect(writeText).toHaveBeenCalled());
    return element;
  }

  it('copia o código do bloco sem os espaços das pontas', async () => {
    await clickCopy();
    expect(writeText).toHaveBeenCalledWith('const answer = 42;');
  });

  it('avisa o leitor de tela e mostra o estado copiado só por um tempo', async () => {
    const element = await clickCopy();
    const status = element.querySelector('[role="status"]')!;
    const button = element.querySelector('button.copy')!;
    await vi.waitFor(() => expect(status.textContent).toBe('Código copiado'));
    expect(button.classList).toContain('copied');

    vi.advanceTimersByTime(2000);
    expect(status.textContent).toBe('');
    expect(button.classList).not.toContain('copied');
  });

  it('ignora cliques fora do botão', () => {
    renderBlock()
      .querySelector('code')!
      .dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(writeText).not.toHaveBeenCalled();
  });
});
