import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FeaturedImage } from '@shared/featured-image.ng';
import PostInfo from '@shared/post-info.ng';
import { FrontMatter } from '@utils/frontmatter.signal';

type Info = Pick<
  FrontMatter,
  'title' | 'slug' | 'description' | 'featuredImage' | 'createAt' | 'timeToRead' | 'music' | 'tags'
>;

@Component({
  selector: 'post-item',
  imports: [FeaturedImage, RouterLink, PostInfo],
  template: `
    <div class="post">
      <a class="image" [routerLink]="['/blog', info().slug]">
        <featured-image [image]="image()" [alt]="info().title" [priority]="priority()" />
      </a>
      <a class="title" [routerLink]="['/blog', info().slug]">
        <h2>{{ info().title }}</h2>
        <p>{{ description() }}</p>
      </a>
      <post-info [info]="info()" />
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      /* O card se adapta ao espaço que recebe (linha da lista ou célula da grade), não à tela. */
      :host {
        display: block;
        container-type: inline-size;
        height: 100%;
      }
      .post {
        width: 100%;
        height: 100%;
        display: grid;
        grid-template-columns: 320px 1fr;
        grid-template-rows: auto 1fr;
        grid-template-areas:
          'image title'
          'image info';
        gap: 22px;
        @container (width < 40rem) {
          grid-template-columns: 1fr;
          grid-template-rows: 120px auto 1fr;
          grid-template-areas:
            'image'
            'title'
            'info';
        }
      }
      .title {
        grid-area: title;
        width: 100%;
        height: 100%;
        text-decoration: none;
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .image {
        grid-area: image;
        overflow: hidden;
      }
      h2 {
        color: var(--text-color);
        font-family: var(--font-heading);
        font-size: 1.4rem;
        font-weight: var(--font-weight-regular);
        line-height: 1.2;
        margin: 0px;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      p {
        color: var(--text-color-soft);
        font-size: 1.2rem;
        line-height: 1.3;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
        overflow: hidden;
        text-overflow: ellipsis;
      }
      post-info {
        grid-area: info;
        --post-info__font-size: 1rem;
      }
      :host:has(a:hover) {
        /* O featured-image só aplica o zoom para quem não pediu movimento reduzido. */
        featured-image {
          --featured-image-filter: brightness(0.8);
          --featured-image-scale: 1.1;
        }
        h2,
        p {
          color: var(--primary-color);
        }
      }
    `,
  ],
})
export default class PostItem {
  info = input.required<Info>();
  priority = input(false, { transform: booleanAttribute });

  image = computed(() => this.info().featuredImage.raw);
  description = computed(() => this.info().description);
}
