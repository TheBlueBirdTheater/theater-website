// GitHub OAuth step 2: exchange the authorization code for an access token, then hand it
// back to the Decap admin popup via postMessage — the exact contract Decap's github backend
// expects from a self-hosted OAuth provider (see decapcms.org/docs/external-oauth-clients/).
// JSON for embedding inside an inline <script>: escape `<` so a value containing `</script>`
// (e.g. a GitHub error_description) can't break out of the script element.
function scriptJson(value: unknown): string {
  return JSON.stringify(value).replace(/</g, '\\u003c');
}

// Origins allowed to receive the token: this function's own origin, the site's SITE_URL (set at
// the optp.org cutover; see docs/DEPLOYING.md), and an optional comma-separated CMS_ALLOWED_ORIGINS
// override. Not Netlify's URL: that is the primary custom domain, which can outlive its DNS (audit
// SEC-02: it named a dead domain, and a lapsed domain on this list could receive editor tokens).
// Decap opens the popup at config.yml `base_url`, which may differ from the origin /admin was
// loaded from — hence a list rather than a single same-origin check.
function allowedOrigins(requestOrigin: string): string[] {
  const candidates = [requestOrigin, process.env.SITE_URL, ...(process.env.CMS_ALLOWED_ORIGINS ?? '').split(',')];
  const origins = new Set<string>();
  for (const candidate of candidates) {
    if (!candidate?.trim()) continue;
    try {
      origins.add(new URL(candidate.trim()).origin);
    } catch {
      // ignore malformed entries
    }
  }
  return [...origins];
}

// Without the origin check, any page that opened /auth in a popup could answer the handshake and
// receive the editor's GitHub token. The 'authorizing:github' ping carries no secret, so it may
// go to '*'; the token itself is only ever posted to an allowlisted origin.
function renderMessagePage(
  status: 'success' | 'error',
  payload: Record<string, unknown> | string,
  requestOrigin: string
) {
  const message =
    status === 'success'
      ? `authorization:github:success:${JSON.stringify(payload)}`
      : `authorization:github:error:${JSON.stringify(payload)}`;

  return `<!doctype html>
<html lang="en">
  <head><title>Signing in…</title></head>
  <body>
    <script>
      (function () {
        var ALLOWED = ${scriptJson(allowedOrigins(requestOrigin))};
        if (!window.opener) return;
        function receiveMessage(e) {
          if (ALLOWED.indexOf(e.origin) === -1) return;
          window.opener.postMessage(${scriptJson(message)}, e.origin);
          window.removeEventListener('message', receiveMessage, false);
        }
        window.addEventListener('message', receiveMessage, false);
        window.opener.postMessage('authorizing:github', '*');
      })();
    </script>
  </body>
</html>`;
}

export default async (request: Request) => {
  const clientId = process.env.OAUTH_GITHUB_CLIENT_ID;
  const clientSecret = process.env.OAUTH_GITHUB_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    return new Response('Missing OAUTH_GITHUB_CLIENT_ID/OAUTH_GITHUB_CLIENT_SECRET environment variables', {
      status: 500,
    });
  }

  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const cookieState = request.headers
    .get('cookie')
    ?.split('; ')
    .find((c) => c.startsWith('oauth_state='))
    ?.split('=')[1];

  if (!code || !state || state !== cookieState) {
    return new Response(renderMessagePage('error', 'Invalid or missing OAuth state', url.origin), {
      status: 400,
      headers: { 'Content-Type': 'text/html' },
    });
  }

  const tokenResponse = await fetch('https://github.com/login/oauth/access_token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      client_id: clientId,
      client_secret: clientSecret,
      code,
      redirect_uri: `${url.origin}/callback`,
    }),
  });

  const tokenData = (await tokenResponse.json()) as {
    access_token?: string;
    error_description?: string;
  };

  if (!tokenData.access_token) {
    return new Response(
      renderMessagePage('error', tokenData.error_description ?? 'GitHub token exchange failed', url.origin),
      { status: 400, headers: { 'Content-Type': 'text/html' } }
    );
  }

  return new Response(
    renderMessagePage('success', { token: tokenData.access_token, provider: 'github' }, url.origin),
    {
      status: 200,
      headers: {
        'Content-Type': 'text/html',
        'Set-Cookie': 'oauth_state=; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=0',
      },
    }
  );
};
