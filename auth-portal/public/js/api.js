// Shared helpers for the browser pages.
async function api(url, method = 'GET', body) {
  const response = await fetch(url, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : {},
    body: body ? JSON.stringify(body) : undefined
  });
  const data = await response.json().catch(() => ({}));
  return { ok: response.ok, status: response.status, data };
}

function showMessage(text) {
  document.getElementById('message').textContent = text;
}

async function logout() {
  const result = await api('/api/auth/logout', 'POST');
  if (result.ok) window.location.replace('/login');
  else showMessage('Logout failed. Please try again.');
}
