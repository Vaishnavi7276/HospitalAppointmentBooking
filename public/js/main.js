async function loadFeaturedDoctors(){
  const res = await fetch('/api/doctors');
  const docs = await res.json();
  const container = document.getElementById('doctors-list');
  if (!docs.length) { container.innerHTML = '<p>No doctors yet.</p>'; return; }
  container.innerHTML = docs.map(d => `
    <div class="col-md-4">
      <div class="card card-doctor p-3 h-100 d-flex align-items-center text-center">
        <img src="${d.photo || 'https://via.placeholder.com/150?text=Dr'}" alt="${d.name}" class="doctor-photo mb-3">
        <h5 class="mb-1">${d.name}</h5>
        <p class="mb-1 text-muted small"><strong>${d.specialization}</strong></p>
        <p class="mb-1"><a href="mailto:${d.email}">${d.email}</a></p>
      </div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', function(){
  loadFeaturedDoctors();
});
