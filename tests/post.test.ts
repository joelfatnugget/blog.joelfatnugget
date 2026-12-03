import { describe, it, expect } from 'vitest';
import { buildMarkdown, validatePost } from '../api/_lib/post.js';

const valid = {
  title: "Day 10: 3-D Secure's Role",
  description: 'How 3DS authenticates card-not-present payments.',
  pubDate: '2026-12-03',
  category: 'Security & Risk',
  slug: 'lessons-to-payment-day-10-3ds',
  tags: ['3DS', ' 3DS ', 'ECI'],
  body: 'Today we cover 3DS.',
};

describe('validatePost', () => {
  it('accepts a valid post and deduplicates tags', () => {
    const result = validatePost(valid);
    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.post.tags).toEqual(['3DS', 'ECI']);
    }
  });

  it('rejects slugs that could escape the content directory', () => {
    expect(validatePost({ ...valid, slug: '../secrets' }).ok).toBe(false);
    expect(validatePost({ ...valid, slug: 'Has Spaces' }).ok).toBe(false);
  });

  it('rejects malformed dates and empty bodies', () => {
    expect(validatePost({ ...valid, pubDate: '03/12/2026' }).ok).toBe(false);
    expect(validatePost({ ...valid, body: '   ' }).ok).toBe(false);
  });

  it('rejects non-object input', () => {
    expect(validatePost(null).ok).toBe(false);
  });
});

describe('buildMarkdown', () => {
  it('escapes single quotes in YAML frontmatter', () => {
    const result = validatePost(valid);
    if (!result.ok) throw new Error(result.error);
    const md = buildMarkdown(result.post);
    expect(md).toContain("title: 'Day 10: 3-D Secure''s Role'");
    expect(md).toContain("tags: ['3DS', 'ECI']");
    expect(md.startsWith('---\n')).toBe(true);
    expect(md.endsWith('Today we cover 3DS.\n')).toBe(true);
  });

  it('omits category when empty', () => {
    const result = validatePost({ ...valid, category: '' });
    if (!result.ok) throw new Error(result.error);
    expect(buildMarkdown(result.post)).not.toContain('category:');
  });
});
