import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'tag',
  imports: [RouterLink],
  template: `
    @let tagValue = tag();
    <a [class]="tagValue" [routerLink]="['/blog/tags/', tagValue]">{{ tagValue }}</a>
  `,
  styles: `
    :host {
      --tag-color: var(--primary-color);
      a {
        /* As cores das tags são vivas demais para texto: ele escurece no claro e clareia no escuro para manter
           4.5:1 sobre o fundo tingido (conferido por scripts/contrast.ts). */
        --tag-text-color: light-dark(
          color-mix(in oklab, var(--tag-color), black 30%),
          color-mix(in oklab, var(--tag-color), white 30%)
        );
        --tag-background-color: color-mix(in srgb, var(--tag-color), var(--paper-color) 85%);
        font-family: var(--font-heading);
        text-transform: capitalize;
        font-weight: var(--font-weight-bold);
        font-size: var(--font-size-small);
        border-width: 1px;
        border-style: solid;
        border-color: var(--tag-color);
        color: var(--tag-text-color);
        border-radius: 80px;
        padding: var(--space-tight) var(--space-group);
        background-color: var(--tag-background-color);

        &:hover,
        &:focus-visible {
          border-color: var(--tag-color);
          background-color: var(--tag-color);
          color: contrast-color(var(--tag-color));
        }
      }
    }
    .angular {
      --tag-color: hsl(348, 100%, 61%);
    }
    .nodejs {
      --tag-color: light-dark(hsl(128, 100%, 30%), hsl(128, 100%, 40%));
    }
    .react {
      --tag-color: hsl(190, 45%, 50%);
    }
    .typescript {
      --tag-color: hsl(204, 86%, 53%);
    }
    .jekyll {
      --tag-color: light-dark(hsl(40, 70%, 40%), hsl(48, 100%, 50%));
    }
    .php {
      --tag-color: hsl(230, 30%, 65%);
      text-transform: uppercase;
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class TagComponent {
  tag = input.required<string>();
}
