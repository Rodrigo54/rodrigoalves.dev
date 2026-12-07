import { Lexer, Parser, type MarkedExtension, type Token, type Tokens } from 'marked';
import { resetHeadings } from 'marked-gfm-heading-id';

export const anchorLinkExtension = {
  renderer: {
    link: (token: { href: string; text: string }) => {
      // Link externo abre em nova aba, e o leitor de tela é avisado disso
      if (token.href.startsWith('http://') || token.href.startsWith('https://')) {
        return `<a href="${token.href}" target="_blank" rel="noopener noreferrer">${token.text}<span class="visually-hidden"> (abre em nova aba)</span></a>`;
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

/** Legenda da tabela: um parágrafo logo após ela começando com este prefixo. */
const TABLE_CAPTION_PREFIX = 'Tabela: ';

interface CaptionedTable extends Tokens.Table {
  caption: Token[];
  captionId: string;
}

const escapeAttribute = (value: string) => value.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;');

/** Move o parágrafo `Tabela: …` que segue cada tabela (também dentro de listas e citações) para dentro dela, como legenda. */
function attachTableCaptions(tokens: Token[]) {
  let tableCount = 0;
  const visit = (blockTokens: Token[]) => {
    for (const [index, token] of blockTokens.entries()) {
      if (token.type === 'list') (token as Tokens.List).items.forEach((item) => visit(item.tokens));
      else if ('tokens' in token && token.tokens) visit(token.tokens);
      if (token.type !== 'table') continue;
      const captionIndex = blockTokens.findIndex((next, nextIndex) => nextIndex > index && next.type !== 'space');
      const caption = blockTokens[captionIndex];
      if (caption?.type !== 'paragraph' || !caption.text.startsWith(TABLE_CAPTION_PREFIX)) continue;
      blockTokens.splice(captionIndex, 1);
      Object.assign(token, {
        caption: Lexer.lexInline(caption.text.slice(TABLE_CAPTION_PREFIX.length)),
        captionId: `tabela-${++tableCount}`,
      });
    }
  };
  visit(tokens);
  return tokens;
}

const alignStyle = (align: Tokens.TableCell['align']) => (align ? ` style="text-align: ${align}"` : '');

// Tabela acessível: região rolável com foco e nome (a legenda), e cada célula leva o rótulo da coluna
// em data-label, que o CSS mostra quando a tabela empilha em telas estreitas.
export const tableExtension: MarkedExtension = {
  hooks: {
    processAllTokens: attachTableCaptions,
  },
  renderer: {
    table(token) {
      const { caption, captionId } = token as Partial<CaptionedTable>;
      if (!caption) {
        throw new Error(`Tabela sem legenda: escreva "${TABLE_CAPTION_PREFIX}…" no parágrafo logo após ela`);
      }
      const labels = token.header.map((cell) => this.parser.parseInline(cell.tokens, this.parser.textRenderer));
      const header = token.header
        .map((cell) => `<th scope="col"${alignStyle(cell.align)}>${this.parser.parseInline(cell.tokens)}</th>`)
        .join('');
      const body = token.rows
        .map((row) => {
          const cells = row
            .map(
              (cell, column) =>
                `<td data-label="${escapeAttribute(labels[column])}"${alignStyle(cell.align)}>${this.parser.parseInline(cell.tokens)}</td>`,
            )
            .join('');
          return `<tr>${cells}</tr>`;
        })
        .join('');

      return `
        <div class="table-wrapper" tabindex="0" role="region" aria-labelledby="${captionId}">
          <table>
            <caption id="${captionId}">${this.parser.parseInline(caption)}</caption>
            <thead><tr>${header}</tr></thead>
            <tbody>${body}</tbody>
          </table>
        </div>
      `;
    },
  },
};
