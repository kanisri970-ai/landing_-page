/* =============================================
   LaunchPro Landing Page – script.js
   Author: RISE Internship Project
   Sections:
     1. Navbar scroll & active link
     2. Mobile menu toggle
     3. Smooth scroll
     4. Scroll reveal animations
     5. Counter animation (About stats)
     6. FAQ accordion
     7. Form validation & submission
     8. Scroll-to-top button
============================================== */

'use strict';

/* ── Wait for DOM to be fully loaded ── */
document.addEventListener('DOMContentLoaded', () => {

  /* =============================================
     1. NAVBAR — Scroll shadow & active link
  ============================================== */
  const navbar   = document.getElementById('navbar');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');

  /**
   * Adds/removes the .scrolled class on the navbar
   * so a shadow appears once the user scrolls past 10px.
   */
  function handleNavbarScroll() {
    if (window.scrollY > 10) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  }

  /**
   * Highlights the nav link whose matching section
   * is currently in the viewport.
   */
  function updateActiveNavLink() {
    let currentSection = '';

    sections.forEach(section => {
      const sectionTop    = section.offsetTop - 100;
      const sectionHeight = section.offsetHeight;
      if (window.scrollY >= sectionTop && window.scrollY < sectionTop + sectionHeight) {
        currentSection = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      if (link.getAttribute('href') === `#${currentSection}`) {
        link.classList.add('active');
      }
    });
  }

  window.addEventListener('scroll', () => {
    handleNavbarScroll();
    updateActiveNavLink();
  }, { passive: true });

  // Run once on load
  handleNavbarScroll();
  updateActiveNavLink();


  /* =============================================
     2. MOBILE MENU — Toggle open/close
  ============================================== */
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileLinks = document.querySelectorAll('.mobile-link');

  function toggleMobileMenu(open) {
    hamburger.classList.toggle('open', open);
    mobileMenu.classList.toggle('open', open);
    hamburger.setAttribute('aria-expanded', String(open));
    // Prevent body scroll when menu is open
    document.body.style.overflow = open ? 'hidden' : '';
  }

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.contains('open');
    toggleMobileMenu(!isOpen);
  });

  // Close menu when a mobile nav link is clicked
  mobileLinks.forEach(link => {
    link.addEventListener('click', () => toggleMobileMenu(false));
  });

  // Close menu when clicking outside of it
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      toggleMobileMenu(false);
    }
  });


  /* =============================================
     3. SMOOTH SCROLLING — For anchor links
  ============================================== */
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (targetId === '#') return;

      const target = document.querySelector(targetId);
      if (target) {
        e.preventDefault();
        const navHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--nav-height'), 10) || 72;
        const targetTop = target.getBoundingClientRect().top + window.scrollY - navHeight;

        window.scrollTo({ top: targetTop, behavior: 'smooth' });
      }
    });
  });


  /* =============================================
     4. SCROLL REVEAL ANIMATIONS
  ============================================== */
  /**
   * Uses IntersectionObserver to add .visible to
   * elements with the .reveal class when they enter
   * the viewport.
   */
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target); // animate only once
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
  );

  document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));


  /* =============================================
     5. COUNTER ANIMATION — About section stats
  ============================================== */
  /**
   * Animates a number from 0 to its data-target value
   * once the element scrolls into view.
   */
  function animateCounter(el) {
    const target   = parseInt(el.getAttribute('data-target'), 10);
    const duration = 1800; // ms
    const start    = performance.now();

    function step(timestamp) {
      const elapsed  = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out quad
      const eased    = 1 - (1 - progress) * (1 - progress);
      const current  = Math.round(eased * target);

      // Format large numbers with commas (e.g. 10,000)
      el.textContent = current >= 1000
        ? current.toLocaleString()
        : current.toString();

      // Append + sign on certain stats
      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target >= 1000 ? target.toLocaleString() : target.toString();
        // Append '+' for large counts
        if (target > 100) el.textContent += '+';
      }
    }

    requestAnimationFrame(step);
  }

  const counterObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          animateCounter(entry.target);
          counterObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  document.querySelectorAll('.stat-number[data-target]').forEach(el => {
    counterObserver.observe(el);
  });


  /* =============================================
     6. FAQ ACCORDION
  ============================================== */
  /**
   * Each .faq-item has a button .faq-question.
   * Clicking it toggles the .open class on the parent,
   * which CSS uses to expand/collapse the .faq-answer.
   */
  const faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(item => {
    const question = item.querySelector('.faq-question');

    question.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');

      // Close all other items (accordion behaviour)
      faqItems.forEach(other => {
        if (other !== item) {
          other.classList.remove('open');
          other.querySelector('.faq-question').setAttribute('aria-expanded', 'false');
        }
      });

      // Toggle the clicked item
      item.classList.toggle('open', !isOpen);
      question.setAttribute('aria-expanded', String(!isOpen));
    });
  });


  /* =============================================
     7. FORM VALIDATION & SUBMISSION
  ============================================== */
  const form      = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submit-btn');
  const successEl = document.getElementById('form-success');

  /**
   * Validators — return an error message string,
   * or empty string if valid.
   */
  const validators = {
    name(value) {
      if (!value.trim()) return 'Full name is required.';
      if (value.trim().length < 3) return 'Name must be at least 3 characters.';
      if (!/^[A-Za-z\s'-]+$/.test(value.trim())) return 'Name may only contain letters.';
      return '';
    },
    email(value) {
      if (!value.trim()) return 'Email address is required.';
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value.trim())) return 'Please enter a valid email address.';
      return '';
    },
    phone(value) {
      if (!value.trim()) return 'Phone number is required.';
      // Allow digits, spaces, dashes, plus, parentheses; min 7 digits
      const cleaned = value.replace(/[\s\-\(\)\+]/g, '');
      if (!/^\d{7,15}$/.test(cleaned)) return 'Please enter a valid phone number (7–15 digits).';
      return '';
    },
    message(value) {
      if (!value.trim()) return 'Message is required.';
      if (value.trim().length < 20) return 'Message must be at least 20 characters.';
      return '';
    }
  };

  /**
   * Show or clear an error for a given field.
   */
  function setFieldState(fieldId, errorMsg) {
    const input   = document.getElementById(fieldId);
    const errorEl = document.getElementById(`${fieldId}-error`);

    if (errorMsg) {
      input.classList.add('error');
      input.setAttribute('aria-invalid', 'true');
      errorEl.textContent = errorMsg;
    } else {
      input.classList.remove('error');
      input.removeAttribute('aria-invalid');
      errorEl.textContent = '';
    }
    return !errorMsg; // return true if valid
  }

  /**
   * Validate a single field on blur (real-time feedback).
   */
  ['name', 'email', 'phone', 'message'].forEach(fieldId => {
    const input = document.getElementById(fieldId);
    if (!input) return;

    input.addEventListener('blur', () => {
      const errorMsg = validators[fieldId](input.value);
      setFieldState(fieldId, errorMsg);
    });

    // Clear error on input
    input.addEventListener('input', () => {
      if (input.classList.contains('error')) {
        const errorMsg = validators[fieldId](input.value);
        setFieldState(fieldId, errorMsg);
      }
    });
  });

  /**
   * Validate all fields and return true if all pass.
   */
  function validateForm() {
    const fields = ['name', 'email', 'phone', 'message'];
    let allValid = true;

    fields.forEach(fieldId => {
      const input    = document.getElementById(fieldId);
      const errorMsg = validators[fieldId](input.value);
      const isValid  = setFieldState(fieldId, errorMsg);
      if (!isValid) allValid = false;
    });

    return allValid;
  }

  /**
   * Form submit handler — validates then shows success message.
   */
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    if (!validateForm()) {
      // Focus the first invalid field
      const firstError = form.querySelector('input.error, textarea.error');
      if (firstError) firstError.focus();
      return;
    }

    // Simulate form submission (loading state)
    submitBtn.disabled = true;
    submitBtn.textContent = 'Sending…';

    setTimeout(() => {
      // Reset form
      form.reset();
      submitBtn.disabled   = false;
      submitBtn.innerHTML  = 'Send Message <svg width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M12 5l7 7-7 7"/></svg>';

      // Show success message
      successEl.classList.add('show');

      // Hide success after 5 seconds
      setTimeout(() => successEl.classList.remove('show'), 5000);

      // Scroll into view on mobile
      successEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }, 1200);
  });


  /* =============================================
     8. SCROLL-TO-TOP BUTTON
  ============================================== */
  const scrollTopBtn = document.getElementById('scrollTop');

  window.addEventListener('scroll', () => {
    if (window.scrollY > 600) {
      scrollTopBtn.classList.add('visible');
    } else {
      scrollTopBtn.classList.remove('visible');
    }
  }, { passive: true });

  scrollTopBtn.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });


  /* =============================================
     INIT COMPLETE — Log for developer reference
  ============================================== */
  console.log('%c🚀 LaunchPro | RISE Internship Project', 'color:#0055ff;font-size:14px;font-weight:bold;');
  console.log('%cAll scripts initialised successfully.', 'color:#22c55e;');

}); // end DOMContentLoaded