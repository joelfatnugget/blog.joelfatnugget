import { describe, it, expect } from 'vitest';
import { calculateReadingTime, formatDate, sortPosts } from '../src/utils/blogUtils';

describe('blogUtils', () => {
  describe('calculateReadingTime', () => {
    it('returns 1 min read for short text', () => {
      const text = 'Hello world, this is a short test post.';
      expect(calculateReadingTime(text)).toBe('1 min read');
    });

    it('calculates accurate reading time for longer text (~200 words per minute)', () => {
      const words = Array(400).fill('code').join(' ');
      expect(calculateReadingTime(words)).toBe('2 min read');
    });

    it('handles empty text gracefully', () => {
      expect(calculateReadingTime('')).toBe('1 min read');
    });
  });

  describe('formatDate', () => {
    it('formats Date object into human-readable string', () => {
      const date = new Date('2025-10-26T00:00:00Z');
      expect(formatDate(date)).toContain('October 26, 2025');
    });
  });

  describe('sortPosts', () => {
    it('sorts posts in descending order by pubDate', () => {
      const posts = [
        { id: '1', data: { pubDate: new Date('2024-01-01') } },
        { id: '2', data: { pubDate: new Date('2025-06-15') } },
        { id: '3', data: { pubDate: new Date('2023-12-31') } },
      ];
      const sorted = sortPosts(posts);
      expect(sorted[0].id).toBe('2');
      expect(sorted[1].id).toBe('1');
      expect(sorted[2].id).toBe('3');
    });
  });
});
