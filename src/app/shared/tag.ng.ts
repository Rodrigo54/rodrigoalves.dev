import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { formatTagName } from '@utils/tag-name';

@Component({
  selector: 'tag',
  imports: [RouterLink],
  template: `
    @let tagValue = tag();
    <a [class]="tagValue" [routerLink]="['/blog/tags/', tagValue]">{{ name() }}</a>
  `,
  styles: `
    :host {
      --tag-color: var(--primary-color);
      a {
        --tag-background-color: color-mix(in srgb, var(--tag-color), var(--paper-color) 85%);
        font-family: var(--font-heading);
        font-weight: var(--font-weight-bold);
        font-size: var(--font-size-small);
        border-width: 1px;
        border-style: solid;
        border-color: color-mix(in srgb, var(--tag-color), var(--paper-color) 50%);
        color: var(--tag-color);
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
    /* Tons próximos dos de cada marca, um por esquema, para servirem de texto sobre o próprio fundo tingido com 4.5:1
       (conferido por scripts/contrast.ts). O vermelho do Jekyll virou âmbar para não se confundir com o do Angular. */
    .angular {
      --tag-color: light-dark(#c3002f, #ff8099);
    }
    .nodejs {
      --tag-color: light-dark(#2f7324, #83cd72);
    }
    .react {
      --tag-color: light-dark(#0b6f80, #61dafb);
    }
    .typescript {
      --tag-color: light-dark(#235f9f, #79b4f2);
    }
    .jekyll {
      --tag-color: light-dark(#8a5300, #f2b84b);
    }
    .php {
      --tag-color: light-dark(#5a5d9c, #b0b3e6);
    }
    .chat-gpt {
      --tag-color: light-dark(#0a7558, #3ecfa5);
    }
    .claude-code {
      --tag-color: light-dark(#a8482a, #f0956f);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export default class TagComponent {
  tag = input.required<string>();
  name = computed(() => formatTagName(this.tag()));
}
