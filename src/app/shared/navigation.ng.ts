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
        padding: var(--space-section) 0;
        width: 100%;
      }
      ul {
        width: 100%;
        font-weight: var(--font-weight-regular);
      }
      li {
        list-style: none;
        padding: var(--space-tight) 0;
        text-align: center;
      }
      a {
        display: inline-block;
        padding: var(--space-tight) var(--space-group);
        border-radius: 6px;
        color: var(--text-color);
        font-family: var(--font-body);
        font-size: var(--font-size-body);
        text-decoration: none;
        transition:
          background-color 0.3s,
          color 0.3s;
      }
      /* Direto no degradê o azul não tem contraste como texto: aqui ele é o fundo. */
      a:hover,
      a.active {
        background: var(--primary-color);
        color: var(--primary-color-contrast);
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
