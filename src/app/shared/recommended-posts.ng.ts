import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matArrowLeft, matArrowRight } from '@ng-icons/material-icons/baseline';
import { FrontMatter } from '@utils/frontmatter.signal';

@Component({
  selector: 'recommended-posts',
  imports: [NgIcon],
  template: `
    <div class="recommended-posts">
      <h2>Próximos Artigos</h2>
      <div class="recommended-posts-list">
        @if (prevPost(); as prevPostItem) {
          <a [href]="makeHref(prevPostItem.slug)" class="prev-post">
            <ng-icon name="matArrowLeft" />
            <div>
              <h3>{{ prevPostItem.title }}</h3>
              <p>{{ prevPostItem.description }}</p>
            </div>
          </a>
        }
        @if (nextPost(); as nextPostItem) {
          <a [href]="makeHref(nextPostItem.slug)" class="next-post">
            <ng-icon name="matArrowRight" />
            <div>
              <h3>{{ nextPostItem.title }}</h3>
              <p>{{ nextPostItem.description }}</p>
            </div>
          </a>
        }
      </div>
    </div>
  `,
  styles: `
    :host {
      --recommended-icon-size: 3.75rem; /* 60px */
      display: block;
      /* Fica sempre abaixo do post: só renderiza perto da tela. A altura estimada evita pulos na rolagem. */
      content-visibility: auto;
      contain-intrinsic-size: auto none auto 12rem;
      /* Ocupa a largura toda: o conteúdo fica na coluna de 90% e o ícone usa a sobra dos lados. */
      margin-bottom: 30px;
      @media (width <= 48em) {
        /* 768px */
        --recommended-icon-size: 2.5rem;
      }
    }
    .recommended-posts {
      /* O reset.css deixa toda div em display: contents; a coluna precisa de caixa própria. */
      display: block;
      max-width: 75rem;
      /* Estreita além dos 90% quando a sobra lateral não comporta o ícone. */
      width: min(90%, 100% - 2 * var(--recommended-icon-size));
      margin-inline: auto;
    }
    h2 {
      margin: 0px auto 1rem auto;
      font-size: 1.7rem;
      font-family: var(--font-heading);
      color: var(--text-color);
      font-weight: var(--font-weight-regular);
      letter-spacing: 0.05rem;
      line-height: 1.4;
    }

    /* O ícone fica fora da coluna, na sobra lateral; o título e a descrição alinham com ela. */
    .recommended-posts-list .prev-post {
      margin-inline-start: calc(-1 * var(--recommended-icon-size));
    }
    .recommended-posts-list .next-post {
      margin-inline-end: calc(-1 * var(--recommended-icon-size));
    }

    .recommended-posts-list {
      display: grid;
      gap: 2rem;
      grid-template-columns: 1fr 1fr;
      grid-template-rows: 1fr;
      align-items: center;
      align-content: stretch;
      @media (width <= 48em) {
        /* 768px */
        grid-template-columns: 1fr;
        grid-template-rows: repeat(2, auto);
      }
      .prev-post {
        grid-column: 1;
        text-align: left;
        grid-template-areas: 'icon title';
        @media (width <= 48em) {
          /* 768px */
          grid-column: 1;
        }
      }
      .next-post {
        grid-column: 2;
        text-align: right;
        grid-template-columns: 1fr var(--recommended-icon-size);
        grid-template-areas: 'title icon';
        @media (width <= 48em) {
          /* 768px */
          grid-column: 1;
        }
      }

      a {
        display: grid;
        grid-template-columns: var(--recommended-icon-size) 1fr;
        grid-template-rows: auto;
        grid-template-areas: 'icon title';
        align-content: stretch;
        align-items: center;
        /* Sem recuo lateral: título e descrição alinham com a largura de 90%, como o h2. */
        padding-block: 10px;
        grid-gap: 0px;
        height: 100%;
        color: var(--text-color);
        border-radius: 0.5rem;
        ng-icon {
          --ng-icon__size: var(--recommended-icon-size);
          grid-area: icon;
          align-self: center;
          justify-self: center;
        }
        div {
          display: block;
          grid-area: title;
        }
        h3 {
          margin: 0.6rem 0;
          font-weight: var(--font-weight-regular);
          font-size: 1.2rem;
        }
        p {
          margin: 0;
          font-size: 0.9rem;
          color: var(--text-color-alt);
        }
        &:hover {
          color: var(--primary-color);
          h3,
          p {
            color: var(--primary-color);
          }
        }
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      matArrowLeft,
      matArrowRight,
    }),
  ],
})
export class RecommendedPosts {
  nextPost = input<FrontMatter | null>(null);
  prevPost = input<FrontMatter | null>(null);
  newPost = input<FrontMatter | null>(null);

  makeHref(slug: string): string {
    return `/blog/${slug}`;
  }
}
