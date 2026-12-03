const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

const LIMITS = {
  title: 200,
  description: 400,
  category: 80,
  tag: 40,
  tags: 12,
  body: 200_000,
};

function yamlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function cleanLine(value) {
  return String(value ?? '').replace(/\s+/g, ' ').trim();
}

/**
 * Validates untrusted input and returns a normalised post.
 * Returns { ok: true, post } or { ok: false, error }.
 */
export function validatePost(input) {
  if (!input || typeof input !== 'object') {
    return { ok: false, error: 'Request body must be a JSON object.' };
  }

  const title = cleanLine(input.title);
  const description = cleanLine(input.description);
  const category = cleanLine(input.category);
  const slug = String(input.slug ?? '').trim();
  const pubDate = String(input.pubDate ?? '').trim();
  const body = String(input.body ?? '').replace(/\r\n/g, '\n').trim();

  if (!title || title.length > LIMITS.title) {
    return { ok: false, error: `Title is required (max ${LIMITS.title} characters).` };
  }
  if (!description || description.length > LIMITS.description) {
    return { ok: false, error: `Description is required (max ${LIMITS.description} characters).` };
  }
  if (category.length > LIMITS.category) {
    return { ok: false, error: `Category must be at most ${LIMITS.category} characters.` };
  }
  if (!SLUG_PATTERN.test(slug) || slug.length > 120) {
    return { ok: false, error: 'Slug must use lowercase letters, numbers, and single hyphens.' };
  }
  if (!DATE_PATTERN.test(pubDate) || Number.isNaN(Date.parse(pubDate))) {
    return { ok: false, error: 'Publish date must use the YYYY-MM-DD format.' };
  }
  if (!body || body.length > LIMITS.body) {
    return { ok: false, error: 'Body is required and must be under 200,000 characters.' };
  }

  const rawTags = Array.isArray(input.tags) ? input.tags : [];
  const tags = [...new Set(rawTags.map(cleanLine).filter(Boolean))];
  if (tags.length > LIMITS.tags || tags.some((tag) => tag.length > LIMITS.tag)) {
    return { ok: false, error: `Use at most ${LIMITS.tags} tags of ${LIMITS.tag} characters each.` };
  }

  return { ok: true, post: { title, description, category, slug, pubDate, tags, body } };
}

export function buildMarkdown(post) {
  const lines = [
    '---',
    `title: ${yamlString(post.title)}`,
    `description: ${yamlString(post.description)}`,
    `pubDate: ${yamlString(post.pubDate)}`,
  ];
  if (post.category) {
    lines.push(`category: ${yamlString(post.category)}`);
  }
  lines.push(`tags: [${post.tags.map(yamlString).join(', ')}]`);
  lines.push('---', '', post.body, '');
  return lines.join('\n');
}
