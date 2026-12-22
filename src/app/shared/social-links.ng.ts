import { booleanAttribute, Component, input, signal, ChangeDetectionStrategy } from '@angular/core';
import { SocialLinksList } from '@app/data/social-links';
import { NgIcon, provideIcons } from '@ng-icons/core';
import {
  faBrandDiscord,
  faBrandFacebook,
  faBrandGithub,
  faBrandInstagram,
  faBrandLinkedin,
  faBrandPaypal,
  faBrandSpotify,
  faBrandStackOverflow,
  faBrandSteam,
  faBrandTelegram,
  faBrandTwitch,
  faBrandTwitter,
  faBrandWhatsapp,
} from '@ng-icons/font-awesome/brands';
import { faEnvelope } from '@ng-icons/font-awesome/regular';
import { faSolidChessBoard } from '@ng-icons/font-awesome/solid';

@Component({
  selector: 'social-links',
  imports: [NgIcon],
  host: {
    '[class.show-all]': 'showAll()',
  },
  template: `
    @for (icon of socialLinksList(); track icon.url) {
      @if (!showAll() && icon.show) {
        <a [href]="icon.url" target="_blank" rel="noopener noreferrer">
          <ng-icon [name]="icon.icon" [size]="'36'" />
          <span class="visually-hidden">{{ icon.label }} (abre em nova aba)</span>
        </a>
      }
    }
    @if (showAll()) {
      <div class="social-links">
        <h2 class="section-title">Redes Sociais</h2>
        <ul>
          @for (icon of socialLinksList(); track icon.url) {
            <li>
              <a [href]="icon.url" target="_blank" rel="noopener noreferrer">
                <ng-icon [name]="icon.icon" [size]="'32'" />
                <div>
                  <h3>{{ icon.label }}</h3>
                  <span>{{ icon.value }}</span>
                </div>
                <span class="visually-hidden">(abre em nova aba)</span>
              </a>
            </li>
          }
        </ul>
      </div>
    }
  `,
  styles: [
    `
      :host {
        display: flex;
        justify-content: space-between;
        color: var(--text-color);
        width: 100%;
        a {
          display: flex;
          padding: var(--space-tight);
          border-radius: 6px;
          color: var(--text-color);
          transition:
            background-color 0.3s,
            color 0.3s;
          /* Na barra lateral, direto no degradê, o azul não tem contraste como cor do ícone: vira o fundo. */
          &:hover {
            background: var(--primary-color);
            color: var(--primary-color-contrast);
          }
        }
      }

      :host(.show-all) {
        container-type: inline-size;
        display: block;
        width: 100%;
        .social-links {
          display: contents;
          ul {
            list-style: none;
            display: grid;
            grid-template-columns: repeat(5, 1fr);
            grid-template-rows: repeat(3, 1fr);
            gap: var(--space-group);
            li {
              display: contents;
              a {
                padding: 0;
                flex-flow: row nowrap;
                align-items: center;
                gap: var(--space-item);
                &:hover {
                  background: none;
                  color: var(--primary-color);
                }
                ng-icon {
                  flex-shrink: 0;
                }
                div {
                  display: block;
                  overflow: hidden;
                  text-overflow: ellipsis;
                  line-height: var(--line-height-heading);
                  span {
                    font-size: var(--font-size-small);
                  }
                }
              }
            }
          }
          @container (width < 71.875em) {
            /* 1150px */
            ul {
              grid-template-columns: repeat(3, 1fr);
              grid-template-rows: repeat(4, 1fr);
            }
          }
          @container (width < 51.875em) {
            /* 830px */
            ul {
              grid-template-columns: repeat(2, 1fr);
              grid-template-rows: repeat(auto-fill, 1fr);
            }
          }
          @container (width < 30em) {
            /* 480px */
            ul {
              grid-template-columns: repeat(1, 1fr);
              grid-template-rows: repeat(auto-fill, 1fr);
            }
          }
        }
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      faBrandLinkedin,
      faBrandGithub,
      faBrandStackOverflow,
      faBrandWhatsapp,
      faBrandTwitter,
      faBrandSpotify,
      faBrandSteam,
      faBrandDiscord,
      faBrandTwitch,
      faBrandInstagram,
      faBrandFacebook,
      faBrandTelegram,
      faBrandPaypal,
      faEnvelope,
      faSolidChessBoard,
    }),
  ],
})
export default class SocialLinks {
  showAll = input(false, { transform: booleanAttribute });
  socialLinksList = signal(SocialLinksList);
}
