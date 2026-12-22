import { Component, input, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { FeaturedImage } from '@shared/featured-image.ng';

@Component({
  selector: 'paper-layout',
  imports: [FeaturedImage],
  template: `
    <div class="paper">
      <div class="cover">
        <featured-image [image]="image()" [alt]="alt()" fullWidth />
      </div>
      <header class="paper-header">
        <ng-content select="[slot=header]"></ng-content>
      </header>
      <section class="paper-content">
        <ng-content></ng-content>
      </section>
    </div>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // O cabeçalho chega por <ng-content> e a capa é o <img> do featured-image: o encapsulamento emulado
  // põe o atributo do componente em todo seletor (inclusive aninhado e dentro de @scope) e não alcança
  // esses elementos. O @scope nativo limita as regras a esta subárvore sem depender de atributo; o
  // limite inferior impede que h1/p/img daqui vazem para o conteúdo do post.
  encapsulation: ViewEncapsulation.None,
  styles: [
    `
      @scope (paper-layout) to (.paper-content > *) {
        :scope {
          display: block;
        }
        .paper {
          display: block;
          inline-size: var(--paper-inline-size);
          margin: var(--space-chapter) auto;
          border: 1px solid var(--paper-edge-color);
          box-shadow: var(--paper-shadow);
          background: var(--paper-color);
          @media (width <= 48em) {
            /* 768px: a folha ocupa a tela toda, sem contorno nas laterais */
            margin-block-start: 0;
            border-inline: none;
          }
        }
        .cover {
          display: block;
          block-size: var(--paper-cover-block-size);
          overflow: hidden;
        }
        .paper-header {
          display: flex;
          flex-flow: column nowrap;
          align-items: flex-start;
          gap: var(--space-group);
          padding: var(--space-block) var(--paper-padding) 0;
          h1 {
            color: var(--primary-color);
            font-family: var(--font-heading);
            font-weight: var(--font-weight-bold);
            overflow-wrap: anywhere;
            font-size: var(--font-size-xx-large);
          }
          p {
            color: var(--text-color-soft);
            font-family: var(--font-body);
            line-height: var(--line-height-heading);
            font-size: var(--font-size-large);
          }
        }
        .paper-content {
          display: block;
          color: var(--text-color);
          padding: var(--space-block) var(--paper-padding) var(--paper-padding);
        }
      }
    `,
  ],
})
export default class PaperLayout {
  image = input.required<string>();
  alt = input('Featured Image');
}
