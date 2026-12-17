import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { faClock } from '@ng-icons/font-awesome/regular';
import { faSolidMusic, faSolidTags } from '@ng-icons/font-awesome/solid';
import { matCalendarMonth } from '@ng-icons/material-icons/baseline';
import TagComponent from '@shared/tag.ng';
import { FrontMatter } from '@utils/frontmatter.signal';
import { formatPostDate, formatPostedOn } from '@utils/date-format';

type Info = Pick<FrontMatter, 'createAt' | 'timeToRead' | 'music' | 'tags'>;

@Component({
  selector: 'post-info',
  standalone: true,
  imports: [NgIcon, TagComponent],
  providers: [
    provideIcons({
      matCalendarMonth,
      faClock,
      faSolidMusic,
      faSolidTags,
    }),
  ],
  template: `
    <div class="post-date">
      <ng-icon name="matCalendarMonth" />
      <time [attr.datetime]="info().createAt" class="post-date-long">{{ formattedDateLong() }}</time>
      <time [attr.datetime]="info().createAt" class="post-date-short">{{ formattedDateShort() }}</time>
    </div>
    <div class="post-read-time">
      <ng-icon name="faClock" />
      <span>{{ formattedReadTime() }}</span>
    </div>
    <div class="post-music">
      <ng-icon name="faSolidMusic" />
      <span>Ouvindo </span>
      <a [href]="music().url" rel="noopener noreferrer" target="_blank">
        <span>{{ music().title }}</span>
        <span class="visually-hidden">(abre em nova aba)</span>
      </a>
    </div>
    <div class="post-tags">
      <ng-icon name="faSolidTags" />
      @for (tag of tags(); track tag) {
      <tag [tag]="tag" />
      }
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: flex;
        flex-direction: column;
        width: 100%;
        gap: 9px;
        --ng-icon__size: calc(var(--post-info__font-size, 1rem) + 0.1rem);
        color: var(--text-color);
        div {
          display: flex;
          flex-direction: row;
          align-items: center;
          justify-content: flex-start;
          gap: 12px;
          ng-icon {
            flex: 0 0 var(--ng-icon__size);
            vertical-align: text-top;
          }
          * {
            font-size: var(--post-info__font-size, 1rem);
            font-family: var(--font-heading);
          }
        }
      }
      .post-date {
        container-type: inline-size;
        .post-date-short {
          display: none;
        }
        .post-date-long {
          display: block;
        }
        @container (width < 26.5625em) {
          /* 425px */
          .post-date-long {
            display: none;
          }
          .post-date-short {
            display: block;
          }
        }
      }
      .post-music {
        container-type: inline-size;
        a {
          color: var(--primary-color);
          transition: color 0.5s;
          line-height: 1.2;
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
          text-overflow: ellipsis;
          &:hover {
            text-decoration: underline dashed;
            text-decoration-thickness: 0.1rem;
            text-underline-offset: 0.2rem;
          }
        }
        @container (width < 26.5625em) {
          /* 425px */
          & > span {
            display: none;
          }
        }
      }
      .post-tags {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        line-height: 1.7rem;
      }
    `,
  ],
})
export default class PostInfo {
  info = input.required<Info>();
  createdAt = computed(() => new Date(this.info().createAt));
  formattedDateShort = computed(() => formatPostDate(this.createdAt()));
  formattedDateLong = computed(() => formatPostedOn(this.createdAt()));
  formattedReadTime = computed(() => {
    const { minutes } = this.info().timeToRead;
    return `Leia em ${minutes} minuto${minutes > 1 ? 's' : ''}`;
  });
  formattedTags = computed(() => this.info().tags?.join(', '));
  music = computed(() => this.info().music ?? { title: '', url: '' });
  tags = computed(() => this.info().tags ?? []);
}
