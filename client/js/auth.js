document.addEventListener('DOMContentLoaded', () => {
    const authForm = document.getElementById('auth-form');
    const toggleAuth = document.getElementById('toggle-auth');
    const authTitle = document.getElementById('auth-title');
    const usernameInput = document.getElementById('username');
    const authSubmitBtn = document.getElementById('auth-submit');
    const authError = document.getElementById('auth-error');
    
    let isLogin = true;

    if (!authForm) return;

    toggleAuth.addEventListener('click', () => {
        isLogin = !isLogin;
        if (isLogin) {
            authTitle.textContent = 'Welcome Back';
            usernameInput.style.display = 'none';
            usernameInput.removeAttribute('required');
            authSubmitBtn.textContent = 'Log In';
            toggleAuth.textContent = "Don't have an account? Sign up";
        } else {
            authTitle.textContent = 'Join CivicSense';
            usernameInput.style.display = 'block';
            usernameInput.setAttribute('required', 'true');
            authSubmitBtn.textContent = 'Sign Up';
            toggleAuth.textContent = 'Already have an account? Log in';
        }
        authError.style.display = 'none';
    });

    authForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        authError.style.display = 'none';
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        const username = usernameInput.value;
        
        try {
            const endpoint = isLogin ? '/auth/login' : '/auth/signup';
            let body = { email, password };
            
            if (!isLogin) {
                body.username = username;
            }

            const data = await fetchAPI(endpoint, {
                method: 'POST',
                body: JSON.stringify(body)
            });

            localStorage.setItem('user', JSON.stringify(data));
            window.location.href = 'dashboard.html';
            
        } catch (error) {
            authError.textContent = error.message;
            authError.style.display = 'block';
        }
    });
});
