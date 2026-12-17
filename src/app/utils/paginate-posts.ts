import { FrontMatter } from '@utils/frontmatter.signal';

export interface PaginatePostsParams {
  posts: FrontMatter[];
  currentPage: number;
  postsPerPage: number;
}

export interface PostsPage {
  currentPage: number;
  postsPaginated: FrontMatter[];
  postsPerPage: number;
  totalPages: number;
}

/** Recorta a página pedida (contada a partir de 1) de uma lista de posts já filtrada. */
export function paginatePosts({ posts, currentPage, postsPerPage }: PaginatePostsParams): PostsPage {
  const startIndex = (currentPage - 1) * postsPerPage;
  return {
    currentPage,
    postsPaginated: posts.slice(startIndex, startIndex + postsPerPage),
    postsPerPage,
    totalPages: Math.ceil(posts.length / postsPerPage),
  };
}
