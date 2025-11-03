async function fetchJSON(url, opts){
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

async function loadAdminEvents(){
  try{
    const ev = await fetchJSON('/api/events');
    renderAdminEvents(ev);
  }catch(err){ if (err.message === 'Network error') location.href = '/login.html'; else console.error(err); }
}

function renderAdminEvents(list){
  const c = document.getElementById('eventsAdminList');
  if (!c) return;
  if (!list.length) { c.innerHTML = '<p>No events yet.</p>'; return; }
  c.innerHTML = list.map(e => `
    <div class="d-flex align-items-start justify-content-between mb-2">
      <div>
        <strong>${e.title}</strong><br>
        <small class="text-muted">${e.category || ''} • ${e.date || ''}</small>
        <div>${e.desc || ''}</div>
      </div>
      <div>
        <button data-id='${e._id}' class='btn btn-sm btn-outline-danger del-event'>Delete</button>
      </div>
    </div>
  `).join('');
  c.querySelectorAll('.del-event').forEach(b => b.addEventListener('click', async (e) => {
    if (!confirm('Delete this event?')) return;
    await fetchJSON('/api/admin/events/'+e.target.dataset.id, { method:'DELETE' });
    loadAdminEvents();
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  loadAdminEvents();
  const form = document.getElementById('addEventForm');
  if (form) form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('eTitle').value.trim();
    const category = document.getElementById('eCategory').value.trim();
    const date = document.getElementById('eDate').value.trim();
    const image = document.getElementById('eImage').value.trim();
    const desc = document.getElementById('eDesc').value.trim();
    if (!title) { alert('Title required'); return; }
    try{
      await fetchJSON('/api/admin/events', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ title, category, date, desc, image }) });
      form.reset();
      loadAdminEvents();
    }catch(err){ alert('Error adding event'); console.error(err); }
  });
  const logout = document.getElementById('logoutBtn'); if (logout) logout.addEventListener('click', async () => { await fetch('/api/logout', { method:'POST' }); location.href = '/'; });
});
