import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ListBar } from '@shared/list-bar.ng';
import { Pagination } from '@shared/pagination.ng';
import PostItem from '@shared/post-item.ng';
import { PostsPage } from '@utils/paginate-posts';
import { injectLocalStorage } from 'ngxtension/inject-local-storage';

@Component({
  selector: 'posts-list',
  imports: [ListBar, PostItem, Pagination],
  host: {
    '[class]': 'gridType()',
  },
  template: `
    <list-bar>
      <h1>{{ heading() }}</h1>
    </list-bar>
    <div class="posts">
      @for (post of postsPaginated().postsPaginated; track post.createAt) {
        <!-- A miniatura do primeiro card é o LCP da lista. -->
        <post-item [info]="post" [priority]="$first" />
      }
    </div>
    <pagination [total]="postsPaginated().totalPages" [page]="postsPaginated().currentPage" />
  `,
  styles: `
    :host {
      display: flex;
      flex-direction: column;
      width: 100%;
      min-height: 100%;
      container-type: inline-size;
      --list-inset: var(--space-block);
      @media (width <= 48em) {
        /* 768px */
        --list-inset: var(--space-group);
      }
    }
    /* Uma linha só: a altura da faixa é fixa (list-bar). */
    h1 {
      min-inline-size: 0;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
      color: var(--text-color);
      font-family: var(--font-heading);
      font-size: var(--font-size-large);
      font-weight: var(--font-weight-regular);
    }
    /* Na grade o número de colunas segue a largura da lista; cada card se ajusta à própria coluna. */
    :host(.cell) .posts {
      /* Altura indefinida: o 1fr iguala as linhas à mais alta em vez de repartir a sobra da tela.
         A paginação continua no rodapé pelo margin-top: auto dela. */
      flex: none;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      grid-auto-rows: 1fr;
      @container (width < 73.125rem) {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        grid-auto-rows: auto;
      }
      @container (width < 48rem) {
        grid-template-columns: 1fr;
      }
    }
    .posts {
      flex: 1;
      display: grid;
      /* Sem isto, a sobra de altura de uma lista curta estica as linhas auto (e a imagem junto). */
      align-content: start;
      grid-template-columns: 1fr;
      grid-auto-rows: minmax(15.625rem, auto);
      gap: var(--space-block);
      padding: 0 var(--list-inset);
      @container (width < 48rem) {
        grid-auto-rows: auto;
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PostsList {
  heading = input.required<string>();
  postsPaginated = input.required<PostsPage>();

  gridType = injectLocalStorage<'cell' | 'row'>('grid', { defaultValue: 'row' });
}
