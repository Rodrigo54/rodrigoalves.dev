import { Component, provideZonelessChangeDetection, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router, RouterOutlet } from '@angular/router';
import { afterEach, describe, expect, it } from 'vitest';

import { provideFocusHeadingOnNavigation } from './focus-heading-on-navigation';

@Component({ template: `<h1>Blog</h1>` })
class ListPage {}

@Component({
  template: `<h1>Sobre</h1>
    <p id="anchor">Âncora</p>`,
})
class AboutPage {}

/** Simula o post: o <h1> só aparece depois que o conteúdo carrega. */
const postTitle = signal<string | undefined>(undefined);
@Component({
  template: `
    @if (title(); as title) {
      <h1>{{ title }}</h1>
    }
  `,
})
class PostPage {
  title = postTitle;
}

@Component({
  imports: [RouterOutlet],
  template: `<a href="#" id="menu-link">menu</a>
    <main><router-outlet /></main>`,
})
class Shell {}

async function setup() {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([
        { path: '', component: ListPage },
        { path: 'about', component: AboutPage },
        { path: 'post', component: PostPage },
      ]),
      provideFocusHeadingOnNavigation(),
    ],
  });
  const fixture = TestBed.createComponent(Shell);
  document.body.appendChild(fixture.nativeElement);
  const router = TestBed.inject(Router);
  const menuLink = fixture.nativeElement.querySelector('#menu-link') as HTMLElement;
  const navigate = async (url: string) => {
    await router.navigateByUrl(url);
    await fixture.whenStable();
  };
  return { fixture, menuLink, navigate };
}

function getHeading() {
  return document.querySelector('main h1');
}

describe('provideFocusHeadingOnNavigation', () => {
  afterEach(() => {
    postTitle.set(undefined);
    document.body.innerHTML = '';
    TestBed.resetTestingModule();
  });

  it('não move o foco na primeira navegação', async () => {
    const { menuLink, navigate } = await setup();
    menuLink.focus();
    await navigate('/');
    expect(document.activeElement).toBe(menuLink);
  });

  it('foca o h1 da página nova numa navegação interna', async () => {
    const { menuLink, navigate } = await setup();
    await navigate('/');
    menuLink.focus();
    await navigate('/about');
    expect(getHeading()?.textContent).toBe('Sobre');
    expect(document.activeElement).toBe(getHeading());
    expect(getHeading()?.getAttribute('tabindex')).toBe('-1');
  });

  it('foca o h1 também quando só a query muda (paginação)', async () => {
    const { menuLink, navigate } = await setup();
    await navigate('/');
    menuLink.focus();
    await navigate('/?page=2');
    expect(document.activeElement).toBe(getHeading());
  });

  it('espera o h1 que aparece depois do carregamento', async () => {
    const { fixture, menuLink, navigate } = await setup();
    await navigate('/');
    menuLink.focus();
    await navigate('/post');
    expect(getHeading()).toBeNull();
    expect(document.activeElement).toBe(menuLink);

    postTitle.set('Post carregado');
    await fixture.whenStable();
    expect(document.activeElement).toBe(getHeading());
  });

  it('foca uma vez só: renderizações seguintes não roubam o foco', async () => {
    const { fixture, menuLink, navigate } = await setup();
    await navigate('/');
    await navigate('/post');
    postTitle.set('Post carregado');
    await fixture.whenStable();

    menuLink.focus();
    postTitle.set('Título editado');
    await fixture.whenStable();
    expect(getHeading()?.textContent).toBe('Título editado');
    expect(document.activeElement).toBe(menuLink);
  });

  it('não mexe no foco ao navegar para uma âncora', async () => {
    const { menuLink, navigate } = await setup();
    await navigate('/');
    menuLink.focus();
    await navigate('/about#anchor');
    expect(document.activeElement).toBe(menuLink);
  });
});
