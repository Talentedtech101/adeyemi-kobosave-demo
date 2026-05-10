// auth.js - Handles register and login
const API = '/api/auth';

// Register
const registerForm = document.getElementById('registerForm');
if (registerForm) {
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fullname = registerForm.fullname.value;
        const email = registerForm.email.value;
        const password = registerForm.password.value;
        try {
            const res = await fetch(API + '/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fullname, email, password })
            });
            const data = await res.json();
            if (res.ok) {
                window.location.href = 'login.html';
            } else {
                document.getElementById('registerError').textContent = data.message;
            }
        } catch (err) {
            document.getElementById('registerError').textContent = 'Network error.';
        }
    });
}

// Login
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = loginForm.email.value;
        const password = loginForm.password.value;
        try {
            const res = await fetch(API + '/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email, password })
            });
            const data = await res.json();
            if (res.ok && data.token) {
                localStorage.setItem('token', data.token);
                window.location.href = 'dashboard.html';
            } else {
                document.getElementById('loginError').textContent = data.message;
            }
        } catch (err) {
            document.getElementById('loginError').textContent = 'Network error.';
        }
    });
}
