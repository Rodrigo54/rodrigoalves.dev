import { Component, input, ChangeDetectionStrategy, ViewEncapsulation } from '@angular/core';
import { FeaturedImage } from '@shared/featured-image.ng';

@Component({
  selector: 'paper-layout',
  imports: [FeaturedImage],
  template: `
    <div class="thumbnail">
      <featured-image [image]="image()" [alt]="alt()" fullWidth />
    </div>
    <div class="paper-box">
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
          display: flex;
          flex-flow: column nowrap;
          position: relative;
          align-items: center;
        }
        .thumbnail {
          display: block;
          z-index: 1;
          width: 100%;
          height: 600px;
          overflow: hidden;
          position: relative;
          background: var(--paper-color);
          mask-image: linear-gradient(to bottom, var(--paper-color) 1% 30%, transparent);

          /* Tamanho e recorte vêm do featured-image; aqui só o posicionamento da capa. */
          img {
            position: absolute;
            inset: 0px;
          }
        }
        .paper-box {
          display: block;
          z-index: 2;
          margin: -350px auto 60px auto;
          max-width: 75rem;
          width: 90%;
          box-shadow: 0px 10px 15px -3px rgba(0, 0, 0, 0.1);
          border-radius: 6px;
          background: var(--paper-color);
        }
        .paper-header {
          display: flex;
          flex-flow: column nowrap;
          align-items: flex-start;
          justify-content: center;
          gap: 1.4rem;
          color: var(--text-color);
          padding: 25px;
          padding-bottom: 0px;
          h1 {
            font-family: var(--font-heading);
            font-weight: var(--font-weight-bold);
            letter-spacing: 0.1rem;
            line-height: 1.4;
            word-break: break-word;
            font-size: 2.2rem;
          }
          p {
            font-family: var(--font-body);
            line-height: 1.4;
            font-size: 1.5rem;
            font-weight: var(--font-weight-light);
          }
        }
        .paper-content {
          display: block;
          color: var(--text-color);
          padding: 25px;
        }
      }
    `,
  ],
})
export default class PaperLayout {
  image = input.required<string>();
  alt = input('Featured Image');
}
