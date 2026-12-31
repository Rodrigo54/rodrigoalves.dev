import { MarkdownComponent } from '@analogjs/content';
import { ChangeDetectionStrategy, Component, input, ViewEncapsulation } from '@angular/core';
import { CopyCode } from '@utils/copy-code.directive';

@Component({
  selector: 'post-content',
  imports: [MarkdownComponent, CopyCode],
  template: `
    <article copyCode>
      <analog-markdown [content]="content()" />
    </article>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // O HTML do post entra pelo analog-markdown (innerHTML) e o dos blocos de código vem do shiki: o encapsulamento
  // emulado não alcança nenhum dos dois. O @scope nativo limita as regras a este componente, e assim o estilo de
  // conteúdo só vai para as páginas de post, não para o CSS global de todas.
  encapsulation: ViewEncapsulation.None,
  styles: `
    @scope (post-content) {
      .analog-markdown {
        font-family: var(--font-body);
        overflow-x: auto;
        max-width: 100%;
        display: block;
        p,
        h1,
        h2,
        h3,
        h4,
        ul,
        ol {
          color: var(--text-color);
          font-size: var(--font-size-body);
          font-weight: var(--font-weight-regular);
          line-height: var(--line-height-body);
          word-break: break-word;
        }
        p {
          margin: 0 0 var(--space-paragraph);
        }
        ul,
        ol {
          padding-left: var(--space-block);
          margin: 0 0 var(--space-paragraph);
        }
        ul {
          list-style: disc;
        }
        ol {
          list-style: decimal;
        }
        li {
          padding: var(--space-tight) 0;
          & > ul {
            margin-bottom: 0;
          }
        }
        p,
        li {
          code {
            overflow-wrap: break-word;
            font-family: var(--font-code);
            font-size: var(--font-size-ui);
          }
        }

        .table-wrapper {
          display: block;
          overflow-x: auto;
          max-inline-size: 100%;
          margin: var(--space-section) 0;
          container-type: inline-size;

          table {
            inline-size: 100%;
            border-collapse: collapse;
            margin: 0;
          }
          caption {
            caption-side: bottom;
            padding-block-start: var(--space-item);
            color: var(--text-color-soft);
            font-size: var(--font-size-small);
          }
          th,
          td {
            padding: var(--space-item);
            border: 1px solid var(--primary-line-color);
            text-align: left;
            overflow-wrap: break-word;
          }
          th {
            color: var(--primary-color);
            font-weight: var(--font-weight-bold);
          }
          td {
            color: var(--text-color);
          }

          /* Com 3 colunas ou mais, a tabela estreita vira uma lista de blocos, um por linha, e cada
               célula mostra o rótulo da coluna (data-label). Duas colunas cabem até em 320px. */
          @container (width < 37.5rem) {
            table:has(th:nth-child(3)) {
              display: flex;
              flex-direction: column;
              tbody,
              tr,
              td {
                display: block;
              }
              thead {
                display: none;
              }
              caption {
                order: 1;
              }
              tr {
                border: 1px solid var(--primary-line-color);
                margin-block-end: var(--space-group);
              }
              td {
                border: none;
                &::before {
                  content: attr(data-label) ': ';
                  color: var(--primary-color);
                  font-weight: var(--font-weight-bold);
                }
              }
            }
          }
        }
        img {
          display: block;
          max-width: 100%;
        }
        blockquote {
          color: var(--text-color);
          border-left: 0.3rem solid var(--primary-color);
          padding: 0 var(--space-section);
          margin: var(--space-block) 0;
        }
        hr {
          border: 1px solid var(--primary-line-color);
          margin: var(--space-chapter) 0;
        }
        h1,
        h2,
        h3,
        h4,
        h5 {
          margin: var(--space-block) 0 var(--space-stack);
          color: var(--primary-color);
          font-family: var(--font-heading);
          font-weight: var(--font-weight-regular);
          line-height: var(--line-height-heading);
        }
        h1 {
          font-size: var(--font-size-xx-large);
        }
        h2 {
          font-size: var(--font-size-x-large);
          margin: var(--space-chapter) 0 var(--space-group);
        }
        h3 {
          font-size: var(--font-size-large);
        }
        h4,
        h5 {
          font-weight: var(--font-weight-bold);
        }
        h5 {
          font-size: var(--font-size-ui);
        }
        strong {
          font-weight: var(--font-weight-bold);
        }
        a {
          color: var(--primary-color);
          /* Link interno: negrito como pista além da cor. O externo é tracejado (global.css). */
          &:not([target]) {
            font-weight: var(--font-weight-bold);
            &:hover {
              text-decoration: underline;
              text-underline-offset: 0.2rem;
            }
          }
        }
        :last-child {
          margin-bottom: 0;
        }
        & > :first-child {
          margin-top: 0;
        }
      }
      /* O Shiki gera as cores como variáveis (defaultColor: false); light-dark() escolhe a do esquema ativo. */
      .shiki,
      .shiki span {
        color: light-dark(var(--shiki-light), var(--shiki-dark));
      }
      .shiki,
      .shiki > code,
      .shiki > code span {
        font-family: var(--font-code) !important;
        font-weight: var(--font-weight-regular) !important;
        font-size: var(--font-size-ui);
        line-height: var(--line-height-body) !important;
        text-decoration: none !important;
      }
      .shiki {
        background: var(--code-background-color);
        margin: var(--space-section) 0;
        border: 1px solid var(--paper-edge-color);
        border-radius: 6px;
        code {
          display: block;
          padding: var(--space-group);
          overflow-x: auto;
        }
        .code-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--paper-edge-color);
          padding: var(--space-tight) var(--space-group);

          & .lang {
            font-size: var(--font-size-small);
            font-weight: var(--font-weight-regular);
            text-transform: lowercase;
            font-family: var(--font-body);
            color: var(--text-color-soft) !important;
            user-select: none;
          }

          button.copy {
            --size-button: 26px;
            height: var(--size-button);
            width: var(--size-button);
            padding: var(--space-tight);
            border-radius: 6px;
            background-color: var(--paper-color);
            cursor: pointer;
            color: var(--text-color);
            transition:
              background-color 0.3s,
              border-color 0.3s,
              color 0.3s;
            & svg {
              width: 100%;
              height: 100%;
              display: block;
            }

            & .success {
              color: currentColor !important;
              display: none;
            }

            & .ready {
              color: currentColor !important;
              display: block;
            }

            &.copied .ready {
              display: none;
            }

            &.copied .success {
              display: block;
            }

            &:hover,
            &.copied {
              background-color: color-mix(in srgb, var(--primary-color), var(--paper-color) 95%);
              border-color: var(--primary-color);
              color: var(--primary-color) !important;
            }
          }
        }
      }
    }
  `,
})
export class PostContent {
  content = input.required<string>();
}
