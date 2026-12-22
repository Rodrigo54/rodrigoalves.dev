import { Component, ChangeDetectionStrategy } from '@angular/core';
import Navigation from '@shared/navigation.ng';
import Profile from '@shared/profile.ng';
import SocialLinks from '@shared/social-links.ng';

@Component({
  selector: 'sidebar',
  imports: [Profile, SocialLinks, Navigation],
  template: `
    <profile />
    <social-links />
    <navigation />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  styles: [
    `
      :host {
        width: 100%;
        height: 100%;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: flex-start;
        padding: var(--space-block);
        @media (width <= 73.125em) {
          /* 1170px */
          align-items: flex-start;
          justify-content: center;
          padding: var(--space-group);
          navigation,
          social-links {
            display: none;
            visibility: hidden;
          }
        }
      }
    `,
  ],
})
export default class Sidebar {}
