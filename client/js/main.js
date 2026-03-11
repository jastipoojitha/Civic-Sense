const API_URL = 'http://localhost:5000/api';

// Load Navbar dynamically
async function loadNavbar() {
    const navbarContainer = document.getElementById('navbar-container');
    if (!navbarContainer) return;

    try {
        const response = await fetch('../components/navbar.html');
        const html = await response.text();
        navbarContainer.innerHTML = html;
        setupNavbar();
    } catch (error) {
        console.error('Error loading navbar:', error);
    }
}

function setupNavbar() {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    
    const logoutBtn = document.getElementById('logout-btn');
    const navAdmin = document.getElementById('nav-admin');
    const navDashboard = document.getElementById('nav-dashboard');
    const navReport = document.getElementById('nav-report');
    const navStatus = document.getElementById('nav-status');

    if (user) {
        if(logoutBtn) {
            logoutBtn.style.display = 'block';
            logoutBtn.addEventListener('click', (e) => {
                e.preventDefault();
                localStorage.removeItem('user');
                localStorage.removeItem('selectedCity');
                localStorage.removeItem('cityCoords');
                window.location.href = 'selection.html';
            });
        }
        
        if (user.role === 'admin') {
            if (navAdmin) {
                navAdmin.style.display = 'block';
                navAdmin.textContent = 'Dashboard';
            }
            if (navDashboard) navDashboard.textContent = 'Map View';
            if (navReport) navReport.style.display = 'none';
        }
    } else {
        // Redirect if trying to access protected pages
        const protectedPages = ['dashboard.html', 'reportIssue.html', 'issueStatus.html', 'adminDashboard.html'];
        const currentPage = window.location.pathname.split('/').pop();
        
        if (protectedPages.includes(currentPage)) {
            window.location.href = 'selection.html';
        }
    }
}

// Fetch helper with auth
async function fetchAPI(endpoint, options = {}) {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    
    const headers = {
        ...(options.headers || {})
    };

    if (user && user.token) {
        headers['Authorization'] = `Bearer ${user.token}`;
    }

    if (!(options.body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
    } else {
        delete headers['Content-Type']; // Let browser set multipart/form-data with boundary
    }

    const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers
    });

    const data = await response.json();
    
    if (!response.ok) {
        throw new Error(data.message || 'Something went wrong');
    }
    
    return data;
}

// Generate Issue Card HTML
async function renderIssueCard(issue) {
    const response = await fetch('../components/issueCard.html');
    const template = await response.text();
    
    let html = template;
    html = html.replace(/\$\{issue\._id\}/g, issue._id);
    html = html.replace(/\$\{issue\.imageUrl \? 'http:\/\/localhost:5000' \+ issue\.imageUrl : 'assets\/images\/placeholder\.jpg'\}/g, issue.imageUrl ? 'http://localhost:5000' + issue.imageUrl : '../assets/images/placeholder.jpg');
    html = html.replace(/\$\{issue\.status\.replace\(\/\\s\+\/g, '-'\)\.toLowerCase\(\)\}/g, issue.status.replace(/\s+/g, '-').toLowerCase());
    html = html.replace(/\$\{issue\.status\}/g, issue.status);
    html = html.replace(/\$\{issue\.title\}/g, issue.title);
    html = html.replace(/\$\{issue\.location\.address \|\| issue\.city\}/g, issue.location.address || issue.city);
    html = html.replace(/\$\{issue\.description\}/g, issue.description);
    html = html.replace(/\$\{issue\.category\}/g, issue.category);
    html = html.replace(/\$\{new Date\(issue\.createdAt\)\.toLocaleDateString\(\)\}/g, new Date(issue.createdAt).toLocaleDateString());
    
    return html;
}

// Initialize common scripts
document.addEventListener('DOMContentLoaded', () => {
    loadNavbar();
});
