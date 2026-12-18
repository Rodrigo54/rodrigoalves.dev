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
        margin-bottom: 15px;
        &:last-child blockquote {
          margin-bottom: 0px;
        }
        .info-wrap {
          display: flex;
          flex-flow: column nowrap;
          gap: 10px;
          padding: 0px 0px 0px 20px;
          @media (width <= 48em) {
            /* 768px */
            padding: 0px;
          }
        }
        h3 {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: 10px;
          font-family: var(--font-heading);
          color: var(--text-color);
          line-height: 1;
          font-weight: var(--font-weight-regular);
          span {
            font-size: 1.2rem;
            text-overflow: ellipsis;
            overflow: hidden;
          }
          @media (width <= 48em) {
            /* 768px */
            span {
              font-size: 1rem;
            }
          }
        }
        & p {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: 10px;
          line-height: 1.2;
          font-weight: var(--font-weight-light);
          font-size: 1rem;
          margin: 0px;
        }
        blockquote {
          border-left: 0.3rem solid var(--primary-color);
          padding: 0px 15px;
          margin: 30px 27px;
          font-family: var(--font-body);
          line-height: 1.5;
          font-weight: var(--font-weight-light);
          font-size: 1rem;
          font-style: italic;
          letter-spacing: 1px;
          @media (width <= 48em) {
            /* 768px */
            margin: 15px 7px;
          }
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
