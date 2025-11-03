async function fetchJSON(url, opts){
  const res = await fetch(url, opts);
  if (!res.ok) throw new Error('Network error');
  return res.json();
}

function formatDate(d){
  if (!d) return '-';
  const dt = new Date(d);
  return dt.toLocaleString();
}

async function loadAdminDashboard(){
  try{
    const [doctors, appointments] = await Promise.all([
      fetchJSON('/api/admin/doctors'),
      fetchJSON('/api/admin/appointments')
    ]);

    document.getElementById('totalDoctors').innerText = doctors.length;
    document.getElementById('totalAppointments').innerText = appointments.length;
    const pending = appointments.filter(a => a.status === 'pending').length;
    document.getElementById('pendingAppointments').innerText = pending;

    const tbody = appointments.map(a => {
      const docName = a.doctor ? a.doctor.name : '—';
      const dept = a.doctor ? a.doctor.specialization : '—';
      return `
        <tr>
          <td>${a.patientName}</td>
          <td>${formatDate(a.scheduledAt || a.createdAt)}</td>
          <td>${docName}</td>
          <td>${dept}</td>
          <td>
            <select data-id='${a._id}' class='form-select form-select-sm appt-status'>
              <option ${a.status==='pending'?'selected':''} value='pending'>Pending</option>
              <option ${a.status==='accepted'?'selected':''} value='accepted'>Accepted</option>
              <option ${a.status==='rejected'?'selected':''} value='rejected'>Rejected</option>
            </select>
          </td>
          <td><button data-id='${a._id}' class='btn btn-sm btn-outline-primary schedule-btn'>Set Now</button></td>
        </tr>
      `;
    }).join('');

    document.getElementById('appointmentsTable').innerHTML = `
      <div class="table-responsive">
        <table class="table table-striped">
          <thead><tr><th>PATIENT</th><th>DATE</th><th>DOCTOR</th><th>DEPARTMENT</th><th>STATUS</th><th>ACTION</th></tr></thead>
          <tbody>${tbody}</tbody>
        </table>
      </div>
    `;

    document.querySelectorAll('.appt-status').forEach(s => s.addEventListener('change', async (e) => {
      const id = e.target.dataset.id;
      const status = e.target.value;
      await fetchJSON('/api/admin/appointments/'+id, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ status }) });
      loadAdminDashboard();
    }));

    document.querySelectorAll('.schedule-btn').forEach(b => b.addEventListener('click', async (e) => {
      const id = e.target.dataset.id;
      // set scheduledAt to now
      await fetchJSON('/api/admin/appointments/'+id, { method:'PUT', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ scheduledAt: new Date().toISOString(), status:'accepted' }) });
      loadAdminDashboard();
    }));

    // render doctors list in the sidebar
    renderDoctors(doctors);

  }catch(err){
    if (err.message === 'Network error') { location.href = '/login.html'; }
    else console.error(err);
  }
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
    loadAdminDashboard();
  }));
}

document.addEventListener('DOMContentLoaded', () => {
  loadAdminDashboard();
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
        loadAdminDashboard();
      }catch(err){
        alert('Error creating doctor');
        console.error(err);
      }
    });
  }

  document.getElementById('logoutBtn').addEventListener('click', async () => { await fetch('/api/logout', { method:'POST' }); location.href = '/'; });
});
