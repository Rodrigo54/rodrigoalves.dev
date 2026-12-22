import { Component, signal, ChangeDetectionStrategy } from '@angular/core';
import { Courses, Formation } from '@app/data/formation';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { faSolidBuildingColumns, faSolidGraduationCap, faSolidUserGraduate } from '@ng-icons/font-awesome/solid';
import { matOndemandVideo } from '@ng-icons/material-icons/baseline';
import DurationComponent from '@shared/duration.ng';

@Component({
  selector: 'formation',
  imports: [NgIcon, DurationComponent],
  template: `
    <div>
      <h2 class="section-title">Formação Acadêmica</h2>
      <div class="formation-item">
        @for (formation of formations(); track $index) {
          <div class="info-wrap">
            <h3>
              <ng-icon name="faSolidUserGraduate" size="20" />
              <span>{{ formation.name }}</span>
            </h3>
            <p class="section-text">
              <ng-icon name="faSolidBuildingColumns" size="20" />
              <span>{{ formation.locale }}</span>
            </p>
            <duration [init]="formation.duration.init" [end]="formation.duration.end" />
            <blockquote>{{ formation.description }}</blockquote>
          </div>
        }
      </div>
    </div>
    <div>
      <h2 class="section-title">Cursos</h2>
      <div class="formation-item">
        @for (course of courses(); track $index) {
          <a class="info-wrap" [href]="course.link" [title]="course.name" target="_blank" rel="noopener noreferrer">
            <h3>
              @if (course.online) {
                <ng-icon name="matOndemandVideo" size="20" />
              } @else {
                <ng-icon name="faSolidGraduationCap" size="20" />
              }
              {{ course.name }}
            </h3>
            <span class="visually-hidden">(abre em nova aba)</span>
            <p class="section-text">{{ course.locale }} - Ano: {{ course.year }}</p>
            <p class="section-text">
              {{ numberFormat(course.duration) }}
              {{ course.online ? '( Online )' : '( Presencial )' }}
            </p>
          </a>
        }
      </div>
    </div>
  `,
  styles: [
    `
      .formation-item {
        display: flex;
        flex-flow: column nowrap;
        color: var(--text-color);
        gap: var(--space-block);
        :last-child {
          margin-bottom: 0;
        }
        a {
          color: var(--text-color);
          text-decoration: none;
          &:hover h3 {
            text-decoration: underline dashed 1px;
            text-underline-offset: 0.2rem;
          }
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
          font-size: var(--font-size-large);
          span {
            text-overflow: ellipsis;
            overflow: hidden;
          }
        }
        & p {
          display: flex;
          flex-flow: row nowrap;
          align-items: center;
          gap: var(--space-item);
          color: var(--text-color-soft);
          font-weight: var(--font-weight-regular);
          font-size: var(--font-size-ui);
          margin: 0;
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
      faSolidUserGraduate,
      faSolidBuildingColumns,
      faSolidGraduationCap,
      matOndemandVideo,
    }),
  ],
})
export default class FormationComponent {
  formations = signal(Formation.toSorted((a, b) => b.duration.init.localeCompare(a.duration.init)));

  courses = signal(Courses.toSorted((a, b) => b.year.localeCompare(a.year)));

  numberFormat(number: number) {
    const stringNumber = Intl.NumberFormat('pt-BR').format(number);
    return `${stringNumber} Horas/Aulas`;
  }
}
