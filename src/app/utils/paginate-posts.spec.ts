import { describe, expect, it } from 'vitest';

import { FrontMatter } from './frontmatter.signal';
import { paginatePosts } from './paginate-posts';

const POSTS_PER_PAGE = 2;

function createPosts(count: number) {
  return Array.from({ length: count }, (_, index) => ({ slug: `post-${index + 1}` }) as FrontMatter);
}

const slugsOf = (posts: FrontMatter[]) => posts.map(post => post.slug);

describe('paginatePosts', () => {
  it('devolve os primeiros posts na página 1', () => {
    const page = paginatePosts({ posts: createPosts(5), currentPage: 1, postsPerPage: POSTS_PER_PAGE });
    expect(slugsOf(page.postsPaginated)).toEqual(['post-1', 'post-2']);
    expect(page).toMatchObject({ currentPage: 1, postsPerPage: POSTS_PER_PAGE, totalPages: 3 });
  });

  it('devolve só o resto na última página incompleta', () => {
    const page = paginatePosts({ posts: createPosts(5), currentPage: 3, postsPerPage: POSTS_PER_PAGE });
    expect(slugsOf(page.postsPaginated)).toEqual(['post-5']);
  });

  it('arredonda o total de páginas para cima', () => {
    expect(paginatePosts({ posts: createPosts(4), currentPage: 1, postsPerPage: POSTS_PER_PAGE }).totalPages).toBe(2);
    expect(paginatePosts({ posts: createPosts(3), currentPage: 1, postsPerPage: POSTS_PER_PAGE }).totalPages).toBe(2);
  });

  it('devolve página vazia e zero páginas para lista vazia', () => {
    const page = paginatePosts({ posts: [], currentPage: 1, postsPerPage: POSTS_PER_PAGE });
    expect(page.postsPaginated).toEqual([]);
    expect(page.totalPages).toBe(0);
  });

  it('devolve página vazia além da última', () => {
    const page = paginatePosts({ posts: createPosts(3), currentPage: 4, postsPerPage: POSTS_PER_PAGE });
    expect(page.postsPaginated).toEqual([]);
  });
});
