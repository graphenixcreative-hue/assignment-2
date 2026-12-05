async function loadProfile() {
  const result = await api('/api/me');
  if (result.status === 401) return window.location.replace('/login');
  if (!result.ok) return showMessage('Could not load your profile.');

  const { user } = result.data;
  document.getElementById('name').textContent = user.name;
  document.getElementById('email').textContent = user.email;
  document.getElementById('role').textContent = user.role;
  document.getElementById('createdAt').textContent = new Date(user.createdAt).toLocaleString();
  document.getElementById('adminLink').hidden = user.role !== 'admin';
}

document.getElementById('logoutButton').addEventListener('click', logout);
loadProfile();
