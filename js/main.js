/* =========================================
   MAIN JS — Eduardo Ventura Portfolio
   ========================================= */

'use strict';

/* ---- Detect mobile ---- */
const isMobile = () => window.innerWidth < 768 || ('ontouchstart' in window);
if (isMobile()) document.body.classList.add('mobile');

/* ============================
   CUSTOM CURSOR
   ============================ */
const cursor       = document.getElementById('cursor');
const cursorFollow = document.getElementById('cursor-follower');

if (cursor && cursorFollow && !isMobile()) {
  let mx = -100, my = -100;
  let fx = -100, fy = -100;
  let raf;

  document.addEventListener('mousemove', e => {
    mx = e.clientX;
    my = e.clientY;
    cursor.style.left = mx + 'px';
    cursor.style.top  = my + 'px';
  });

  // Smooth follower
  const followCursor = () => {
    fx += (mx - fx) * 0.12;
    fy += (my - fy) * 0.12;
    cursorFollow.style.left = fx + 'px';
    cursorFollow.style.top  = fy + 'px';
    raf = requestAnimationFrame(followCursor);
  };
  raf = requestAnimationFrame(followCursor);

  // Hover state on interactive elements
  const hoverEls = document.querySelectorAll('a, button, .glass-card, .btn, .tool-card');
  hoverEls.forEach(el => {
    el.addEventListener('mouseenter', () => {
      cursor.classList.add('hover');
      cursorFollow.classList.add('hover');
    });
    el.addEventListener('mouseleave', () => {
      cursor.classList.remove('hover');
      cursorFollow.classList.remove('hover');
    });
  });

  document.addEventListener('mouseleave', () => {
    cursor.style.opacity = '0';
    cursorFollow.style.opacity = '0';
  });
  document.addEventListener('mouseenter', () => {
    cursor.style.opacity = '1';
    cursorFollow.style.opacity = '1';
  });
}

/* ============================
   NAVIGATION
   ============================ */
const nav       = document.getElementById('nav');
const hamburger = document.getElementById('hamburger');
const navLinks  = document.getElementById('nav-links');

// Scroll class
window.addEventListener('scroll', () => {
  nav.classList.toggle('scrolled', window.scrollY > 40);
  updateActiveNav();
}, { passive: true });

// Hamburger
if (hamburger && navLinks) {
  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });

  // Close on link click
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });
}

// Active nav link highlight
const sections = document.querySelectorAll('section[id]');

function updateActiveNav() {
  const scrollY = window.scrollY + 100;
  sections.forEach(section => {
    const top    = section.offsetTop;
    const height = section.offsetHeight;
    const id     = section.getAttribute('id');
    const link   = document.querySelector(`.nav__link[href="#${id}"]`);
    if (!link) return;
    if (scrollY >= top && scrollY < top + height) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });
}

/* ============================
   SCROLL REVEAL
   ============================ */
const revealEls = document.querySelectorAll('.reveal-up, .reveal-left, .reveal-right');

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
);

revealEls.forEach(el => revealObserver.observe(el));

/* ============================
   SKILL BARS
   ============================ */
const skillItems = document.querySelectorAll('.skill-item');

const skillObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const container = entry.target.closest('.skills__category');
      const items = container ? container.querySelectorAll('.skill-item') : [entry.target];

      items.forEach((item, i) => {
        const level = item.dataset.level || 80;
        const fill = item.querySelector('.skill-fill');
        if (!fill || fill.dataset.animated) return;
        fill.dataset.animated = 'true';
        fill.style.setProperty('--skill-delay', `${i * 0.06}s`);

        setTimeout(() => {
          fill.style.width = level + '%';
        }, i * 60);
      });

      skillObserver.unobserve(entry.target);
    });
  },
  { threshold: 0.3 }
);

skillItems.forEach(item => skillObserver.observe(item));

/* ============================
   HERO CANVAS PARTICLES
   ============================ */
const canvas = document.getElementById('hero-canvas');

if (canvas) {
  const ctx = canvas.getContext('2d');
  let particles = [];
  let W, H;

  const resize = () => {
    W = canvas.width  = window.innerWidth;
    H = canvas.height = window.innerHeight;
  };
  resize();
  window.addEventListener('resize', resize, { passive: true });

  class Particle {
    constructor() { this.reset(true); }

    reset(randomY = false) {
      this.x    = Math.random() * W;
      this.y    = randomY ? Math.random() * H : H + 10;
      this.vy   = -(0.2 + Math.random() * 0.5);
      this.vx   = (Math.random() - 0.5) * 0.2;
      this.size = 0.5 + Math.random() * 1.5;
      this.life = 0;
      this.maxLife = 200 + Math.random() * 400;
      this.color = Math.random() > 0.5 ? '0, 229, 255' : '168, 85, 247';
    }

    update() {
      this.x += this.vx;
      this.y += this.vy;
      this.life++;
      if (this.y < -10 || this.life > this.maxLife) this.reset();
    }

    draw() {
      const alpha = Math.min(
        this.life / 60,
        (this.maxLife - this.life) / 60,
        0.6
      );
      ctx.beginPath();
      ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${this.color}, ${alpha})`;
      ctx.fill();
    }
  }

  // Init particles
  const COUNT = Math.min(80, Math.floor(W * H / 15000));
  for (let i = 0; i < COUNT; i++) particles.push(new Particle());

  // Draw grid lines
  const drawGrid = () => {
    ctx.strokeStyle = 'rgba(0, 229, 255, 0.03)';
    ctx.lineWidth = 1;
    const spacing = 80;
    for (let x = 0; x < W; x += spacing) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, H);
      ctx.stroke();
    }
    for (let y = 0; y < H; y += spacing) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(W, y);
      ctx.stroke();
    }
  };

  const animate = () => {
    ctx.clearRect(0, 0, W, H);
    drawGrid();
    particles.forEach(p => { p.update(); p.draw(); });
    requestAnimationFrame(animate);
  };
  animate();
}

/* ============================
   SMOOTH ANCHOR SCROLLING
   ============================ */
document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', e => {
    const href = link.getAttribute('href');
    if (href === '#') return;
    const target = document.querySelector(href);
    if (!target) return;
    e.preventDefault();
    const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-h') || 72);
    const top = target.offsetTop - navHeight;
    window.scrollTo({ top, behavior: 'smooth' });
  });
});

/* ============================
   CONTACT FORM
   ============================ */
const form = document.getElementById('contact-form');

if (form) {
  form.addEventListener('submit', e => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const original = btn.innerHTML;

    btn.innerHTML = 'Sending... <svg width="16" height="16" viewBox="0 0 16 16"><circle cx="8" cy="8" r="6" stroke="currentColor" stroke-width="1.5" fill="none" stroke-dasharray="30" stroke-dashoffset="30" style="animation: none"/></svg>';
    btn.disabled = true;

    // Simulate send (replace with real endpoint)
    setTimeout(() => {
      btn.innerHTML = 'Message sent! ✓';
      btn.style.background = 'linear-gradient(135deg, #22c55e, #16a34a)';
      form.reset();

      setTimeout(() => {
        btn.innerHTML = original;
        btn.style.background = '';
        btn.disabled = false;
      }, 3000);
    }, 1200);
  });
}

/* ============================
   CASE CARD TILT (subtle)
   ============================ */
if (!isMobile()) {
  document.querySelectorAll('.case-card, .project-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width  - 0.5;
      const y = (e.clientY - rect.top)  / rect.height - 0.5;
      card.style.transform = `translateY(-6px) rotateX(${-y * 4}deg) rotateY(${x * 4}deg)`;
    });

    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
    });
  });
}

/* ============================
   AVAILABILITY DOT TOOLTIP
   ============================ */
const dotEl = document.querySelector('.availability-dot');
if (dotEl) {
  dotEl.title = 'Available for remote opportunities';
}

/* ============================
   PRELOADER (optional fade)
   ============================ */
window.addEventListener('load', () => {
  document.body.style.opacity = '0';
  document.body.style.transition = 'opacity 0.4s ease';
  requestAnimationFrame(() => {
    document.body.style.opacity = '1';
  });
});
