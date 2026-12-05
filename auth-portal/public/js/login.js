document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const result = await api('/api/auth/login', 'POST', Object.fromEntries(new FormData(event.target)));
  if (result.ok) window.location.assign('/dashboard');
  else showMessage(result.data.message || 'Something went wrong.');
});
