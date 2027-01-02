/**
 * CONTENT COLLECTIONS
 * Har section ka content src/content/<collection>/ mein Markdown (.md) files hai.
 * Naya article = nayi .md file. Code chhoone ki zaroorat nahi.
 * Neeche ka schema check karta hai ki har file mein zaroori fields hain -
 * agar kuch galat hua to build wahin rok dega (galti live nahi jayegi).
 */
import { defineCollection } from 'astro:content';
import { glob, file } from 'astro/loaders';
import { z } from 'astro/zod';

const base = {
  title: z.string().max(70, 'Title 70 characters se chhota rakho (Google cut kar deta hai)'),
  description: z
    .string()
    .min(50, 'Description kam se kam 50 characters')
    .max(160, 'Description 160 characters se zyada nahi'),
  pubDate: z.coerce.date(),
  updatedDate: z.coerce.date().optional(),
  draft: z.boolean().default(false),
  tags: z.array(z.string()).default([]),
  summary: z.array(z.string()).max(4).default([]), // "In short" box
};

/** Life → Thoughts: tumhare khayal, essays, philosophy notes */
const writings = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/writings' }),
  schema: z.object({
    ...base,
    category: z.enum(['thought', 'philosophy', 'trading', 'creative', 'travel']).default('thought'),
    featured: z.boolean().default(false),
  }),
});

/** Work → case studies (sirf woh jinka proof/permission hai) */
const work = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/work' }),
  schema: z.object({
    ...base,
    role: z.string(),
    period: z.string(), // e.g. '2023-2025'
    client: z.string().optional(),
    site: z.object({ name: z.string(), url: z.string().url() }).optional(), // jo website KD ne banayi, schema ke liye
    skills: z.array(z.string()).default([]),
    // Sirf verified numbers. Har result ke saath source likho.
    results: z
      .array(z.object({ label: z.string(), value: z.string(), source: z.string() }))
      .default([]),
    order: z.number().default(100),
  }),
});

/** Lab → experiments & products */
const lab = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/lab' }),
  schema: z.object({
    ...base,
    status: z.enum(['idea', 'prototype', 'live', 'paused', 'archived']),
    url: z.string().url().optional(),
    stack: z.array(z.string()).default([]),
    order: z.number().default(100),
  }),
});

/** FAQ - /faq page aur FAQPage schema dono isi se bante hain */
const faq = defineCollection({
  loader: file('./src/data/faq.json'),
  schema: z.object({
    id: z.string(),
    q: z.string(),
    a: z.string(),
    order: z.number().default(100),
  }),
});

export const collections = { writings, work, lab, faq };
