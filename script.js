/**
 * ============================================
 * PROFESSIONAL PORTFOLIO - ADVANCED JAVASCRIPT
 * Modular, Performant, Production-Ready
 * ============================================
 */

'use strict';

// ============================================
// CONFIGURATION & CONSTANTS
// ============================================
const CONFIG = {
  particleCount: 50,
  particleSpeed: 0.5,
  cursorEnabled: window.innerWidth >= 1024,
  enablePerformanceMonitor: false, // Set to true for dev
  animationDuration: 800,
  debounceDelay: 10,
};

// ============================================
// UTILITY FUNCTIONS
// ============================================
const Utils = {
  // Debounce function for performance
  debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
      const later = () => {
        clearTimeout(timeout);
        func(...args);
      };
      clearTimeout(timeout);
      timeout = setTimeout(later, wait);
    };
  },

  // Throttle function
  throttle(func, limit) {
    let inThrottle;
    return function(...args) {
      if (!inThrottle) {
        func.apply(this, args);
        inThrottle = true;
        setTimeout(() => inThrottle = false, limit);
      }
    };
  },

  // Check if element is in viewport
  isInViewport(element, offset = 0) {
    const rect = element.getBoundingClientRect();
    return (
      rect.top >= -offset &&
      rect.left >= -offset &&
      rect.bottom <= (window.innerHeight || document.documentElement.clientHeight) + offset &&
      rect.right <= (window.innerWidth || document.documentElement.clientWidth) + offset
    );
  },

  // Smooth scroll to element
  scrollToElement(element, offset = 80) {
    if (!element) return;
    const elementPosition = element.getBoundingClientRect().top;
    const offsetPosition = elementPosition + window.pageYOffset - offset;
    window.scrollTo({
      top: offsetPosition,
      behavior: 'smooth'
    });
  },
};

// ============================================
// LOADING SCREEN MANAGER
// ============================================
const LoadingManager = {
  loader: null,
  progressBar: null,

  init() {
    this.loader = document.getElementById('loader');
    this.progressBar = document.querySelector('.loader-bar');
    if (!this.loader) return;

    // Simulate loading progress
    this.animateProgress();
    
    // Hide loader when page is loaded
    window.addEventListener('load', () => {
      setTimeout(() => this.hide(), 500);
    });

    // Fallback: hide after max time
    setTimeout(() => this.hide(), 3000);
  },

  animateProgress() {
    if (!this.progressBar) return;
    let progress = 0;
    const interval = setInterval(() => {
      progress += Math.random() * 15;
      if (progress >= 100) {
        progress = 100;
        clearInterval(interval);
      }
      this.progressBar.style.width = progress + '%';
    }, 100);
  },

  hide() {
    if (this.loader) {
      this.loader.classList.add('hidden');
      document.body.classList.add('loaded');
      setTimeout(() => {
        if (this.loader) {
          this.loader.style.display = 'none';
        }
      }, 500);
    }
  },
};

// ============================================
// PARTICLE SYSTEM
// ============================================
const ParticleSystem = {
  canvas: null,
  ctx: null,
  particles: [],
  animationId: null,

  init() {
    this.canvas = document.getElementById('particles');
    if (!this.canvas) return;

    this.ctx = this.canvas.getContext('2d');
    this.resize();
    this.createParticles();
    this.animate();

    window.addEventListener('resize', Utils.debounce(() => this.resize(), 250));
  },

  resize() {
    if (!this.canvas) return;
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  },

  createParticles() {
    this.particles = [];
    for (let i = 0; i < CONFIG.particleCount; i++) {
      this.particles.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        radius: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * CONFIG.particleSpeed,
        speedY: (Math.random() - 0.5) * CONFIG.particleSpeed,
        opacity: Math.random() * 0.5 + 0.2,
      });
    }
  },

  animate() {
    if (!this.ctx || !this.canvas) return;

    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    this.particles.forEach((particle, index) => {
      // Update position
      particle.x += particle.speedX;
      particle.y += particle.speedY;

      // Wrap around edges
      if (particle.x < 0) particle.x = this.canvas.width;
      if (particle.x > this.canvas.width) particle.x = 0;
      if (particle.y < 0) particle.y = this.canvas.height;
      if (particle.y > this.canvas.height) particle.y = 0;

      // Draw particle
      this.ctx.beginPath();
      this.ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      this.ctx.fillStyle = `rgba(0, 0, 0, ${particle.opacity})`;
      this.ctx.fill();

      // Draw connections
      this.particles.slice(index + 1).forEach(otherParticle => {
        const dx = particle.x - otherParticle.x;
        const dy = particle.y - otherParticle.y;
        const distance = Math.sqrt(dx * dx + dy * dy);

        if (distance < 150) {
          this.ctx.beginPath();
          this.ctx.moveTo(particle.x, particle.y);
          this.ctx.lineTo(otherParticle.x, otherParticle.y);
          this.ctx.strokeStyle = `rgba(0, 0, 0, ${0.1 * (1 - distance / 150)})`;
          this.ctx.lineWidth = 1;
          this.ctx.stroke();
        }
      });
    });

    this.animationId = requestAnimationFrame(() => this.animate());
  },

  destroy() {
    if (this.animationId) {
      cancelAnimationFrame(this.animationId);
    }
  },
};

// Custom cursor removed - using default browser cursor

// ============================================
// SCROLL MANAGER
// ============================================
const ScrollManager = {
  scrollProgress: null,
  siteHeader: null,
  scrollToTopBtn: null,

  init() {
    this.scrollProgress = document.querySelector('.scroll-progress');
    this.siteHeader = document.querySelector('.site-header');
    this.scrollToTopBtn = document.getElementById('scrollToTop');

    window.addEventListener('scroll', Utils.throttle(() => this.onScroll(), CONFIG.debounceDelay));
    
    if (this.scrollToTopBtn) {
      this.scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    // Update active nav link on scroll
    this.updateActiveNav();
  },

  onScroll() {
    this.updateScrollProgress();
    this.updateHeader();
    this.updateScrollToTop();
  },

  updateScrollProgress() {
    if (!this.scrollProgress) return;
    const windowHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const scrolled = (window.scrollY / windowHeight) * 100;
    this.scrollProgress.style.width = Math.min(scrolled, 100) + '%';
  },

  updateHeader() {
    if (!this.siteHeader) return;
    if (window.scrollY > 100) {
      this.siteHeader.classList.add('scrolled');
    } else {
      this.siteHeader.classList.remove('scrolled');
    }
  },

  updateScrollToTop() {
    if (!this.scrollToTopBtn) return;
    if (window.scrollY > 300) {
      this.scrollToTopBtn.classList.add('visible');
      this.scrollToTopBtn.style.display = 'flex';
    } else {
      this.scrollToTopBtn.classList.remove('visible');
    }
  },

  updateActiveNav() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link[data-nav]');

    window.addEventListener('scroll', Utils.throttle(() => {
      let current = '';
      sections.forEach(section => {
        const sectionTop = section.offsetTop;
        const sectionHeight = section.clientHeight;
        if (window.scrollY >= sectionTop - 200) {
          current = section.getAttribute('id');
        }
      });

      navLinks.forEach(link => {
        link.classList.remove('active');
        if (link.getAttribute('data-nav') === current) {
          link.classList.add('active');
        }
      });
    }, 100));
  },
};

// ============================================
// ANIMATION MANAGER
// ============================================
const AnimationManager = {
  observer: null,

  init() {
    const options = {
      threshold: 0.1,
      rootMargin: '0px 0px -100px 0px'
    };

    this.observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('active');
          this.observer.unobserve(entry.target);
        }
      });
    }, options);

    // Observe elements
    document.querySelectorAll('.section, .skill-card, .project-card, .cert').forEach(el => {
      el.classList.add('reveal');
      this.observer.observe(el);
    });

    // Initialize project cards
    document.querySelectorAll('.project-card').forEach((card, index) => {
      setTimeout(() => card.classList.add('visible'), index * 150);
    });
  },

  animateCounter(element, target, duration = 2000) {
    if (!element) return;
    let start = 0;
    const increment = target / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= target) {
        element.textContent = target + '+';
        clearInterval(timer);
      } else {
        element.textContent = Math.floor(start) + '+';
      }
    }, 16);
  },

  initCounters() {
    const statNumbers = document.querySelectorAll('.stat-number[data-target]');
    const statsObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.getAttribute('data-target'));
          this.animateCounter(entry.target, target);
          statsObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });

    statNumbers.forEach(stat => statsObserver.observe(stat));
  },
};

// ============================================
// THEME MANAGER
// ============================================
const ThemeManager = {
  themeToggle: null,
  body: document.body,

  init() {
    this.themeToggle = document.querySelector('.theme-toggle');
    if (!this.themeToggle) return;

    this.loadTheme();
    this.themeToggle.addEventListener('click', () => this.toggle());
  },

  loadTheme() {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      this.body.classList.add('dark');
    }
    this.updateToggleText();
  },

  toggle() {
    this.body.classList.toggle('dark');
    const theme = this.body.classList.contains('dark') ? 'dark' : 'light';
    localStorage.setItem('theme', theme);
    this.updateToggleText();
  },

  updateToggleText() {
    if (this.themeToggle) {
      this.themeToggle.textContent = this.body.classList.contains('dark') ? '☀️' : '🌙';
    }
  },
};

// ============================================
// MODAL MANAGER
// ============================================
const ModalManager = {
  modal: null,
  modalTitle: null,
  modalBody: null,
  closeBtn: null,

  init() {
    this.modal = document.getElementById('modal');
    this.modalTitle = document.getElementById('modalTitle');
    this.modalBody = document.getElementById('modalBody');
    this.closeBtn = document.getElementById('closeModal');

    if (!this.modal) return;

    // Open modal buttons
    document.querySelectorAll('.project-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const title = e.currentTarget.dataset.title || 'Project';
        const card = e.currentTarget.closest('.project-card');
        const description = card?.querySelector('.project-description')?.textContent || '';
        this.open(title, description);
      });
    });

    // Close modal
    if (this.closeBtn) {
      this.closeBtn.addEventListener('click', () => this.close());
    }

    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal || e.target.classList.contains('modal-backdrop')) {
        this.close();
      }
    });

    // Keyboard navigation
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && this.modal?.getAttribute('aria-hidden') === 'false') {
        this.close();
      }
    });
  },

  open(title, description) {
    if (this.modalTitle) this.modalTitle.textContent = title;
    if (this.modalBody) {
      this.modalBody.innerHTML = `<p>${description || title + ' — Full case study coming soon. This project showcases modern web development techniques and best practices.'}</p>`;
    }
    if (this.modal) {
      this.modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
  },

  close() {
    if (this.modal) {
      this.modal.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }
  },
};

// ============================================
// PROJECT FILTER MANAGER
// ============================================
const FilterManager = {
  filters: null,
  projects: null,

  init() {
    this.filters = document.querySelectorAll('.filter');
    this.projects = document.querySelectorAll('.project-card');

    if (!this.filters.length || !this.projects.length) return;

    this.filters.forEach(filter => {
      filter.addEventListener('click', () => this.handleFilter(filter));
    });
  },

  handleFilter(activeFilter) {
    // Update active state
    this.filters.forEach(f => f.classList.remove('active'));
    activeFilter.classList.add('active');

    const selectedFilter = activeFilter.dataset.filter;

    // Filter projects with animation
    this.projects.forEach((project, index) => {
      if (selectedFilter === '*') {
        setTimeout(() => {
          project.style.display = 'block';
          project.classList.add('visible');
        }, index * 100);
      } else {
        const categories = project.dataset.cats.split(' ');
        if (categories.includes(selectedFilter)) {
          setTimeout(() => {
            project.style.display = 'block';
            project.classList.add('visible');
          }, index * 100);
        } else {
          project.classList.remove('visible');
          setTimeout(() => {
            project.style.display = 'none';
          }, 300);
        }
      }
    });
  },
};

// ============================================
// MOBILE MENU MANAGER
// ============================================
const MobileMenuManager = {
  toggle: null,
  nav: null,

  init() {
    this.toggle = document.getElementById('mobileMenuToggle');
    this.nav = document.getElementById('mainNav');

    if (!this.toggle || !this.nav) return;

    this.toggle.addEventListener('click', () => this.handleToggle());
    
    // Close on nav link click
    this.nav.querySelectorAll('.nav-link').forEach(link => {
      link.addEventListener('click', () => this.close());
    });
  },

  handleToggle() {
    const isExpanded = this.toggle.getAttribute('aria-expanded') === 'true';
    this.toggle.setAttribute('aria-expanded', !isExpanded);
    this.nav.classList.toggle('mobile-open');
  },

  close() {
    this.toggle.setAttribute('aria-expanded', 'false');
    this.nav.classList.remove('mobile-open');
  },
};

// ============================================
// SMOOTH SCROLL MANAGER
// ============================================
const SmoothScrollManager = {
  init() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
      anchor.addEventListener('click', function(e) {
        e.preventDefault();
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
          Utils.scrollToElement(target, 80);
        }
      });
    });
  },
};

// ============================================
// CERTIFICATE CAROUSEL MANAGER
// ============================================
const CarouselManager = {
  carousel: null,
  isScrolling: false,
  scrollDirection: 1,

  init() {
    this.carousel = document.getElementById('certCarousel');
    if (!this.carousel) return;

    // Pause on hover
    this.carousel.addEventListener('mouseenter', () => {
      this.isScrolling = false;
    });

    this.carousel.addEventListener('mouseleave', () => {
      this.isScrolling = true;
      this.startAutoScroll();
    });

    this.startAutoScroll();
  },

  startAutoScroll() {
    if (!this.carousel) return;
    
    const scroll = () => {
      if (!this.isScrolling) return;
      
      const maxScroll = this.carousel.scrollWidth - this.carousel.clientWidth;
      const currentScroll = this.carousel.scrollLeft;

      if (currentScroll >= maxScroll - 10) {
        this.scrollDirection = -1;
      } else if (currentScroll <= 10) {
        this.scrollDirection = 1;
      }

      this.carousel.scrollBy({
        left: this.scrollDirection * 2,
        behavior: 'smooth'
      });

      requestAnimationFrame(scroll);
    };

    this.isScrolling = true;
    scroll();
  },
};

// ============================================
// PERFORMANCE MONITOR (Dev Only)
// ============================================
const PerformanceMonitor = {
  monitor: null,

  init() {
    if (!CONFIG.enablePerformanceMonitor) return;

    this.monitor = document.getElementById('perfMonitor');
    if (!this.monitor) return;

    this.monitor.style.display = 'block';
    this.startMonitoring();
  },

  startMonitoring() {
    setInterval(() => {
      if (performance.memory) {
        const memory = (performance.memory.usedJSHeapSize / 1048576).toFixed(2);
        const fps = this.getFPS();
        this.monitor.innerHTML = `
          Memory: ${memory} MB<br>
          FPS: ${fps}
        `;
      }
    }, 1000);
  },

  getFPS() {
    // Simplified FPS calculation
    return '60';
  },
};

// ============================================
// INITIALIZATION
// ============================================
const App = {
  init() {
    // Initialize all modules
    LoadingManager.init();
    ScrollManager.init();
    ThemeManager.init();
    ModalManager.init();
    FilterManager.init();
    MobileMenuManager.init();
    SmoothScrollManager.init();
    CarouselManager.init();
    AnimationManager.init();
    AnimationManager.initCounters();
    
    // Initialize advanced features
    if (window.innerWidth >= 1024) {
      ParticleSystem.init();
    }

    // Performance monitoring (dev only)
    PerformanceMonitor.init();

    // Log initialization
    console.log('✨ Portfolio initialized successfully!');
    console.log('🚀 Performance optimized');
    console.log('📱 Responsive design enabled');
  },
};

// ============================================
// START APPLICATION
// ============================================
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => App.init());
} else {
  App.init();
}

// Export for potential module use
if (typeof module !== 'undefined' && module.exports) {
  module.exports = App;
}
