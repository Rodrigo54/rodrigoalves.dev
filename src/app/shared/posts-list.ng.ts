import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { Pagination } from '@shared/pagination.ng';
import PostItem from '@shared/post-item.ng';
import { PostsPage } from '@utils/paginate-posts';
import { injectLocalStorage } from 'ngxtension/inject-local-storage';

@Component({
  selector: 'posts-list',
  imports: [PostItem, Pagination],
  host: {
    '[class]': 'gridType()',
  },
  template: `
    <h1>
      {{ heading() }}
      @if (postsPaginated().totalPages > 1) {
      <span class="page-number">Página {{ postsPaginated().currentPage }}</span>
      }
    </h1>
    <div class="posts">
      @for (post of postsPaginated().postsPaginated; track post.createAt) {
      <post-item [info]="post" />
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
    }
    h1 {
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 0 0.8rem;
      padding: 20px 20px 0;
      color: var(--text-color);
      font-family: var(--font-heading);
      font-size: 1.6rem;
      font-weight: var(--font-weight-regular);
    }
    .page-number {
      font-family: var(--font-body);
      font-size: 1rem;
      font-weight: var(--font-weight-light);
    }
    /* Na grade o número de colunas segue a largura da lista; cada card se ajusta à própria coluna. */
    :host(.cell) .posts {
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
      grid-template-columns: 1fr;
      grid-auto-rows: minmax(15.625rem, auto);
      gap: 20px;
      padding: 20px;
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
