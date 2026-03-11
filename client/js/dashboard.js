let map;
let markers = [];
let allIssues = [];

document.addEventListener('DOMContentLoaded', async () => {
    if (!document.getElementById('map')) return;
    
    initMap();
    await fetchIssues();
    
    document.getElementById('filter-status').addEventListener('change', filterIssues);
});

function initMap() {
    const cityCoords = localStorage.getItem('cityCoords');
    const coords = cityCoords ? JSON.parse(cityCoords) : [20.5937, 78.9629];
    
    map = L.map('map').setView(coords, cityCoords ? 12 : 5);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        attribution: '&copy; <a href="https://carto.com/">CARTO</a>',
        subdomains: 'abcd',
        maxZoom: 20
    }).addTo(map);
}

// Custom pulsing marker icon
const pulsingIcon = L.divIcon({
    className: 'custom-div-icon',
    html: "<div class='pulsing-marker'></div>",
    iconSize: [20, 20],
    iconAnchor: [10, 10]
});

async function fetchIssues() {
    try {
        const selectedCity = localStorage.getItem('selectedCity');
        const url = selectedCity ? `/issues?city=${encodeURIComponent(selectedCity)}` : '/issues';
        allIssues = await fetchAPI(url);
        displayIssues(allIssues);
        
        if(allIssues.length > 0) {
            map.setView([allIssues[0].location.lat, allIssues[0].location.lng], 12);
        }
    } catch (error) {
        console.error('Failed to fetch issues', error);
        document.getElementById('issues-grid').innerHTML = '<p>Error loading issues. Please ensure the server is running.</p>';
    }
}

async function displayIssues(issues) {
    const grid = document.getElementById('issues-grid');
    grid.innerHTML = '';
    
    // Clear existing markers
    markers.forEach(r => map.removeLayer(r));
    markers = [];

    if (issues.length === 0) {
        grid.innerHTML = '<p style="grid-column: span 2;">No issues found matching criteria.</p>';
        return;
    }

    for (const issue of issues) {
        const cardHtml = await renderIssueCard(issue);
        
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = cardHtml.trim();
        const cardNode = tempDiv.firstChild;
        
        grid.appendChild(cardNode);

        // Add Marker only if not resolved
        if (issue.status !== 'Resolved' && issue.location && issue.location.lat && issue.location.lng) {
            const marker = L.marker([issue.location.lat, issue.location.lng], { icon: pulsingIcon }).addTo(map);
            marker.bindPopup(`<b>${issue.title}</b><br>${issue.status}`);
            markers.push(marker);
            
            // Hover interaction
            cardNode.addEventListener('mouseenter', () => {
                map.flyTo([issue.location.lat, issue.location.lng], 15, { duration: 0.5 });
                marker.openPopup();
            });
        }
    }
}

function filterIssues() {
    const status = document.getElementById('filter-status').value;
    
    let filtered = allIssues;
    if (status) {
        filtered = allIssues.filter(i => i.status === status);
    }
    
    displayIssues(filtered);
}
