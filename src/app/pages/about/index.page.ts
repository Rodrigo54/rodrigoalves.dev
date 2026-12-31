import { Component, ChangeDetectionStrategy } from '@angular/core';
import FormationComponent from '@shared/formation.ng';
import PaperLayout from '@shared/paper-layout.ng';
import SocialLinks from '@shared/social-links.ng';
import WorkExperience from '@shared/work-experience.ng';
import { resolvePageMeta } from '@utils/meta-tags.resolvers';

export const routeMeta = resolvePageMeta({
  title: 'Sobre Mim',
  featuredImage: '/img/about-bg.webp',
  description: 'Basta querer mudar o mundo através da web.',
});

@Component({
  selector: 'about-index-page',
  imports: [PaperLayout, SocialLinks, WorkExperience, FormationComponent],
  template: `
    <paper-layout [image]="featuredImage" [alt]="title">
      <ng-container slot="header">
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>
      </ng-container>
      <article>
        <p class="section-text">Meu nome é Rodrigo Alves Mesquita, nasci em São Luis - MA.</p>
        <p class="section-text">
          Sou um desenvolvedor web apaixonado por criar experiências digitais que impactam positivamente a vida das
          pessoas. Eterno aluno de Typescript e Javascript, tento me esforçar para ser um bom artista da web. Meu
          objetivo é me tornar um profissional capaz de criar soluções eficazes e inovadoras para os problemas de hoje.
          Gosto de trabalhar em equipe e compartilhar minhas ideias com outras pessoas. Estou sempre aberto a novas
          tecnologias e tendências. No meu tempo livre, gosto de jogar video game, ler livros, assistir filmes e series,
          além de fazer trabalhos manuais. Meu sonho é viajar o mundo e conhecer culturas e povos diferentes.
        </p>
        <p class="section-text">
          Acredito que a tecnologia tem o poder de mudar o mundo e me esforço para me tornar parte desse movimento.
          Aprender sempre é a melhor maneira de evoluir.
        </p>
        <div class="abilities-wrapper">
          <h2 class="section-title">Habilidades</h2>
          <ul>
            <li>HTML5 (Web Components)</li>
            <li>CSS (Sass, Bootstrap, Materialize)</li>
            <li>Javascript, Typescript (Angular, React)</li>
            <li>Nodejs (Express, Nestjs, Nextjs)</li>
            <li>Git (Git flow, GitHub)</li>
            <li>Database (MySQL, PostgreSQL, MongoDB)</li>
            <li>Design Responsivo (Mobile First)</li>
          </ul>
        </div>
        <p class="section-text">Gosto sempre de aprender coisas novas e me aperfeiçoar nas que já conheço. 😉</p>
        <work-experience />
        <formation />
        <social-links showAll />
      </article>
    </paper-layout>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: contents;
      }
      article {
        .abilities-wrapper {
          color: var(--text-color);
          font-size: var(--font-size-body);
          font-weight: var(--font-weight-regular);
          line-height: var(--line-height-body);
          word-break: break-word;
          ul {
            list-style: disc;
            padding-left: var(--space-block);
            margin: 0 0 var(--space-paragraph);
          }
          li {
            padding: var(--space-tight) 0;
          }
        }
      }
    `,
  ],
})
export default class AboutIndexPage {
  featuredImage = '/img/about-bg.webp';
  title = 'Sobre Mim';
  subtitle = 'Basta querer mudar o mundo através da web.';
}
