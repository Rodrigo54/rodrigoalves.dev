import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  selector: 'navigation',
  imports: [RouterLink, RouterLinkActive],
  template: `
    <nav>
      <ul>
        @for (link of links; track link.url) {
          <li>
            @if (link.external) {
              <a [href]="link.url" target="_blank" rel="noopener noreferrer">
                {{ link.label }} <span class="visually-hidden">(abre em nova aba)</span>
              </a>
            } @else {
              <a
                [routerLink]="[link.url]"
                routerLinkActive="active"
                ariaCurrentWhenActive="page"
                [routerLinkActiveOptions]="{ exact: true }">
                {{ link.label }}
              </a>
            }
          </li>
        }
      </ul>
    </nav>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: block;
        padding: 1.3rem 0rem;
        width: 100%;
      }
      ul {
        width: 100%;
        font-weight: var(--font-weight-regular);
      }
      li {
        list-style: none;
        padding: 0.5rem 0;
        text-align: center;
      }
      a {
        color: var(--text-color);
        font-family: var(--font-body);
        font-size: var(--font-size-body);
        text-decoration: none;
        transition: color 0.3s;
      }
      a:hover,
      a.active {
        color: var(--primary-color);
      }
      a.active {
        font-weight: var(--font-weight-bold);
      }
    `,
  ],
})
export default class Navigation {
  links = [
    {
      label: 'Home',
      url: '/blog',
      external: false,
    },
    {
      label: 'Sobre Mim',
      url: '/about',
      external: false,
    },
    {
      label: 'Resume',
      url: 'https://resume.rodrigoalves.dev/',
      external: true,
    },
  ];
}
