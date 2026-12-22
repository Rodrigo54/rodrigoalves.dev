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
      /* Ocupa a largura toda: o conteúdo alinha com o papel e o ícone usa a sobra dos lados. */
      margin-bottom: var(--space-chapter);
      @media (width <= 48em) {
        /* 768px */
        --recommended-icon-size: 2.5rem;
      }
    }
    .recommended-posts {
      /* O reset.css deixa toda div em display: contents; a coluna precisa de caixa própria. */
      display: block;
      max-width: 56.25rem;
      /* A mesma largura do papel, menor quando a sobra lateral não comporta o ícone. */
      width: calc(100% - 2 * var(--recommended-icon-size));
      margin-inline: auto;
    }
    h2 {
      margin: 0 0 var(--space-group);
      font-size: var(--font-size-x-large);
      font-family: var(--font-heading);
      color: var(--text-color);
      font-weight: var(--font-weight-regular);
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
      gap: var(--space-block);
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
        /* Sem recuo lateral: título e descrição alinham com o papel, como o h2. */
        padding-block: var(--space-item);
        gap: 0;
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
          margin: 0 0 var(--space-item);
          font-weight: var(--font-weight-regular);
          font-size: var(--font-size-large);
        }
        p {
          margin: 0;
          font-size: var(--font-size-ui);
          color: var(--text-color);
        }
        /* Direto no degradê o azul não tem contraste como texto: o hover sublinha. */
        &:hover h3 {
          text-decoration: underline;
          text-underline-offset: 0.2rem;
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
