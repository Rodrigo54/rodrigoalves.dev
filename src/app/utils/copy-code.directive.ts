import { Directive } from '@angular/core';

/** Tempo em que o botão mostra o ícone de "copiado" e o aviso fica no leitor de tela. */
const COPIED_FEEDBACK_MS = 2000;

/**
 * Botões "copiar" dos blocos de código do markdown (gerados no build pelo transformer do Shiki).
 * Um único listener no conteúdo atende todos os blocos; o aviso vai para o role="status" do bloco.
 */
@Directive({
  selector: '[copyCode]',
  host: { '(click)': 'copyCode($event)' },
})
export class CopyCode {
  async copyCode(event: MouseEvent) {
    const button = (event.target as Element).closest('button.copy');
    const block = button?.closest('pre');
    if (!button || !block) return;
    const code = block.querySelector('code')!;
    const status = block.querySelector('[role="status"]')!;
    await navigator.clipboard.writeText(code.textContent!.trim());
    button.classList.add('copied');
    status.textContent = 'Código copiado';
    setTimeout(() => {
      button.classList.remove('copied');
      status.textContent = '';
    }, COPIED_FEEDBACK_MS);
  }
}
