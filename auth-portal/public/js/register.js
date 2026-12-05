document.getElementById('registerForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const form = event.target;
  const result = await api('/api/auth/register', 'POST', Object.fromEntries(new FormData(form)));
  showMessage(result.data.message || 'Something went wrong.');
  if (result.ok) form.reset();
});
