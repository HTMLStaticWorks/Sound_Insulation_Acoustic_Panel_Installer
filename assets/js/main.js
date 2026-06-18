document.addEventListener('DOMContentLoaded', () => {
  /* =========================================================================
     THEME TOGGLE
     ========================================================================= */
  const themeToggleBtns = document.querySelectorAll('.theme-toggle-btn');
  const htmlEl = document.documentElement;
  
  const getPreferredTheme = () => {
    const stored = localStorage.getItem('acousticore-theme');
    if (stored) return stored;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  };

  const setTheme = (theme) => {
    if (theme === 'dark') {
      htmlEl.setAttribute('data-theme', 'dark');
      themeToggleBtns.forEach(btn => btn.innerHTML = '<i class="ph ph-sun"></i>');
    } else {
      htmlEl.removeAttribute('data-theme');
      themeToggleBtns.forEach(btn => btn.innerHTML = '<i class="ph ph-moon"></i>');
    }
    localStorage.setItem('acousticore-theme', theme);
  };

  // Initialize theme
  setTheme(getPreferredTheme());

  themeToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const currentTheme = htmlEl.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      setTheme(currentTheme === 'dark' ? 'light' : 'dark');
    });
  });

  /* =========================================================================
     RTL TOGGLE
     ========================================================================= */
  const rtlToggleBtns = document.querySelectorAll('.rtl-toggle-btn');
  
  const setRtl = (isRtl) => {
    if (isRtl) {
      htmlEl.setAttribute('dir', 'rtl');
    } else {
      htmlEl.removeAttribute('dir');
    }
  };

  rtlToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const isRtl = htmlEl.getAttribute('dir') === 'rtl';
      setRtl(!isRtl);
    });
  });

  /* =========================================================================
     HAMBURGER DRAWER
     ========================================================================= */
  const hamburgerBtn = document.querySelector('.hamburger-btn');
  const drawer = document.querySelector('.drawer');
  const drawerOverlay = document.querySelector('.drawer-overlay');
  const drawerCloseBtn = document.querySelector('.drawer-close');

  const toggleDrawer = () => {
    if(!drawer || !drawerOverlay) return;
    drawer.classList.toggle('open');
    drawerOverlay.classList.toggle('open');
  };

  if (hamburgerBtn) hamburgerBtn.addEventListener('click', toggleDrawer);
  if (drawerCloseBtn) drawerCloseBtn.addEventListener('click', toggleDrawer);
  if (drawerOverlay) drawerOverlay.addEventListener('click', toggleDrawer);

  /* =========================================================================
     STICKY NAVBAR BLUR
     ========================================================================= */
  const navbar = document.querySelector('.navbar');
  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      navbar?.classList.add('scrolled');
    } else {
      navbar?.classList.remove('scrolled');
    }
  });

  /* =========================================================================
     FORM VALIDATION (GLOBAL)
     ========================================================================= */
  const forms = document.querySelectorAll('.validate-form');
  
  forms.forEach(form => {
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      let isValid = true;
      const requiredFields = form.querySelectorAll('[required]');
      
      requiredFields.forEach(field => {
        const parent = field.closest('.form-group');
        const errorEl = parent.querySelector('.form-error');
        
        if (!field.value.trim() || (field.type === 'checkbox' && !field.checked)) {
          isValid = false;
          field.classList.add('error');
          parent.classList.add('has-error');
        } else if (field.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(field.value)) {
          isValid = false;
          field.classList.add('error');
          parent.classList.add('has-error');
          if(errorEl) errorEl.textContent = 'Please enter a valid email';
        } else {
          field.classList.remove('error');
          field.classList.add('success');
          parent.classList.remove('has-error');
        }
      });
      
      // Confirm password check
      const pass = form.querySelector('input[name="password"]');
      const confirmPass = form.querySelector('input[name="confirm_password"]');
      if (pass && confirmPass && pass.value !== confirmPass.value) {
        isValid = false;
        confirmPass.classList.add('error');
        confirmPass.closest('.form-group').classList.add('has-error');
        const errorEl = confirmPass.closest('.form-group').querySelector('.form-error');
        if(errorEl) errorEl.textContent = 'Passwords do not match';
      }

      if (isValid) {
        // Show inline success message (demo)
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.textContent;
        btn.textContent = 'Success!';
        btn.style.backgroundColor = 'var(--color-primary)';
        setTimeout(() => {
          btn.textContent = originalText;
          form.reset();
          requiredFields.forEach(f => f.classList.remove('success'));
        }, 3000);
      }
    });
  });

  /* =========================================================================
     PASSWORD VISIBILITY TOGGLE
     ========================================================================= */
  const passwordToggleBtns = document.querySelectorAll('.password-toggle');
  passwordToggleBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const input = btn.parentElement.querySelector('input');
      const icon = btn.querySelector('i');
      if (input.type === 'password') {
        input.type = 'text';
        icon.className = 'ph ph-eye-slash';
      } else {
        input.type = 'password';
        icon.className = 'ph ph-eye';
      }
    });
  });

  /* =========================================================================
     ACTIVE LINK HIGHLIGHTING (NAVBAR & DRAWER)
     ========================================================================= */
  const currentPath = window.location.pathname.split('/').pop() || 'index.html';
  const allNavLinks = document.querySelectorAll('.nav-links a, .drawer-links a');
  allNavLinks.forEach(link => {
    const linkPath = link.getAttribute('href');
    if (linkPath === currentPath) {
      link.classList.add('active');
    } else {
      link.classList.remove('active');
    }
  });

  /* =========================================================================
     SCROLL UP BUTTON
     ========================================================================= */
  const scrollBtn = document.createElement('button');
  scrollBtn.id = 'scroll-up-btn';
  scrollBtn.setAttribute('aria-label', 'Scroll to top');
  scrollBtn.innerHTML = '<i class="ph ph-arrow-up"></i>';
  document.body.appendChild(scrollBtn);

  window.addEventListener('scroll', () => {
    if (window.scrollY > 300) {
      scrollBtn.classList.add('visible');
    } else {
      scrollBtn.classList.remove('visible');
    }
  });

  scrollBtn.addEventListener('click', () => {
    window.scrollTo({
      top: 0,
      behavior: 'smooth'
    });
  });

});

