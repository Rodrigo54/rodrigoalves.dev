import { Component, computed, input, ChangeDetectionStrategy } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matCalendarMonth } from '@ng-icons/material-icons/baseline';
import { formatElapsedTime, formatMonthYear } from '@utils/date-format';

@Component({
  selector: 'duration',
  imports: [NgIcon],
  template: `
    <p class="full-date">
      <ng-icon name="matCalendarMonth" size="20" />
      <time [dateTime]="init()">
        {{ fullInit() }}
      </time>
      -
      <time [attr.datetime]="end()">
        {{ fullEnd() }}
      </time>
      •
      <span>{{ fullTimeElapsed() }}</span>
    </p>
    <p class="short-date">
      <ng-icon name="matCalendarMonth" size="20" />
      <time [dateTime]="init()">
        {{ shortInit() }}
      </time>
      -
      <time [attr.datetime]="end()">
        {{ shortEnd() }}
      </time>
    </p>
  `,
  providers: [
    provideIcons({
      matCalendarMonth,
    }),
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        display: block;
        color: var(--text-color-soft);
        font-family: var(--font-body);
        margin: 0;
        container-type: inline-size;
        width: 100%;
        p {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: var(--space-item);
          font-weight: var(--font-weight-regular);
          font-size: var(--font-size-ui);
          margin: 0;
        }

        @container (width < 32.8125em) {
          /* 525px */
          p.full-date {
            display: none;
          }
          p.short-date {
            display: flex;
          }
        }

        @container (width >= 32.8125em) {
          /* 525px */
          p.full-date {
            display: flex;
          }
          p.short-date {
            display: none;
          }
        }
      }
    `,
  ],
})
export default class DurationComponent {
  init = input.required<string>();
  end = input<string>();

  initDate = computed(() => new Date(this.init()));
  endDate = computed(() => {
    const end = this.end();
    return end ? new Date(end) : undefined;
  });

  fullInit = computed(() => formatMonthYear(this.initDate(), 'long'));
  fullEnd = computed(() => {
    const end = this.endDate();
    return end ? formatMonthYear(end, 'long') : 'Até o momento';
  });
  fullTimeElapsed = computed(() => formatElapsedTime(this.initDate(), this.endDate() ?? new Date()));

  shortInit = computed(() => formatMonthYear(this.initDate(), 'short'));
  shortEnd = computed(() => {
    const end = this.endDate();
    return end ? formatMonthYear(end, 'short') : 'Atualmente';
  });
}
