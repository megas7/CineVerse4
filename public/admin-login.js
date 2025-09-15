async function getCsrfToken() {
  const res = await fetch('/api/csrf-token');
  const data = await res.json();
  return data.csrfToken;
}

document.getElementById('loginForm').addEventListener('submit', async e => {
  e.preventDefault();
  const username = document.getElementById('username').value;
  const password = document.getElementById('password').value;
  const token = await getCsrfToken();
  const res = await fetch('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'CSRF-Token': token },
    body: JSON.stringify({ username, password })
  });
  if (res.ok) {
    window.location = '/admin';
  } else {
    const data = await res.json().catch(() => ({ error: 'Login failed' }));
    document.getElementById('error').textContent = data.error || 'Login failed';
  }
});
