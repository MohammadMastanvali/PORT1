/* =============================================
   MD MASTANVALI PORTFOLIO — script.js
============================================= */

/* === LOADER === */
window.addEventListener('load', () => {
  setTimeout(() => {
    const loader = document.getElementById('loader');
    if (loader) loader.classList.add('hidden');
  }, 2000);
});

/* === THEME TOGGLE === */
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const savedTheme = localStorage.getItem('theme') || 'dark';
document.documentElement.setAttribute('data-theme', savedTheme);
updateThemeIcon(savedTheme);

themeToggle?.addEventListener('click', () => {
  const current = document.documentElement.getAttribute('data-theme');
  const next = current === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  localStorage.setItem('theme', next);
  updateThemeIcon(next);
});

function updateThemeIcon(theme) {
  if (!themeIcon) return;
  themeIcon.className = theme === 'dark' ? 'fas fa-sun' : 'fas fa-moon';
}

/* === HAMBURGER MENU === */
const hamburger = document.getElementById('hamburger');
const navLinks = document.getElementById('navLinks');

hamburger?.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', String(isOpen));
});

navLinks?.querySelectorAll('.nav-link').forEach(link => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    hamburger?.classList.remove('open');
    hamburger?.setAttribute('aria-expanded', 'false');
  });
});

/* === STICKY NAV + ACTIVE LINK === */
const navbar = document.getElementById('navbar');
const sections = document.querySelectorAll('section[id]');
const allNavLinks = document.querySelectorAll('.nav-link');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Scrolled class
  navbar?.classList.toggle('scrolled', scrollY > 20);

  // Back to top
  const backTop = document.getElementById('backTop');
  backTop?.classList.toggle('visible', scrollY > 400);

  // Active nav link
  sections.forEach(section => {
    const top = section.offsetTop - 100;
    const bottom = top + section.offsetHeight;
    if (scrollY >= top && scrollY < bottom) {
      allNavLinks.forEach(link => {
        link.classList.toggle('active', link.getAttribute('href') === `#${section.id}`);
      });
    }
  });
}, { passive: true });

/* === BACK TO TOP === */
document.getElementById('backTop')?.addEventListener('click', () => {
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

/* === TYPING EFFECT === */
const phrases = ['Full Stack Developer', 'Web Developer', 'Problem Solver', 'Tech Enthusiast'];
let phraseIndex = 0, charIndex = 0, deleting = false;
const typingEl = document.getElementById('typingText');

function type() {
  if (!typingEl) return;
  const current = phrases[phraseIndex];
  if (deleting) {
    typingEl.textContent = current.slice(0, --charIndex);
  } else {
    typingEl.textContent = current.slice(0, ++charIndex);
  }
  if (!deleting && charIndex === current.length) {
    setTimeout(() => { deleting = true; type(); }, 2000);
    return;
  }
  if (deleting && charIndex === 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
  }
  setTimeout(type, deleting ? 50 : 100);
}
setTimeout(type, 500);

/* === SCROLL REVEAL === */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, i) => {
    if (entry.isIntersecting) {
      const delay = entry.target.dataset.delay || 0;
      setTimeout(() => entry.target.classList.add('visible'), delay * 150);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

document.querySelectorAll('.reveal').forEach((el, i) => {
  el.dataset.delay = i % 6;
  revealObserver.observe(el);
});

/* === ANIMATED COUNTERS === */
const counterObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      animateCounter(entry.target);
      counterObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.stat-num').forEach(el => counterObserver.observe(el));

function animateCounter(el) {
  const target = parseInt(el.dataset.target);
  const duration = 1800;
  const step = target / (duration / 16);
  let current = 0;
  const timer = setInterval(() => {
    current += step;
    if (current >= target) {
      el.textContent = target + '+';
      clearInterval(timer);
    } else {
      el.textContent = Math.floor(current);
    }
  }, 16);
}

/* === SKILL BARS === */
const skillObserver = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll('.skill-fill').forEach(bar => {
        const w = bar.dataset.width;
        setTimeout(() => { bar.style.width = w + '%'; }, 200);
      });
      skillObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });

document.querySelectorAll('.skill-group').forEach(g => skillObserver.observe(g));

/* === GITHUB PROJECTS === */
async function loadProjects() {
  const grid = document.getElementById('projectsGrid');
  const loading = document.getElementById('projectsLoading');

  try {
    const res = await fetch('https://api.github.com/users/MohammadMastanvali/repos?sort=updated&per_page=9');
    if (!res.ok) throw new Error('GitHub API error');
    const repos = await res.json();

    loading?.remove();

    const filtered = repos.filter(r => !r.fork).slice(0, 9);

    if (filtered.length === 0) {
      grid.innerHTML = renderFallbackProjects();
      return;
    }

    filtered.forEach((repo, i) => {
      const card = document.createElement('div');
      card.className = 'project-card reveal';
      card.style.animationDelay = `${i * 0.1}s`;

      const langs = repo.topics?.length
        ? repo.topics.slice(0, 4)
        : (repo.language ? [repo.language] : ['JavaScript']);

      card.innerHTML = `
        <div class="project-header">
          <i class="fas fa-folder-open project-icon"></i>
          <div class="project-links">
            <a href="${repo.html_url}" target="_blank" rel="noopener" title="GitHub Repository" aria-label="GitHub">
              <i class="fab fa-github"></i>
            </a>
            ${repo.homepage ? `<a href="${repo.homepage}" target="_blank" rel="noopener" title="Live Demo" aria-label="Live Demo"><i class="fas fa-external-link-alt"></i></a>` : ''}
          </div>
        </div>
        <h3 class="project-name">${escapeHtml(formatRepoName(repo.name))}</h3>
        <p class="project-desc">${escapeHtml(repo.description || 'A project by MD MASTANVALI — see the repository for details.')}</p>
        <div class="project-tech">
          ${langs.map(l => `<span>${escapeHtml(l)}</span>`).join('')}
        </div>
        <div class="project-stars">
          <i class="fas fa-star"></i> ${repo.stargazers_count}
          &nbsp;&nbsp;
          <i class="fas fa-code-branch"></i> ${repo.forks_count}
        </div>
      `;

      grid.appendChild(card);
      setTimeout(() => card.classList.add('visible'), (i + 1) * 100);
    });

  } catch (err) {
    if (loading) loading.innerHTML = '<p style="color:var(--text-muted)">Could not load GitHub projects. <a href="https://github.com/MohammadMastanvali" target="_blank">View on GitHub →</a></p>';
  }
}

function formatRepoName(name) {
  return name.replace(/[-_]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
}

function escapeHtml(str) {
  if (!str) return '';
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function renderFallbackProjects() {
  const projects = [
    { name: 'Portfolio Website', desc: 'Personal portfolio built with HTML, CSS, and JavaScript showcasing projects and skills.', tech: ['HTML', 'CSS', 'JavaScript'], link: 'https://github.com/MohammadMastanvali' },
    { name: 'MERN App', desc: 'Full-stack web application using MongoDB, Express, React, and Node.js.', tech: ['React', 'Node.js', 'MongoDB'], link: 'https://github.com/MohammadMastanvali' },
    { name: 'REST API', desc: 'RESTful API built with Express.js and MongoDB with JWT authentication.', tech: ['Express.js', 'MongoDB', 'JWT'], link: 'https://github.com/MohammadMastanvali' },
  ];
  return projects.map(p => `
    <div class="project-card reveal visible">
      <div class="project-header">
        <i class="fas fa-folder-open project-icon"></i>
        <div class="project-links"><a href="${p.link}" target="_blank" rel="noopener"><i class="fab fa-github"></i></a></div>
      </div>
      <h3 class="project-name">${p.name}</h3>
      <p class="project-desc">${p.desc}</p>
      <div class="project-tech">${p.tech.map(t => `<span>${t}</span>`).join('')}</div>
    </div>
  `).join('');
}

loadProjects();

/* === CONTACT FORM === */
const contactForm = document.getElementById('contactForm');
contactForm?.addEventListener('submit', (e) => {
  e.preventDefault();
  const fields = ['name', 'email', 'subject', 'message'];
  let valid = true;

  fields.forEach(field => {
    const input = document.getElementById(field);
    const error = document.getElementById(field + 'Error');
    input?.classList.remove('error');
    if (error) error.textContent = '';

    const value = input?.value.trim();
    if (!value) {
      valid = false;
      input?.classList.add('error');
      if (error) error.textContent = `${capitalize(field)} is required.`;
    } else if (field === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
      valid = false;
      input?.classList.add('error');
      if (error) error.textContent = 'Please enter a valid email address.';
    }
  });

  if (!valid) return;

  const btn = document.getElementById('submitBtn');
  const success = document.getElementById('formSuccess');

  if (btn) { btn.disabled = true; btn.innerHTML = '<i class="fas fa-circle-notch fa-spin"></i> Sending…'; }

  setTimeout(() => {
    if (btn) { btn.disabled = false; btn.innerHTML = '<i class="fas fa-paper-plane"></i> Send Message'; }
    if (success) success.textContent = '✓ Message sent! I\'ll get back to you soon.';
    contactForm.reset();
    setTimeout(() => { if (success) success.textContent = ''; }, 5000);
  }, 1500);
});

function capitalize(str) { return str.charAt(0).toUpperCase() + str.slice(1); }

/* === FOOTER YEAR === */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();
