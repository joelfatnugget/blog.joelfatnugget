import { isAuthenticated, isConfigured } from './_lib/auth.js';
import { buildMarkdown, validatePost } from './_lib/post.js';

const CONTENT_DIR = 'src/content/blog';

function json(body, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store' },
  });
}

async function github(path, token, init = {}) {
  return fetch(`https://api.github.com${path}`, {
    ...init,
    headers: {
      accept: 'application/vnd.github+json',
      authorization: `Bearer ${token}`,
      'x-github-api-version': '2022-11-28',
      'user-agent': 'personal-blog-admin',
      ...(init.headers ?? {}),
    },
  });
}

export async function POST(request) {
  const token = process.env.GITHUB_TOKEN;
  const repo = process.env.GITHUB_REPO || 'joelfatnugget/blog.joelfatnugget';
  const branch = process.env.GITHUB_BRANCH || 'main';

  if (!isConfigured(process.env) || !token) {
    return json({ error: 'Publishing is not configured on the server.' }, 500);
  }

  if (!isAuthenticated(request, process.env)) {
    return json({ error: 'Your session has expired. Sign in again.' }, 401);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Request body must be valid JSON.' }, 400);
  }

  const result = validatePost(payload);
  if (!result.ok) {
    return json({ error: result.error }, 400);
  }

  const { post } = result;
  const filePath = `${CONTENT_DIR}/${post.slug}.md`;
  const encodedPath = filePath.split('/').map(encodeURIComponent).join('/');
  const ref = encodeURIComponent(branch);

  // Refuse to overwrite an existing post.
  const existing = await github(`/repos/${repo}/contents/${encodedPath}?ref=${ref}`, token);
  if (existing.status === 200) {
    return json({ error: `A post with the slug "${post.slug}" already exists.` }, 409);
  }
  if (existing.status !== 404) {
    return json({ error: `GitHub lookup failed (${existing.status}).` }, 502);
  }

  const commit = await github(`/repos/${repo}/contents/${encodedPath}`, token, {
    method: 'PUT',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      message: `feat: add post "${post.title}"`,
      content: Buffer.from(buildMarkdown(post), 'utf8').toString('base64'),
      branch,
    }),
  });

  if (!commit.ok) {
    return json({ error: `GitHub commit failed (${commit.status}).` }, 502);
  }

  const data = await commit.json();
  return json({
    ok: true,
    path: filePath,
    commitUrl: data?.commit?.html_url ?? null,
    postUrl: `/blog/${post.slug}/`,
  });
}
