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
        <h1>{{ userInfo.name }}</h1>
        <h2>{{ userInfo.position }}</h2>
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
        gap: 1rem;
        color: var(--text-color);
        text-decoration: none;
        transition: color 0.5s;
        &:hover {
          color: var(--primary-color);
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
          gap: 0.2rem;
          h1 {
            font-family: var(--font-heading);
            font-size: 1.6rem;
            font-weight: var(--font-weight-regular);
          }
          h2 {
            font-family: var(--font-body);
            font-size: 1rem;
            font-weight: var(--font-weight-regular);
          }
        }
      }
      p {
        color: var(--text-color);
        margin: 1.6rem 0rem 2rem;
        font-family: var(--font-body);
        font-size: 1rem;
        text-wrap: balance;
        font-weight: var(--font-weight-light);
        line-height: 1.4;
      }
      @media (max-width: 1170px) {
        a {
          grid-template-columns: auto 1fr;
          grid-template-rows: 1fr;
          grid-template-areas: 'avatar user-info';
          gap: 0.6rem 1rem;
          --avatar-size: 2.6rem;
          .user-info {
            justify-content: center;
            align-items: flex-start;
            gap: 0.4rem;
            h1 {
              font-size: 1rem;
              margin-top: 0;
              text-align: left;
              height: 1rem;
            }
            h2 {
              font-size: 0.8rem;
              height: 0.8rem;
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
      @media (max-height: 700px) {
        a {
          grid-template-columns: auto 1fr;
          grid-template-rows: 1fr;
          grid-template-areas: 'avatar user-info';
          gap: 0.6rem 1rem;
          --avatar-size: 2.6rem;
          .user-info {
            justify-content: center;
            align-items: flex-start;
            gap: 0.4rem;
            h1 {
              font-size: 1rem;
              margin-top: 0;
              text-align: left;
              height: 1rem;
            }
            h2 {
              font-size: 0.8rem;
              height: 0.8rem;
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
