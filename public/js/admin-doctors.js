async function fetchJSON(url, opts){
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

async function loadDoctors(){
  try{
    const docs = await fetchJSON('/api/admin/doctors');
    renderDoctors(docs);
  }catch(err){ if (err.message === 'Network error') location.href = '/login.html'; else console.error(err); }
}

function renderDoctors(doctors){
  const container = document.getElementById('doctorsTable');
  if (!container) return;
  if (!doctors.length) { container.innerHTML = '<p>No doctors yet.</p>'; return; }
  const rows = doctors.map(d => `
    <div class="d-flex align-items-center justify-content-between mb-2">
      <div>
        <strong>${d.name}</strong><br>
        <small class="text-muted">${d.specialization} • ${d.email}</small>
      </div>
      <div>
        <button data-id='${d._id}' class='btn btn-sm btn-outline-danger del-doc'>Delete</button>
      </div>
    </div>
  `).join('');
  container.innerHTML = rows;
  container.querySelectorAll('.del-doc').forEach(b => b.addEventListener('click', async (e) => {
    const id = e.target.dataset.id;
    if (!confirm('Delete this doctor?')) return;
    await fetchJSON('/api/admin/doctors/'+id, { method:'DELETE' });
    loadDoctors();
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  loadDoctors();
  const form = document.getElementById('addDoctorForm');
  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const name = document.getElementById('dName').value.trim();
      const specialization = document.getElementById('dSpec').value.trim();
      const email = document.getElementById('dEmail').value.trim();
      const password = document.getElementById('dPass').value;
      const photo = document.getElementById('dPhoto').value.trim();
      if (!name || !specialization || !email || !password) { alert('Please fill all required fields'); return; }
      try{
        await fetchJSON('/api/admin/doctors', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ name, specialization, email, password, photo }) });
        form.reset();
        loadDoctors();
      }catch(err){ alert('Error creating doctor'); console.error(err); }
    });
  }

  const logout = document.getElementById('logoutBtn');
  if (logout) logout.addEventListener('click', async () => { await fetch('/api/logout', { method:'POST' }); location.href = '/'; });
});
