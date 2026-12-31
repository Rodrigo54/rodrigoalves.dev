import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterLink } from '@angular/router';
import Avatar from '@shared/avatar.ng';

@Component({
  selector: 'profile',
  imports: [RouterLink, Avatar],
  template: `
    <a [routerLink]="['/blog']">
      <avatar />
      <div class="user-info">
        <span class="name">{{ userInfo.name }}</span>
        <span class="position">{{ userInfo.position }}</span>
      </div>
    </a>
    <p>{{ userInfo.description }}</p>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: block;
        text-align: center;
      }
      a {
        display: grid;
        grid-template-columns: 1fr;
        grid-template-rows: 1fr auto auto;
        grid-template-areas: 'avatar' 'user-info';
        gap: var(--space-group);
        color: var(--text-color);
        text-decoration: none;
        &:hover .name {
          text-decoration: underline;
          text-underline-offset: 0.2rem;
        }
        avatar {
          grid-area: avatar;
        }
        .user-info {
          grid-area: user-info;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--space-tight);
          /* Mesma métrica do reset de títulos: nome e cargo eram h1/h2 e não são mais títulos da página. */
          .name,
          .position {
            text-wrap: balance;
            line-height: var(--line-height-heading);
          }
          .name {
            font-family: var(--font-heading);
            font-size: var(--font-size-large);
            font-weight: var(--font-weight-regular);
          }
          .position {
            font-family: var(--font-body);
            font-size: var(--font-size-ui);
            font-weight: var(--font-weight-regular);
          }
        }
      }
      p {
        color: var(--text-color);
        margin: var(--space-section) 0 var(--space-block);
        font-family: var(--font-body);
        font-size: var(--font-size-ui);
        text-wrap: balance;
        font-weight: var(--font-weight-regular);
      }
      @media (width <= 73.125em) {
        /* 1170px */
        a {
          grid-template-columns: auto 1fr;
          grid-template-rows: 1fr;
          grid-template-areas: 'avatar user-info';
          gap: var(--space-stack) var(--space-group);
          --avatar-size: 2.6rem;
          .user-info {
            justify-content: center;
            align-items: flex-start;
            gap: 0;
            .name {
              font-size: var(--font-size-ui);
              margin-top: 0;
              text-align: left;
            }
            .position {
              font-size: var(--font-size-small);
              margin-top: 0;
              text-align: left;
            }
          }
        }
        p {
          display: none;
          visibility: hidden;
        }
      }
      @media (height <= 43.75em) {
        /* 700px */
        a {
          grid-template-columns: auto 1fr;
          grid-template-rows: 1fr;
          grid-template-areas: 'avatar user-info';
          gap: var(--space-stack) var(--space-group);
          --avatar-size: 2.6rem;
          .user-info {
            justify-content: center;
            align-items: flex-start;
            gap: 0;
            .name {
              font-size: var(--font-size-ui);
              margin-top: 0;
              text-align: left;
            }
            .position {
              font-size: var(--font-size-small);
              margin-top: 0;
              text-align: left;
            }
          }
        }
      }
    `,
  ],
})
export default class Profile {
  userInfo = {
    name: `Rodrigo Alves`,
    position: `Desenvolvedor Web Full Stack`,
    description: `Sou um Full Stack Web Developer que gosta de aprender novas formas de programar. Tento me esforçar para ser um bom artista na web.`,
  };
}
