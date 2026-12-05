async function loadUsers() {
  const result = await api('/api/admin/users');
  if (result.status === 401) return window.location.replace('/login');
  if (!result.ok) return showMessage(result.data.message || 'Could not load users.');

  const rows = result.data.users.map((user) => {
    const row = document.createElement('tr');
    [user.name, user.email, user.role, new Date(user.createdAt).toLocaleDateString()].forEach((value) => {
      const cell = document.createElement('td');
      cell.textContent = value; // textContent prevents script injection
      row.appendChild(cell);
    });
    return row;
  });
  document.getElementById('userRows').replaceChildren(...rows);
}

document.getElementById('logoutButton').addEventListener('click', logout);
loadUsers();
