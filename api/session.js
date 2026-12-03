import {
  createSessionToken,
  credentialsMatch,
  isAuthenticated,
  isConfigured,
  sessionCookie,
} from './_lib/auth.js';

const FAILURE_DELAY_MS = 750;

function json(body, status = 200, headers = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers },
  });
}

// Reports whether the caller holds a valid session. The page uses this to decide what to show.
export async function GET(request) {
  return json({ authenticated: isAuthenticated(request, process.env) });
}

export async function POST(request) {
  if (!isConfigured(process.env)) {
    return json({ error: 'Login is not configured on the server.' }, 500);
  }

  let payload;
  try {
    payload = await request.json();
  } catch {
    return json({ error: 'Request body must be valid JSON.' }, 400);
  }

  if (!credentialsMatch(payload?.username, payload?.password, process.env)) {
    // A fixed delay slows down password guessing.
    await new Promise((resolve) => setTimeout(resolve, FAILURE_DELAY_MS));
    return json({ error: 'Incorrect username or password.' }, 401);
  }

  return json({ authenticated: true }, 200, {
    'set-cookie': sessionCookie(createSessionToken(process.env)),
  });
}

export async function DELETE() {
  return json({ authenticated: false }, 200, { 'set-cookie': sessionCookie('', 0) });
}
