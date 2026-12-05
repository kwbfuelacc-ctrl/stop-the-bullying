import { z } from 'zod';

export const credentials = z.object({
  email: z.string().email().max(254).transform(v => v.toLowerCase()),
  password: z.string().min(12).max(128)
});
const platform = z.enum(['Facebook','Instagram','TikTok','Snapchat','X','Other']);
const safeUrl = z.string().url().max(2048).refine(v => {
  try { return ['https:','http:'].includes(new URL(v).protocol); } catch { return false; }
}, 'Must be an HTTP(S) URL');

export const profileInput = z.object({
  platform, profile_url: safeUrl, display_label: z.string().trim().min(1).max(80),
  notes: z.string().max(2000).optional().default('')
});
export const incidentInput = z.object({
  title: z.string().trim().min(1).max(120),
  description: z.string().max(5000).optional().default(''),
  occurred_at: z.string().datetime().optional().nullable()
});
export const incidentPatch = z.object({
  status: z.enum(['open','documented','reported','resolved'])
});
export const evidenceInput = z.object({
  incident_id: z.string().uuid().optional().nullable(),
  evidence_type: z.enum(['screenshot','message','url','video','other']),
  description: z.string().max(2000).optional().default(''),
  source_url: safeUrl.optional().nullable(),
  file_name: z.string().max(255).optional().nullable(),
  captured_at: z.string().datetime().optional().nullable()
});
export const reportInput = z.object({
  incident_id: z.string().uuid().optional().nullable(),
  platform,
  draft_text: z.string().trim().min(10).max(5000)
});
export const reportPatch = z.object({
  status: z.enum(['draft','ready','submitted_externally'])
});
