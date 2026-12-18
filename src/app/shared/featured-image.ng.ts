import { IMAGE_CONFIG, IMAGE_LOADER, ImageLoaderConfig, NgOptimizedImage } from '@angular/common';
import { booleanAttribute, ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { injectLocalStorage } from 'ngxtension/inject-local-storage';
import { FeaturedImagesMap } from '../data/featured-images';

function imageLoader(config: ImageLoaderConfig): string {
  return config.src;
}

@Component({
  selector: 'featured-image',
  imports: [NgOptimizedImage],
  providers: [
    {
      provide: IMAGE_CONFIG,
      useValue: {
        placeholderResolution: 40,
        disableImageSizeWarning: true,
      },
    },
    {
      provide: IMAGE_LOADER,
      useValue: imageLoader,
    },
  ],
  // A capa do post (full) é o LCP e leva priority (fetchpriority alto + preload).
  // Nas miniaturas, priority só no primeiro card da lista, que é o LCP dela. As outras ficam eager, sem
  // disputar banda com ele: estão quase todas acima da dobra.
  template: `
    @switch (this.imageType()) {
      @case ('full') {
        <picture>
          <img [ngSrc]="this.imageFull()" [width]="1920" [height]="1080" placeholder priority [alt]="this.alt()" />
        </picture>
      }
      @case ('cell') {
        <picture>
          <img
            [ngSrc]="this.imageCell()"
            [width]="700"
            [height]="320"
            placeholder
            [priority]="priority()"
            [loading]="thumbnailLoading()"
            [alt]="this.alt()" />
        </picture>
      }
      @case ('row') {
        <picture>
          <img
            [ngSrc]="this.imageRow()"
            [width]="320"
            [height]="250"
            placeholder
            [priority]="priority()"
            [loading]="thumbnailLoading()"
            [alt]="this.alt()" />
        </picture>
      }
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  // O img é deste componente: o estilo do pai não o alcança. Quem usa ajusta o efeito de destaque por
  // --featured-image-scale e --featured-image-filter, que atravessam o encapsulamento por herança.
  styles: `
    img {
      object-fit: cover;
      width: 100%;
      height: 100%;
      aspect-ratio: 16 / 9;
      filter: var(--featured-image-filter, none);
      transition: filter 0.2s ease-in-out;
      /* O zoom é movimento: só para quem não pediu movimento reduzido. O escurecer fica. */
      @media (prefers-reduced-motion: no-preference) {
        scale: var(--featured-image-scale, 1);
        transition:
          filter 0.2s ease-in-out,
          scale 0.2s ease-in-out;
      }
    }
  `,
})
export class FeaturedImage {
  image = input.required<string>();
  featuredImagesMap = FeaturedImagesMap;
  alt = input('Featured Image');
  fullWidth = input(false, { transform: booleanAttribute });
  priority = input(false, { transform: booleanAttribute });
  gridType = injectLocalStorage<'cell' | 'row'>('grid', { defaultValue: 'row' });

  // O NgOptimizedImage recusa loading numa imagem priority (NG02952): ela já carrega eager.
  thumbnailLoading = computed(() => (this.priority() ? undefined : 'eager'));

  imageType = computed<'full' | 'cell' | 'row'>(() => {
    if (this.fullWidth()) {
      return 'full';
    }
    if (this.gridType() === 'cell') {
      return 'cell';
    }
    return 'row';
  });

  imageFull = computed((): string => {
    const image = this.image();
    return this.featuredImagesMap.get(image)?.sizes['1920x1080'] || image;
  });

  imageCell = computed((): string => {
    const image = this.image();
    return this.featuredImagesMap.get(image)?.sizes['700x320'] || image;
  });

  imageRow = computed((): string => {
    const image = this.image();
    return this.featuredImagesMap.get(image)?.sizes['320x250'] || image;
  });
}
