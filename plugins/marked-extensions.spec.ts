import { Marked } from 'marked';
import { describe, expect, it } from 'vitest';

import { anchorLinkExtension, tableExtension } from './marked-extensions.ts';

const render = (markdown: string) => new Marked(tableExtension).parse(markdown, { async: false });

const TABLE = `| Versão "v" | **Link** |
| :----- | -------- |
| v1 "a" | [Ver](https://exemplo.dev) |`;

describe('tableExtension', () => {
  it('usa o parágrafo "Tabela: …" seguinte como legenda e nome da região', () => {
    const html = render(`${TABLE}\n\nTabela: Versões do *blog*\n\nDepois.`);
    expect(html).toContain('<div class="table-wrapper" tabindex="0" role="region" aria-labelledby="tabela-1">');
    expect(html).toContain('<caption id="tabela-1">Versões do <em>blog</em></caption>');
    expect(html).not.toContain('Tabela:');
    expect(html).toContain('<p>Depois.</p>');
  });

  it('numera as legendas de cada tabela do documento', () => {
    const html = render(`${TABLE}\n\nTabela: Primeira\n\n${TABLE}\n\nTabela: Segunda`);
    expect(html).toContain('<caption id="tabela-1">Primeira</caption>');
    expect(html).toContain('<caption id="tabela-2">Segunda</caption>');
  });

  it('encontra a legenda de tabela dentro de item de lista', () => {
    const nested = TABLE.replaceAll('\n', '\n   ');
    const html = render(`1. Passo\n\n   ${nested}\n\n   Tabela: Dentro da lista`);
    expect(html).toContain('<caption id="tabela-1">Dentro da lista</caption>');
    expect(html).not.toContain('Tabela:');
  });

  it('põe o rótulo da coluna, em texto puro, em data-label de cada célula', () => {
    const html = render(`${TABLE}\n\nTabela: Versões`);
    expect(html).toContain('<td data-label="Versão &quot;v&quot;" style="text-align: left">v1 &quot;a&quot;</td>');
    expect(html).toContain('<td data-label="Link"><a href="https://exemplo.dev">Ver</a></td>');
    expect(html).toContain('<th scope="col"><strong>Link</strong></th>');
  });

  it('rejeita tabela sem legenda', () => {
    expect(() => render(`${TABLE}\n\nOutro parágrafo.`)).toThrow('Tabela sem legenda');
  });
});

describe('anchorLinkExtension', () => {
  const renderLink = (markdown: string) => new Marked(anchorLinkExtension).parse(markdown, { async: false });

  it('abre link externo em nova aba e avisa o leitor de tela', () => {
    expect(renderLink('[Site](https://exemplo.dev)')).toContain(
      '<a href="https://exemplo.dev" target="_blank" rel="noopener noreferrer">Site<span class="visually-hidden"> (abre em nova aba)</span></a>',
    );
  });

  it('mantém link interno na mesma aba', () => {
    expect(renderLink('[Sobre](/about)')).toContain('<a href="/about">Sobre</a>');
  });
});
