document.addEventListener('DOMContentLoaded', async () => {
    await fetchAdminStats();
    await fetchAdminIssues();
});

async function fetchAdminStats() {
    try {
        const selectedCity = localStorage.getItem('selectedCity');
        const url = selectedCity ? `/issues?city=${encodeURIComponent(selectedCity)}` : '/issues';
        const issues = await fetchAPI(url);
        
        const total = issues.length;
        const pending = issues.filter(i => i.status === 'Pending' || i.status === 'Assigned').length;
        const resolved = issues.filter(i => i.status === 'Resolved').length;
        
        animateValue('stat-total', 0, total, 1000);
        animateValue('stat-pending', 0, pending, 1000);
        animateValue('stat-resolved', 0, resolved, 1000);
        
    } catch (error) {
        console.error('Error fetching admin stats', error);
    }
}

async function fetchAdminIssues() {
    try {
        const selectedCity = localStorage.getItem('selectedCity');
        const url = selectedCity ? `/issues?city=${encodeURIComponent(selectedCity)}` : '/issues';
        const issues = await fetchAPI(url);
        const tbody = document.getElementById('admin-issues-body');
        tbody.innerHTML = '';
        
        issues.forEach(issue => {
            const tr = document.createElement('tr');
            
            tr.innerHTML = `
                <td>
                    <div style="color: #888; font-size: 12px;">${issue._id.substring(issue._id.length-6)}</div>
                    ${new Date(issue.createdAt).toLocaleDateString()}
                </td>
                <td style="font-weight: 600;">${issue.title}</td>
                <td style="color: #aaa; font-size: 14px;">${issue.location.address || issue.city}</td>
                <td>${issue.reportedBy ? issue.reportedBy.username : 'Unknown'}</td>
                <td>
                    <span class="status-badge ${issue.status.replace(/\s+/g, '-').toLowerCase()}" style="position: static; box-shadow: none;">${issue.status}</span>
                </td>
                <td>
                    <select class="action-select" data-id="${issue._id}" onchange="updateIssueStatus(this)">
                        <option value="Pending" ${issue.status === 'Pending' ? 'selected' : ''}>Pending</option>
                        <option value="Assigned" ${issue.status === 'Assigned' ? 'selected' : ''}>Assigned</option>
                        <option value="In Progress" ${issue.status === 'In Progress' ? 'selected' : ''}>In Progress</option>
                        <option value="Resolved" ${issue.status === 'Resolved' ? 'selected' : ''}>Resolved</option>
                    </select>
                </td>
            `;
            tbody.appendChild(tr);
        });
        
    } catch (error) {
        console.error('Error fetching admin issues', error);
    }
}

async function updateIssueStatus(selectElement) {
    const id = selectElement.getAttribute('data-id');
    const newStatus = selectElement.value;
    
    try {
        await fetchAPI(`/issues/update-status/${id}`, {
            method: 'PUT',
            body: JSON.stringify({ status: newStatus })
        });
        
        // Refresh the UI safely
        fetchAdminStats();
        
        // update purely visual for that row's badge
        const badge = selectElement.closest('tr').querySelector('.status-badge');
        badge.className = `status-badge ${newStatus.replace(/\s+/g, '-').toLowerCase()}`;
        badge.textContent = newStatus;

    } catch (error) {
        alert('Failed to update status: ' + error.message);
    }
}

// Simple internal counter anim
function animateValue(id, start, end, duration) {
    if(end === 0) return;
    const obj = document.getElementById(id);
    const range = end - start;
    let current = start;
    const increment = end > start ? 1 : -1;
    const stepTime = Math.abs(Math.floor(duration / range));
    const timer = setInterval(() => {
        current += increment;
        obj.innerHTML = current;
        if (current === end) {
            clearInterval(timer);
        }
    }, stepTime);
}
