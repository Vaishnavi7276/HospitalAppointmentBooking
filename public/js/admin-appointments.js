async function fetchJSON(url, opts){
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

function formatDate(d){ if (!d) return '-'; return new Date(d).toLocaleString(); }

async function loadAppointments(){
  try{
    const appts = await fetchJSON('/api/admin/appointments');
    renderAppointments(appts);
  }catch(err){ if (err.message === 'Network error') location.href = '/login.html'; else console.error(err); }
}

function getStatusBadge(status) {
  const colors = {
    pending: 'bg-warning',
    accepted: 'bg-success',
    rejected: 'bg-danger'
  };
  return `<span class="badge ${colors[status]}">${status.charAt(0).toUpperCase() + status.slice(1)}</span>`;
}

function renderAppointments(appts){
  const container = document.getElementById('appointmentsTable');
  if (!container) return;
  
  if (!appts.length) { 
    container.innerHTML = `
      <div class="text-center py-5">
        <i class="bi bi-calendar2-x h1 text-muted"></i>
        <p class="text-muted mt-2">No appointments yet</p>
      </div>
    `; 
    return; 
  }
  
  const tbody = appts.map(a => `
    <tr>
      <td>
        <div class="d-flex flex-column">
          <strong>${a.patientName}</strong>
          <small class="text-muted">${a.email}</small>
        </div>
      </td>
      <td>${formatDate(a.scheduledAt || a.createdAt)}</td>
      <td>
        <div class="d-flex flex-column">
          ${a.doctor ? `
            <strong>${a.doctor.name}</strong>
            <small class="text-muted">${a.doctor.specialization}</small>
          ` : '—'}
        </div>
      </td>
      <td class="text-center">${getStatusBadge(a.status)}</td>
    </tr>
  `).join('');

  container.innerHTML = `
    <div class="table-responsive">
      <table class="table table-hover align-middle">
        <thead class="table-light">
          <tr>
            <th>PATIENT</th>
            <th>DATE</th>
            <th>DOCTOR</th>
            <th class="text-center">STATUS</th>
          </tr>
        </thead>
        <tbody>${tbody}</tbody>
      </table>
    </div>
  `;
}

document.addEventListener('DOMContentLoaded', () => { loadAppointments(); const logout = document.getElementById('logoutBtn'); if (logout) logout.addEventListener('click', async () => { await fetch('/api/logout', { method:'POST' }); location.href = '/'; }); });
