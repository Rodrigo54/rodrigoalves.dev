import { MetaTag } from '@analogjs/router';
import { TestBed } from '@angular/core/testing';
import { ActivatedRouteSnapshot, ResolveFn, RouterStateSnapshot } from '@angular/router';
import { makeFrontMatter } from '@utils/frontmatter.signal';
import { resolvePageMeta } from '@utils/meta-tags.resolvers';
import { describe, expect, it, vi } from 'vitest';

// Sem os arquivos de conteúdo: só a rota com slug tem um post.
vi.mock('@utils/post-active', () => ({
  injectActivePostAttributes: ({ params }: ActivatedRouteSnapshot) =>
    makeFrontMatter(params['slug'] ? { title: 'Post' } : undefined),
}));

const runResolver = <T>(resolver: unknown, slug?: string) => {
  const route = { params: { slug } } as unknown as ActivatedRouteSnapshot;
  return TestBed.runInInjectionContext(() => (resolver as ResolveFn<T>)(route, {} as RouterStateSnapshot));
};

describe('resolvePageMeta', () => {
  it('não repete o nome no título padrão do site', () => {
    expect(runResolver<string>(resolvePageMeta().title)).toBe('Blog | Rodrigo Alves');
  });

  it('acrescenta o nome ao título da página e do post', () => {
    expect(runResolver<string>(resolvePageMeta({ title: 'Sobre Mim' }).title)).toBe('Sobre Mim | Rodrigo Alves');
    expect(runResolver<string>(resolvePageMeta().title, 'post')).toBe('Post | Rodrigo Alves');
  });

  it('mantém o título padrão do site nas tags de compartilhamento', () => {
    const metaTags = runResolver<MetaTag[]>(resolvePageMeta().meta);
    expect(metaTags).toContainEqual({ property: 'og:title', content: 'Blog | Rodrigo Alves' });
    expect(metaTags).toContainEqual({ property: 'twitter:title', content: 'Blog | Rodrigo Alves' });
  });
});
