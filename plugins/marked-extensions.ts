import { Parser, type MarkedExtension, type Tokens } from 'marked';
import { resetHeadings } from 'marked-gfm-heading-id';

export const anchorLinkExtension = {
  renderer: {
    link: (token: { href: string; text: string }) => {
      // Check if the link is external
      if (token.href.startsWith('http://') || token.href.startsWith('https://')) {
        return `<a href="${token.href}" target="_blank" rel="noopener noreferrer">${token.text}</a>`;
      }
      return `<a href="${token.href}">${token.text}</a>`;
    },
  },
};

// O gfmHeadingId guarda o contador de slugs em estado de módulo e só o zera no preprocess.
// O plugin de conteúdo do Analog transforma os posts em paralelo, e o parse assíncrono
// (await do highlight no walkTokens) intercala os documentos: todos zeram o contador antes
// de qualquer um renderizar, e headings iguais de posts diferentes ganham sufixo -1, -2...
// A renderização é síncrona, então zerar logo antes dela isola cada documento.
export const headingIdIsolationExtension: MarkedExtension = {
  hooks: {
    provideParser() {
      if (!this.block) return Parser.parseInline;
      return (tokens, options) => {
        resetHeadings();
        return Parser.parse(tokens, options);
      };
    },
  },
};

export const tableWrapperExtension = {
  renderer: {
    table(this: { parser: { parseInline: (tokens: Tokens.Generic[]) => string } }, token: Tokens.Table) {
      const header = token.header
        .map(cell => `<th align="${cell.align || 'left'}">${this.parser.parseInline(cell.tokens)}</th>`)
        .join('');

      const body = token.rows
        .map(row => {
          const cells = row
            .map(cell => `<td align="${cell.align || 'left'}">${this.parser.parseInline(cell.tokens)}</td>`)
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');

      return `
        <div class="table-wrapper">
          <table>
            <thead><tr>${header}</tr></thead>
            <tbody>${body}</tbody>
          </table>
        </div>
      `;
    },
  },
};
