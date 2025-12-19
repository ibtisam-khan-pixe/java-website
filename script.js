// script.js — interactive behaviors for the portfolio

document.addEventListener('DOMContentLoaded', () => {
  // Menu toggle
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('nav');
  function toggleMenu() {
    if (!nav || !toggle) return;
    nav.classList.toggle('open');
    const expanded = nav.classList.contains('open');
    toggle.setAttribute('aria-expanded', expanded);
  }
  if (toggle) toggle.addEventListener('click', toggleMenu);

  // Smooth scrolling for in-page links
  document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', (e) => {
      const href = a.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        // Move focus for accessibility
        target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      }
    });
  });

  // Project filter (requires projects to have data-category attributes)
  const projectsSection = document.getElementById('projects');
  const projects = Array.from(document.querySelectorAll('.project'));
  if (projects.length) {
    const categories = new Set();
    projects.forEach(p => {
      const cat = p.dataset.category;
      if (cat) {
        cat.split(',').map(s => s.trim()).forEach(c => { if (c) categories.add(c); });
      }
    });
    if (categories.size) {
      const wrapper = document.createElement('div');
      wrapper.className = 'project-filter';
      const select = document.createElement('select');
      select.innerHTML = '<option value="">All projects</option>' + [...categories].map(c => `<option value="${c}">${c}</option>`).join('');
      select.addEventListener('change', () => {
        filterProjects(select.value);
        // clear active state on buttons when select changes
        document.querySelectorAll('.project-filters .demo-button').forEach(b => b.classList.remove('active'));
        const allBtn = document.querySelector('.project-filters .demo-button[data-filter=""]');
        if (allBtn) allBtn.classList.add('active');
      });
      wrapper.appendChild(select);
      projectsSection.insertBefore(wrapper, projectsSection.querySelector('h2').nextSibling);
    }
  }

  function filterProjects(category) {
    projects.forEach(p => {
      const cats = (p.dataset.category || '').split(',').map(s => s.trim()).filter(Boolean);
      const hide = category && !cats.includes(category);
      p.style.display = hide ? 'none' : '';
    });
  }
  // Expose function for console/testing
  window.filterProjects = filterProjects;

  // Demo controls: Toggle nav and quick project filter buttons
  const demoToggle = document.getElementById('demo-toggle-nav');
  if (demoToggle) demoToggle.addEventListener('click', () => toggleMenu());

  document.querySelectorAll('.project-filters .demo-button').forEach(btn => {
    btn.addEventListener('click', () => {
      const cat = btn.dataset.filter || '';
      filterProjects(cat);
      document.querySelectorAll('.project-filters .demo-button').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      // sync select if present
      const sel = document.querySelector('.project-filter select');
      if (sel) sel.value = cat;
    });
  });

  // Lightbox modal for project images
  const images = Array.from(document.querySelectorAll('.project img'));
  if (images.length) {
    const modal = document.createElement('div');
    modal.className = 'lightbox';
    modal.style.cssText = 'position:fixed;inset:0;display:none;align-items:center;justify-content:center;background:rgba(0,0,0,0.7);z-index:9999;padding:1rem';

    const imgWrap = document.createElement('div');
    imgWrap.style.cssText = 'max-width:90%;max-height:90%;background:#fff;padding:0.5rem;border-radius:8px;overflow:auto';

    const bigImg = document.createElement('img');
    bigImg.style.maxWidth = '100%';
    bigImg.style.height = 'auto';

    const caption = document.createElement('div');
    caption.style.cssText = 'margin-top:0.5rem;color:#222;font-size:0.95rem';

    imgWrap.appendChild(bigImg);
    imgWrap.appendChild(caption);
    modal.appendChild(imgWrap);
    document.body.appendChild(modal);

    function openLightbox(src, alt) {
      bigImg.src = src;
      caption.textContent = alt || '';
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
      bigImg.focus();
    }
    function closeLightbox(){
      modal.style.display = 'none';
      document.body.style.overflow = '';
    }

    images.forEach(img => {
      img.style.cursor = 'zoom-in';
      img.addEventListener('click', () => openLightbox(img.src, img.alt));
    });

    modal.addEventListener('click', (e) => { if (e.target === modal) closeLightbox(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeLightbox(); });
  }

  // Contact form validation with live feedback
  const form = document.querySelector('form[aria-label="Contact form"]');
  if (form) {
    const name = form.querySelector('#name');
    const email = form.querySelector('#email');
    const message = form.querySelector('#message');

    function validateEmail(value) {
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
    }

    function showError(field, msg) {
      let err = field.parentElement.querySelector('.field-error');
      field.setAttribute('aria-invalid', 'true');
      if (!err) {
        err = document.createElement('div');
        err.className = 'field-error small';
        err.setAttribute('aria-live', 'polite');
        field.parentElement.appendChild(err);
      }
      err.textContent = msg;
    }
    function clearError(field) {
      const err = field.parentElement.querySelector('.field-error');
      if (err) err.remove();
      field.removeAttribute('aria-invalid');
    }

    function validateField(field){
      clearError(field);
      if (!field.value.trim()) {
        showError(field, 'This field is required');
        return false;
      }
      if (field === email && !validateEmail(field.value.trim())) {
        showError(field, 'Please enter a valid email');
        return false;
      }
      return true;
    }

    [name, email, message].forEach(f => {
      if (!f) return;
      f.addEventListener('input', () => validateField(f));
    });

    form.addEventListener('submit', (e) => {
      const ok = [name, email, message].map(f => validateField(f)).every(Boolean);
      if (!ok) {
        e.preventDefault();
      } else {
        // For demo: prevent actual submission and show success message
        e.preventDefault();
        const success = document.createElement('div');
        success.className = 'small';
        success.textContent = 'Thanks — your message is ready to be sent.';
        form.appendChild(success);
        form.reset();
      }
    });
  }

});