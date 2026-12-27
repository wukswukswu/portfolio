import { getCollection } from 'astro:content';
export const url = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
type Name = 'projects' | 'journey' | 'notes';
export async function list<T extends Name>(name: T) {
  const all = await getCollection(name);
  return all.filter((e) => !e.data.draft).sort((a, b) => a.data.order - b.data.order);
}
// 有內文才會有自己的頁面
export const hasPage = (e: { body?: string }) => (e.body ?? '').trim() !== '';
