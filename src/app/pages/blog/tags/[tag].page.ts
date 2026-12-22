import { ChangeDetectionStrategy, Component, computed, numberAttribute } from '@angular/core';
import { PostsList } from '@shared/posts-list.ng';
import { frontMatterSignal } from '@utils/frontmatter.signal';
import { resolvePageMeta } from '@utils/meta-tags.resolvers';
import { paginatePosts } from '@utils/paginate-posts';
import { paramSignal } from '@utils/param.signal';
import { queryParamSignal } from '@utils/query-param.signal';
import { formatTagName } from '@utils/tag-name';
import { environment } from '@env/env';

export const routeMeta = resolvePageMeta();

@Component({
  selector: 'blog-tag-page',
  template: `<posts-list [heading]="heading()" [postsPaginated]="postsPaginated()" />`,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [PostsList],
})
export default class BlogTagPage {
  currentPage = queryParamSignal({
    defaultValue: 1,
    queryParamKey: 'page',
    parse: numberAttribute,
  });
  tag = paramSignal({ defaultValue: '', paramKey: 'tag' });
  heading = computed(() => `Artigos sobre ${formatTagName(this.tag())}`);
  posts = frontMatterSignal('all');
  postsPaginated = computed(() =>
    paginatePosts({
      posts: this.posts().filter(post => post.tags.includes(this.tag())),
      currentPage: this.currentPage(),
      postsPerPage: environment.postsPerPage,
    }),
  );
}
