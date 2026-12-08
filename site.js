const navbar = document.getElementById('navbar');
window.addEventListener('scroll', () => navbar?.classList.toggle('scrolled', window.scrollY > 60), { passive: true });

const menu = document.getElementById('mobile-menu');
const menuButton = document.getElementById('burger');
if (menu && menuButton) {
  menuButton.addEventListener('click', () => {
    menu.showModal();
    menuButton.setAttribute('aria-expanded', 'true');
  });
  menu.querySelectorAll('a, #close-menu').forEach(control => {
    control.addEventListener('click', () => menu.close());
  });
  menu.addEventListener('close', () => menuButton.setAttribute('aria-expanded', 'false'));
}

if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  }, { threshold: .05 });
  document.documentElement.classList.add('has-reveal');
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
}

const filters = document.getElementById('actualidad-filters');
if (filters) {
  const items = document.querySelectorAll('.actualidad-item');
  const status = document.querySelector('.filter-count');
  function render(type) {
    let shown = 0;
    for (const item of items) {
      item.hidden = type !== 'todo' && item.dataset.type !== type;
      if (!item.hidden) shown++;
    }
    for (const button of filters.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.contentType === type));
    }
    status.textContent = shown === 1 ? '1 publicación' : `${shown} publicaciones`;
  }

  filters.addEventListener('click', event => {
    const button = event.target.closest('button[data-content-type]');
    if (button) render(button.dataset.contentType);
  });
  filters.hidden = false;
  status.hidden = false;
  render('todo');
}

const form = document.getElementById('contact-form');
if (form) {
  const area = form.elements.area;
  const requestedArea = new URLSearchParams(location.search).get('area');
  if (Array.from(area.options).some(option => option.value === requestedArea)) area.value = requestedArea;

  const button = document.getElementById('submit-btn');
  const status = document.getElementById('form-status');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (button.disabled) return;
    button.disabled = true;
    status.className = '';
    status.textContent = 'Enviando consulta…';

    try {
      const data = new FormData(form);
      data.set('area', area.value ? area.selectedOptions[0].textContent : '');
      const response = await fetch(form.action, {
        method: 'POST', body: data, headers: { Accept: 'application/json' },
      });
      if (!response.ok) throw new Error(`Error al enviar la consulta (${response.status})`);
      status.className = 'success';
      status.textContent = 'Consulta enviada.';
      form.reset();
    } catch {
      status.className = 'error';
      status.textContent = 'No pudimos enviar la consulta. Volvé a intentar o usá los números de WhatsApp publicados en esta página.';
    } finally {
      button.disabled = false;
    }
  });
}
