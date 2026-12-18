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
          font-size: 1rem;
          font-weight: var(--font-weight-light);
          line-height: 1.7;
          letter-spacing: 0.05rem;
          word-break: break-word;
        }
        p {
          margin: 0 auto 0.4rem;
        }
        ul,
        ol {
          padding-left: 2.5rem;
          margin: 0 auto 1.6rem;
          table {
            margin: 1.6rem 0;
            width: calc(100% - 2.5rem);
          }
        }
        ul {
          list-style: disc;
        }
        ol {
          list-style: decimal;
        }
        li {
          padding: 0.625rem 0;
          & > ul {
            margin-bottom: 0;
          }
        }
        p,
        li {
          code {
            word-wrap: break-word;
          }
        }

        .table-wrapper {
          display: block;
          overflow-x: auto;
          max-inline-size: 100%;
          margin: 1.6rem auto;
          container-type: inline-size;

          table {
            inline-size: 100%;
            border-collapse: collapse;
            margin: 0;
          }
          caption {
            caption-side: bottom;
            padding-block-start: 0.5rem;
            color: var(--text-color-alt);
            font-size: 0.9rem;
            line-height: 1.4;
          }
          th,
          td {
            padding: 0.625rem;
            border: 1px solid var(--primary-color-alt);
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
                border: 1px solid var(--primary-color-alt);
                margin-block-end: 1rem;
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
          padding: 0 1.875rem;
          margin: 3.125rem auto;
        }
        hr {
          border: 1px solid var(--primary-color);
          margin: 3rem auto;
        }
        h1,
        h2,
        h3,
        h4,
        h5 {
          margin: 2rem auto 1rem;
          font-family: var(--font-heading);
          font-weight: var(--font-weight-regular);
          letter-spacing: 0.05rem;
          line-height: 1.4;
        }
        h1 {
          font-size: 2rem;
        }
        h2 {
          font-size: 1.7rem;
        }
        h3 {
          font-size: 1.3rem;
        }
        h4 {
          font-size: 1rem;
        }
        h5 {
          font-size: 0.8rem;
        }
        strong {
          font-weight: var(--font-weight-bold);
        }
        a {
          color: var(--primary-color);
          text-decoration: none;
          line-height: 1.4;
          svg {
            color: var(--primary-color);
          }
          &:hover {
            text-decoration: underline dashed var(--primary-color);
            text-decoration-thickness: 0.1rem;
            text-underline-offset: 0.2rem;
          }
        }
        :last-child {
          margin-bottom: 0;
        }
      }
      /* O Shiki gera as cores como variáveis (defaultColor: false); light-dark() escolhe a do esquema ativo. */
      .shiki,
      .shiki span {
        color: light-dark(var(--shiki-light), var(--shiki-dark));
      }
      .shiki,
      .shiki > code span {
        font-family: var(--font-code) !important;
        font-weight: var(--font-weight-regular) !important;
        line-height: 1.4 !important;
        text-decoration: none !important;
      }
      .shiki {
        background: var(--background-color);
        margin: 1rem auto;
        border: 1px solid var(--border-color);
        border-radius: 6px;
        code {
          display: block;
          padding: 1rem;
          overflow-x: auto;
        }
        .code-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          border-bottom: 1px solid var(--border-color);
          padding: 0.2rem 1rem;

          & .lang {
            font-size: 0.75rem;
            font-weight: var(--font-weight-regular);
            text-transform: lowercase;
            font-family: var(--font-body);
            letter-spacing: 0.05em;
            color: var(--text-color-alt) !important;
            user-select: none;
          }

          button.copy {
            --size-button: 26px;
            height: var(--size-button);
            width: var(--size-button);
            padding: 4px;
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
