document.addEventListener('DOMContentLoaded', async function(){
  const who = await fetch('/api/whoami').then(r=>r.json()).catch(()=>({role:null}));
  const sel = document.getElementById('doctorSelect');
  const res = await fetch('/api/doctors');
  const docs = await res.json();
  sel.innerHTML = '<option value="">Choose a doctor</option>' + docs.map(d => `<option value="${d._id}">${d.name} — ${d.specialization}</option>`).join('');

  const resultEl = document.getElementById('result');
  if (who.role !== 'patient'){
    // hide form and prompt login/signup
    document.getElementById('regForm').style.display = 'none';
    resultEl.innerHTML = `<div class="alert alert-info">Please <a href="/login.html">login or sign up as a patient</a> before booking an appointment.</div>`;
    return;
  }

  // logged in patient: prefill info
  const p = await fetch('/api/patient/me').then(r=>r.json()).catch(()=>null);
  if (p){
    document.getElementById('patientName').value = p.name || '';
    document.getElementById('email').value = p.email || '';
    document.getElementById('mobile').value = p.mobile || '';
  }

  document.getElementById('regForm').addEventListener('submit', async function(e){
    e.preventDefault();
    const disease = document.getElementById('disease').value.trim();
    const doctorId = document.getElementById('doctorSelect').value;
    if (!disease || !doctorId) { alert('Please fill disease and choose a doctor.'); return; }
    const r = await fetch('/api/appointments', { method: 'POST', headers: {'Content-Type':'application/json'}, body: JSON.stringify({ disease, doctorId }) });
    const j = await r.json();
    if (j.ok) {
      resultEl.innerHTML = `<div class="alert alert-success">Appointment requested. Status: <strong>${j.appointment.status}</strong>. You will be notified once doctor confirms.</div>`;
      document.getElementById('regForm').reset();
    } else {
      resultEl.innerHTML = `<div class="alert alert-danger">${j.error || 'Error'}</div>`;
    }
  });
});
