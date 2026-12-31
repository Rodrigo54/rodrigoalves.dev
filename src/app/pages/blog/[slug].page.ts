import { Component, ChangeDetectionStrategy } from '@angular/core';
import { Comments } from '@shared/comments.ng';
import PaperLayoutLoading from '@shared/paper-layout-loading.ng';
import PaperLayout from '@shared/paper-layout.ng';
import { PostContent } from '@shared/post-content.ng';
import PostInfo from '@shared/post-info.ng';
import { RecommendedPosts } from '@shared/recommended-posts.ng';
import { frontMatterSignal } from '@utils/frontmatter.signal';
import { resolvePageMeta } from '@utils/meta-tags.resolvers';

export const routeMeta = resolvePageMeta();

@Component({
  imports: [PaperLayout, PaperLayoutLoading, PostInfo, PostContent, RecommendedPosts, Comments],
  template: `
    @if (post(); as postItem) {
      <paper-layout [image]="postItem.featuredImage.raw" [alt]="postItem.title">
        <ng-container slot="header">
          <h1>{{ postItem.title }}</h1>
          <p>{{ postItem.description }}</p>
          <post-info [info]="postItem" />
        </ng-container>
        <post-content [content]="postItem.body" />
      </paper-layout>
      <recommended-posts [nextPost]="postItem.nextPost" [prevPost]="postItem.prevPost" />
      @if (postItem.comments) {
        <comments />
      }
    } @else {
      <paper-layout-loading />
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class BlogSlugPage {
  post = frontMatterSignal('slug');

  makeHref(slug: string): string {
    return `/blog/${slug}`;
  }
}
