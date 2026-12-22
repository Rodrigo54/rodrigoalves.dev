import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { Works } from '@app/data/works';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { matCalendarMonth, matMapsHomeWork } from '@ng-icons/material-icons/baseline';
import { matWorkOutline } from '@ng-icons/material-icons/outline';
import DurationComponent from '@shared/duration.ng';

@Component({
  selector: 'work-experience',
  imports: [NgIcon, DurationComponent],
  template: `
    <div>
      <h2 class="section-title">Experiências Profissionais</h2>
      @for (work of works(); track $index) {
        <div class="work-item">
          <div class="info-wrap">
            <h3>
              <ng-icon name="matWorkOutline" size="20" />
              <span>{{ work.position }}</span>
            </h3>
            <p class="section-text">
              <ng-icon name="matMapsHomeWork" size="20" />
              <span>{{ work.locale }}</span>
            </p>
            <duration [init]="work.duration.init" [end]="work.duration.end" />
          </div>
          <blockquote>{{ work.description }}</blockquote>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .work-item {
        display: flex;
        flex-flow: column nowrap;
        margin-bottom: var(--space-block);
        &:last-child blockquote {
          margin-bottom: 0;
        }
        .info-wrap {
          display: flex;
          flex-flow: column nowrap;
          gap: var(--space-item);
        }
        h3 {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: var(--space-item);
          font-family: var(--font-heading);
          color: var(--primary-color);
          font-weight: var(--font-weight-regular);
          span {
            font-size: var(--font-size-large);
            text-overflow: ellipsis;
            overflow: hidden;
          }
        }
        & p {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: var(--space-item);
          font-weight: var(--font-weight-regular);
          font-size: var(--font-size-ui);
          margin: 0;
          color: var(--text-color-soft);
        }
        blockquote {
          border-left: 0.3rem solid var(--primary-color);
          padding: 0 var(--space-group);
          margin: var(--space-item) 0;
          font-family: var(--font-body);
          line-height: var(--line-height-body);
          font-weight: var(--font-weight-regular);
          font-size: var(--font-size-body);
          font-style: italic;
        }
      }
      ng-icon {
        min-width: 20px;
        min-height: 20px;
      }
    `,
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    provideIcons({
      matWorkOutline,
      matMapsHomeWork,
      matCalendarMonth,
    }),
  ],
})
export default class WorkExperience {
  works = signal(Works.toSorted((a, b) => b.duration.init.localeCompare(a.duration.init)));
}
