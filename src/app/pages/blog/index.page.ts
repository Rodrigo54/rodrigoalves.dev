import { ChangeDetectionStrategy, Component, computed, numberAttribute } from '@angular/core';
import { PostsList } from '@shared/posts-list.ng';
import { frontMatterSignal } from '@utils/frontmatter.signal';
import { resolvePageMeta } from '@utils/meta-tags.resolvers';
import { paginatePosts } from '@utils/paginate-posts';
import { queryParamSignal } from '@utils/query-param.signal';
import { environment } from '@env/env';

export const routeMeta = resolvePageMeta();

@Component({
  selector: 'blog-index-page',
  template: `<posts-list heading="Blog | Rodrigo Alves" [postsPaginated]="postsPaginated()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PostsList],
})
export default class BlogIndexPage {
  currentPage = queryParamSignal({
    defaultValue: 1,
    queryParamKey: 'page',
    parse: numberAttribute,
  });
  posts = frontMatterSignal('all');
  postsPaginated = computed(() =>
    paginatePosts({ posts: this.posts(), currentPage: this.currentPage(), postsPerPage: environment.postsPerPage }),
  );
}
