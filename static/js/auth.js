document.addEventListener('DOMContentLoaded', () => {
  // Password Visibility Toggle
  const togglePasswordBtns = document.querySelectorAll('.password-toggle');
  
  togglePasswordBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      const input = btn.previousElementSibling;
      const icon = btn.querySelector('i');
      
      if (input.type === 'password') {
        input.type = 'text';
        icon.setAttribute('data-lucide', 'eye-off');
      } else {
        input.type = 'password';
        icon.setAttribute('data-lucide', 'eye');
      }
      lucide.createIcons();
    });
  });

  // Password Strength Indicator (Register Page)
  const passwordInput = document.getElementById('register-password');
  const strengthBar = document.getElementById('password-strength-bar');

  if (passwordInput && strengthBar) {
    passwordInput.addEventListener('input', (e) => {
      const val = e.target.value;
      let strength = 0;
      
      if (val.length > 5) strength += 25;
      if (val.length > 8) strength += 25;
      if (/[A-Z]/.test(val)) strength += 25;
      if (/[0-9]/.test(val) && /[^A-Za-z0-9]/.test(val)) strength += 25;

      strengthBar.style.width = `${strength}%`;
      
      if (strength <= 25) {
        strengthBar.style.backgroundColor = 'var(--color-error)';
      } else if (strength <= 50) {
        strengthBar.style.backgroundColor = '#F59E0B'; // Warning orange
      } else if (strength <= 75) {
        strengthBar.style.backgroundColor = '#3B82F6'; // Blue
      } else {
        strengthBar.style.backgroundColor = 'var(--color-success)';
      }
    });
  }

    // Auth Forms Submission Handlers
    const handleAuthSubmit = (e, type) => {
        e.preventDefault();
        const form = e.target;
        const btn = form.querySelector('button[type="submit"]');
        const originalText = btn.innerHTML;
        
        btn.innerHTML = `<div class="loader"></div> Processing...`;
        btn.disabled = true;
        
        const formData = new FormData(form);
        const data = Object.fromEntries(formData.entries());
        
        // Mock API delay
        setTimeout(() => {
            if (type === 'login') {
                localStorage.setItem('user_name', data.email.split('@')[0]);
                localStorage.setItem('user_email', data.email);
                window.location.href = '/dashboard';
            } else if (type === 'register') {
                localStorage.setItem('user_name', data.fullname || 'User');
                localStorage.setItem('user_email', data.email);
                window.location.href = '/dashboard';
            } else if (type === 'forgot') {
                btn.innerHTML = originalText;
                btn.disabled = false;
                if (window.showToast) {
                    window.showToast('Password reset link sent successfully.', 'success');
                } else {
                    alert('Password reset link sent successfully.');
                }
            }
        }, 3000);
    };

    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', (e) => handleAuthSubmit(e, 'login'));
    }

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', (e) => handleAuthSubmit(e, 'register'));
    }
    
    const forgotForm = document.getElementById('forgot-form');
    if (forgotForm) {
        forgotForm.addEventListener('submit', (e) => handleAuthSubmit(e, 'forgot'));
    }

    const guestBtn = document.getElementById('btn-guest');
    if (guestBtn) {
        guestBtn.addEventListener('click', (e) => {
            e.preventDefault();
            guestBtn.innerHTML = `Loading...`;
            guestBtn.style.pointerEvents = 'none';
            setTimeout(() => {
                localStorage.setItem('user_name', 'Guest User');
                localStorage.setItem('user_email', 'guest@translator.ai');
                window.location.href = '/dashboard';
            }, 3000);
        });
    }
  
  // Initialize Lucide Icons
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});
