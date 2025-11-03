const DEPARTMENTS = [
  { id: 'radiology', title: 'Radiology', image: 'https://images.pexels.com/photos/7089017/pexels-photo-7089017.jpeg' },
  { id: 'therapy', title: 'Therapy', image: 'https://images.pexels.com/photos/161477/treatment-finger-keep-hand-161477.jpeg' },
  { id: 'dermatology', title: 'Dermatology', image: 'https://images.pexels.com/photos/3738355/pexels-photo-3738355.jpeg' },
  { id: 'neurology', title: 'Neurology', image: 'https://media.istockphoto.com/id/1623196376/photo/firing-neurons.jpg?s=1024x1024&w=is&k=20&c=SkLP7PUb6pgRjp0xxWZMxZeZ703sMb9FI9pqzHM7xQw=' }
];

function renderDepartments(){
  const container = document.getElementById('departments-list');
  if (!container) return;
  container.innerHTML = DEPARTMENTS.map(d => `
    <div class="col-md-3 col-sm-6">
      <div class="dept-card" style="background-image:url('${d.image}')">
        <div class="dept-label">${d.title}</div>
      </div>
    </div>
  `).join('');
}

document.addEventListener('DOMContentLoaded', renderDepartments);
