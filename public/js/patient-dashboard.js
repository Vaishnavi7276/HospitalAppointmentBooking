async function fetchJSON(url, opts){
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

function formatDate(d){ if (!d) return '-'; return new Date(d).toLocaleString(); }

async function loadPatientAppointments(){
  try{
    const appts = await fetchJSON('/api/patient/appointments');
    const container = document.getElementById('patientAppointments');
    if (!appts.length) { container.innerHTML = '<p>No appointments yet.</p>'; return; }
    container.innerHTML = appts.map(a => `
      <div class="card mb-3">
        <div class="card-body">
          <h5 class="card-title">${a.doctor ? a.doctor.name : 'TBD'} <small class="text-muted">${a.doctor ? a.doctor.specialization : ''}</small></h5>
          <p class="mb-1">${a.disease}</p>
          <p class="mb-1">Status: <strong>${a.status}</strong></p>
          ${a.status === 'accepted' && a.scheduledAt ? `<p>Scheduled: ${formatDate(a.scheduledAt)}</p>` : ''}
        </div>
      </div>
    `).join('');
  }catch(err){ if (err.message === 'Network error') location.href = '/login.html'; else console.error(err); }
}

document.addEventListener('DOMContentLoaded', () => { loadPatientAppointments(); const logout = document.getElementById('logoutBtn'); if (logout) logout.addEventListener('click', async () => { await fetch('/api/logout', { method:'POST' }); location.href = '/'; }); });
