import { z } from "zod";
import { LOCALES } from "./types.ts";

const localeSchema = z.enum(LOCALES);
const isoDateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Expected YYYY-MM-DD date");
const slugSchema = z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Expected kebab-case slug");

export const metricItemSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

export const caseFrontmatterSchema = z.object({
  slug: slugSchema,
  translationKey: slugSchema,
  locale: localeSchema,
  index: z.string().regex(/^\d{2}$/, "Expected 2-digit index like 01"),
  title: z.string().min(3),
  summary: z.string().min(10),
  company: z.string().min(2),
  role: z.string().min(2),
  period: z.string().min(4),
  featured: z.boolean().default(false),
  publishedAt: isoDateSchema,
  outcomesHeading: z.string().min(1).optional(),
  metrics: z.array(metricItemSchema).min(1),
  stack: z.array(z.string().min(1)).min(1),
  singleLocale: z.boolean().optional(),
});

export const blogFrontmatterSchema = z.object({
  slug: slugSchema,
  translationKey: slugSchema,
  locale: localeSchema,
  title: z.string().min(3),
  summary: z.string().min(10),
  tags: z.array(z.string().min(1)).min(1),
  publishedAt: isoDateSchema,
  updatedAt: isoDateSchema.optional(),
  draft: z.boolean().default(false),
  singleLocale: z.boolean().optional(),
});
