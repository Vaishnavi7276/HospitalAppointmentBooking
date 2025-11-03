async function fetchEvents(){
  try{
    const res = await fetch('/api/events');
    if (!res.ok) throw new Error('no api');
    return res.json();
  }catch(err){
    // fallback static events
    return [
      { id:1, title:'Free Cardio Camp', category:'cardio', date:'2025-11-12', desc:'Free heart checkups.' },
      { id:2, title:'General Health Camp', category:'general', date:'2025-12-05', desc:'General screening and consultations.' },
      { id:3, title:'Pediatrics Vaccination', category:'pediatrics', date:'2025-11-20', desc:'Child vaccination drive.' }
    ];
  }
}

function renderEvents(list){
  const out = document.getElementById('events-list');
  if (!out) return;
  if (!list.length) { out.innerHTML = '<p>No events match.</p>'; return; }
  out.innerHTML = list.map(e => `
    <div class="col-md-4">
      <div class="card p-3">
        ${e.image ? `<img src="${e.image}" class="img-fluid rounded mb-2" />`:''}
        <h5>${e.title}</h5>
        <p>${e.desc || ''}</p>
        <p><strong>Date:</strong> ${e.date || '-'}</p>
      </div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', async function(){
  const EVENTS = await fetchEvents();
  renderEvents(EVENTS);
  const search = document.getElementById('search');
  const cat = document.getElementById('category');
  function filter(){
    const q = (search && search.value || '').toLowerCase();
    const c = (cat && cat.value) || 'all';
    const filtered = EVENTS.filter(e => (c === 'all' || e.category === c) && (e.title.toLowerCase().includes(q) || (e.desc || '').toLowerCase().includes(q)));
    renderEvents(filtered);
  }
  if (search) search.addEventListener('input', filter);
  if (cat) cat.addEventListener('change', filter);
});
