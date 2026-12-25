export function calculateReadingTime(content: string): string {
  if (!content || !content.trim()) {
    return '1 min read';
  }
  const wordsPerMinute = 200;
  const wordCount = content.trim().split(/\s+/).length;
  const readingTime = Math.ceil(wordCount / wordsPerMinute);
  return `${Math.max(1, readingTime)} min read`;
}

export function formatDate(date: Date): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC'
  });
}

export function sortPosts<T extends { data: { pubDate: Date } }>(posts: T[]): T[] {
  return [...posts].sort((a, b) => new Date(b.data.pubDate).valueOf() - new Date(a.data.pubDate).valueOf());
}

export function getAdjacentPosts<T extends { id: string; data: { pubDate: Date } }>(
  posts: T[],
  currentId: string
): { prev: T | null; next: T | null } {
  const chronological = [...posts].sort(
    (a, b) => new Date(a.data.pubDate).valueOf() - new Date(b.data.pubDate).valueOf()
  );
  const idx = chronological.findIndex((p) => p.id === currentId);
  if (idx === -1) {
    return { prev: null, next: null };
  }
  return {
    prev: idx > 0 ? chronological[idx - 1] : null,
    next: idx < chronological.length - 1 ? chronological[idx + 1] : null,
  };
}
