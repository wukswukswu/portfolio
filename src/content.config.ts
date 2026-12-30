import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
const load = (dir: string) => glob({ pattern: '**/[^_]*.md', base: `./content/${dir}` });
const base = { title: z.string(), summary: z.string(), order: z.number(), draft: z.boolean().default(false) };
export const collections = {
  projects: defineCollection({ loader: load('projects'), schema: z.object({ ...base, kind: z.string().optional(), status: z.enum(['構思中', '進行中', '完成']).default('完成'), diagram: z.enum(['nat']).optional() }) }),
  journey: defineCollection({ loader: load('journey'), schema: z.object({ ...base, learned: z.string(), made: z.string().optional(), gained: z.string() }) }),
  notes: defineCollection({ loader: load('notes'), schema: z.object({ ...base, topic: z.enum(['網路', 'Linux', '虛擬化', '容器與 K8s', 'AWS 雲端', '資料庫', '監控與資安', 'DevOps']), play: z.enum(['vpc']).optional(), video: z.string().optional() }) }),
  pages: defineCollection({ loader: glob({ pattern: 'about.md', base: './content' }), schema: z.object({ title: z.string() }) }),
};
