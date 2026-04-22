document.addEventListener('DOMContentLoaded', () => {
  // ==========================================
  // MOBILE MENU
  // ==========================================
  const menuToggle = document.querySelector('.menu-toggle');
  const mainNav = document.querySelector('.main-nav');
  const navOverlay = document.querySelector('.nav-overlay');
  const navLinks = document.querySelectorAll('.main-nav a');

  function openMenu() {
    menuToggle.classList.add('active');
    mainNav.classList.add('active');
    navOverlay.classList.add('active');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    menuToggle.classList.remove('active');
    mainNav.classList.remove('active');
    navOverlay.classList.remove('active');
    document.body.style.overflow = '';
  }

  menuToggle.addEventListener('click', () => {
    if (mainNav.classList.contains('active')) {
      closeMenu();
    } else {
      openMenu();
    }
  });

  navOverlay.addEventListener('click', closeMenu);

  // Close menu when clicking a link + smooth scroll
  navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
      closeMenu();
      const href = link.getAttribute('href');
      if (href.startsWith('#')) {
        e.preventDefault();
        const target = document.querySelector(href);
        if (target) {
          const headerOffset = 70;
          const elementPosition = target.getBoundingClientRect().top;
          const offsetPosition = elementPosition + window.pageYOffset - headerOffset;
          window.scrollTo({ top: offsetPosition, behavior: 'smooth' });
        }
      }
    });
  });

  // ==========================================
  // HEADER SHADOW ON SCROLL
  // ==========================================
  const header = document.querySelector('.site-header');
  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const currentScroll = window.pageYOffset;
    if (currentScroll > 10) {
      header.style.boxShadow = '0 4px 20px rgba(0,0,0,0.08)';
    } else {
      header.style.boxShadow = '0 2px 10px rgba(0,0,0,0.04)';
    }
    lastScroll = currentScroll;
  });

  // ==========================================
  // ACTIVE NAV HIGHLIGHTING (SCROLL SPY)
  // ==========================================
  const sections = document.querySelectorAll('section[id]');
  
  const observerOptions = {
    root: null,
    rootMargin: '-20% 0px -60% 0px',
    threshold: 0
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.remove('active');
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          }
        });
      }
    });
  }, observerOptions);

  sections.forEach(section => observer.observe(section));

  // ==========================================
  // FORM HANDLING
  // ==========================================
  const forms = document.querySelectorAll('.ajax-form');

  forms.forEach(form => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const btn = form.querySelector('.btn-submit');
      const statusDiv = form.querySelector('.form-status');
      const originalText = btn.innerText;

      // Loading state
      btn.innerText = 'SENDING...';
      btn.disabled = true;
      if (statusDiv) {
        statusDiv.className = 'form-status';
        statusDiv.style.display = 'none';
      }

      const formData = new FormData(form);
      const data = Object.fromEntries(formData.entries());

      try {
        const response = await fetch('/api/send-email', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data),
        });

        const result = await response.json().catch(() => ({}));

        if (response.ok) {
          if (statusDiv) {
            statusDiv.textContent = '✅ Success! We will contact you within 15 minutes.';
            statusDiv.className = 'form-status success';
          }
          form.reset();
        } else {
          throw new Error(result.error || 'Server error');
        }
      } catch (err) {
        console.error('Form error:', err);
        if (statusDiv) {
          statusDiv.textContent = '❌ Failed to send. Please call us directly at +1 888-518-0176.';
          statusDiv.className = 'form-status error';
        }
      } finally {
        btn.innerText = originalText;
        btn.disabled = false;
      }
    });
  });
});