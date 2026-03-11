document.addEventListener('DOMContentLoaded', async () => {
    const userStr = localStorage.getItem('user');
    const user = userStr ? JSON.parse(userStr) : null;
    
    if(!user) return; // Prevent loading without user
    
    const myIssuesTab = document.querySelector('.tab[data-tab="my-issues"]');
    const allIssuesTab = document.querySelector('.tab[data-tab="all-issues"]');
    
    if(user.role === 'admin') {
        if(myIssuesTab) myIssuesTab.style.display = 'none';
        if(allIssuesTab) allIssuesTab.classList.add('active');
        await fetchAllIssues();
    } else {
        await fetchMyIssues(user._id);
    }

    const tabs = document.querySelectorAll('.tab');
    tabs.forEach(tab => {
        tab.addEventListener('click', async (e) => {
            tabs.forEach(t => t.classList.remove('active'));
            e.target.classList.add('active');
            
            const tabId = e.target.getAttribute('data-tab');
            if(tabId === 'my-issues') {
                await fetchMyIssues(user._id);
            } else {
                await fetchAllIssues();
            }
        });
    });
});

async function fetchMyIssues(userId) {
    try {
        const selectedCity = localStorage.getItem('selectedCity');
        const url = selectedCity ? `/issues?user=${userId}&city=${encodeURIComponent(selectedCity)}` : `/issues?user=${userId}`;
        const issues = await fetchAPI(url);
        displayStatusIssues(issues);
    } catch (error) {
        console.error('Error fetching issues: ', error);
    }
}

async function fetchAllIssues() {
    try {
        const selectedCity = localStorage.getItem('selectedCity');
        const url = selectedCity ? `/issues?city=${encodeURIComponent(selectedCity)}` : '/issues';
        const issues = await fetchAPI(url);
        displayStatusIssues(issues);
    } catch (error) {
        console.error('Error fetching ALL issues: ', error);
    }
}

async function displayStatusIssues(issues) {
    const grid = document.getElementById('status-grid');
    grid.innerHTML = '';
    
    if(issues.length === 0) {
        grid.innerHTML = '<p>No issues active right now.</p>';
        return;
    }

    for (const issue of issues) {
        const cardHtml = await renderIssueCard(issue);
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = cardHtml.trim();
        const cardNode = tempDiv.firstChild;
        
        // Construct the timeline inside the card
        const timelineHtml = `
            <div class="status-timeline">
                <div class="timeline-step ${getStepClass(issue.status, 'Pending')}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-label">Reported</div>
                </div>
                <div class="timeline-step ${getStepClass(issue.status, 'Assigned')}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-label">Assigned</div>
                </div>
                <div class="timeline-step ${getStepClass(issue.status, 'In Progress')}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-label">In Progress</div>
                </div>
                <div class="timeline-step ${getStepClass(issue.status, 'Resolved')}">
                    <div class="timeline-dot"></div>
                    <div class="timeline-label">Resolved</div>
                </div>
            </div>
        `;
        
        cardNode.querySelector('.card-content').insertAdjacentHTML('beforeend', timelineHtml);
        grid.appendChild(cardNode);
    }
}

function getStepClass(currentStatus, targetStatus) {
    const statuses = ['Pending', 'Assigned', 'In Progress', 'Resolved'];
    const currentIndex = statuses.indexOf(currentStatus);
    const targetIndex = statuses.indexOf(targetStatus);
    
    if (currentIndex > targetIndex) return 'completed';
    if (currentIndex === targetIndex) return 'active';
    return 'pending';
}
