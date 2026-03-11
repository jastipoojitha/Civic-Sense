document.getElementById('admin-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    const authError = document.getElementById('auth-error');
    
    authError.style.display = 'none';
    
    try {
        const response = await fetch('http://localhost:5000/api/auth/admin-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });
        
        const data = await response.json();
        
        if (!response.ok) {
            authError.textContent = data.message || 'Invalid admin credentials';
            authError.style.display = 'block';
            return;
        }
        
        localStorage.setItem('user', JSON.stringify(data));
        localStorage.setItem('selectedCity', data.state === 'Andhra Pradesh' ? 'Visakhapatnam' : 'Hyderabad');
        localStorage.setItem('cityCoords', JSON.stringify(data.state === 'Andhra Pradesh' ? [17.6869, 83.2185] : [17.3850, 78.4867]));
        
        window.location.href = 'adminDashboard.html';
    } catch (error) {
        authError.textContent = 'Connection error. Please try again.';
        authError.style.display = 'block';
    }
});
