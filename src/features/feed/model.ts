import type { Post } from '../../api/types.ts';
export type SortField = 'name' | 'date' | 'score';
export const postKey = (post: Post) => `${post.relacionamentoId}:${post.lugarId}`;
const normalized = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('pt-BR');
export function selectPosts(posts: Post[], query: string, field: SortField, ascending: boolean, category = ''): Post[] {
  const term = normalized(query.trim());
  const items = posts.filter(post => (!category || post.categoriaNome === category) && normalized(post.lugarNome).includes(term));
  const dateValue = (post: Post) => post.dataPostagem ?? '';
  return items.sort((a, b) => {
    const result = field === 'name' ? a.lugarNome.localeCompare(b.lugarNome, 'pt-BR', { sensitivity: 'base' }) : field === 'score' ? (a.notaMediaCasal ?? -1) - (b.notaMediaCasal ?? -1) : dateValue(a).localeCompare(dateValue(b));
    return (ascending ? result : -result) || postKey(a).localeCompare(postKey(b));
  });
}
export function photoUrls(value: string | null): string[] {
  return (value ?? '').split(',').map(url => url.trim()).filter(url => /^https?:\/\//i.test(url));
}
export function ownReview(post: Post, id: string): boolean {
  return (post.usuarioAPublicId === id && post.notaMediaA !== null) || (post.usuarioBPublicId === id && post.notaMediaB !== null);
}
export function memberOf(post: Post, id: string): boolean { return post.usuarioAPublicId === id || post.usuarioBPublicId === id; }
export const scoreText = (value: number | null | undefined) => value == null ? '—' : Number(value).toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
