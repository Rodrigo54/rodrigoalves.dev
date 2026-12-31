import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { makeFrontMatter } from '@utils/frontmatter.signal';
import { describe, expect, it, vi } from 'vitest';

import BlogSlugPage from './[slug].page';

const post = signal(makeFrontMatter());

vi.mock('@utils/frontmatter.signal', async importOriginal => ({
  ...(await importOriginal<typeof import('@utils/frontmatter.signal')>()),
  frontMatterSignal: () => post,
}));

const hasComments = async (comments?: boolean) => {
  post.set(makeFrontMatter({ title: 'Post', comments }));
  // Sem os componentes filhos: o teste olha só quais elementos a página coloca no template.
  TestBed.overrideComponent(BlogSlugPage, { set: { imports: [], schemas: [NO_ERRORS_SCHEMA] } });
  const fixture = TestBed.createComponent(BlogSlugPage);
  await fixture.whenStable();
  return fixture.nativeElement.querySelector('comments') !== null;
};

describe('BlogSlugPage', () => {
  it.each([
    [true, true],
    [false, false],
    [undefined, false],
  ])('com comments: %s no frontmatter, exibe comentários: %s', async (comments, isShown) => {
    expect(await hasComments(comments)).toBe(isShown);
  });
});
