let map;
let marker;

document.addEventListener('DOMContentLoaded', () => {
    initReportMap();
    
    document.getElementById('search-location-btn').addEventListener('click', searchLocation);
    
    document.getElementById('report-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const title = document.getElementById('issue-title').value;
        const category = document.getElementById('issue-category').value;
        const description = document.getElementById('issue-desc').value;
        const imageFile = document.getElementById('issue-image').files[0];
        const lat = document.getElementById('issue-lat').value;
        const lng = document.getElementById('issue-lng').value;
        const address = document.getElementById('issue-address').value;
        
        const msg = document.getElementById('report-msg');
        
        if(!lat || !lng) {
            msg.textContent = 'Please click on the map to select a location.';
            msg.style.color = 'red';
            msg.style.display = 'block';
            return;
        }

        const formData = new FormData();
        formData.append('title', title);
        formData.append('category', category);
        formData.append('description', description);
        formData.append('image', imageFile);
        formData.append('lat', lat);
        formData.append('lng', lng);
        formData.append('address', address || 'Custom Location');
        formData.append('city', localStorage.getItem('selectedCity') || 'Unknown');
        
        try {
            msg.textContent = 'Submitting report...';
            msg.style.color = '#fff';
            msg.style.display = 'block';
            
            const response = await fetchAPI('/issues/report', {
                method: 'POST',
                body: formData
            });
            
            console.log('Issue reported successfully:', response);
            window.location.href = 'dashboard.html';
            
        } catch (error) {
            console.error('Error:', error);
            msg.textContent = error.message || 'Failed to submit report';
            msg.style.color = 'red';
            msg.style.display = 'block';
        }
    });
});

function initReportMap() {
    const cityCoords = localStorage.getItem('cityCoords');
    const coords = cityCoords ? JSON.parse(cityCoords) : [20.5937, 78.9629];
    
    map = L.map('report-map').setView(coords, cityCoords ? 12 : 5);
    
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
        maxZoom: 20
    }).addTo(map);

    map.on('click', function(e) {
        const { lat, lng } = e.latlng;
        
        if (marker) {
            map.removeLayer(marker);
        }
        
        marker = L.marker([lat, lng]).addTo(map);
        
        document.getElementById('issue-lat').value = lat;
        document.getElementById('issue-lng').value = lng;
        
        // Use a reverse geocoding API here if needed to populate address
        document.getElementById('issue-address').value = `${lat.toFixed(4)}, ${lng.toFixed(4)}`;
    });
}

async function searchLocation() {
    const locationInput = document.getElementById('location-search').value;
    if (!locationInput) return;
    
    const selectedCity = localStorage.getItem('selectedCity');
    const searchQuery = selectedCity ? `${locationInput}, ${selectedCity}` : locationInput;
    
    try {
        const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(searchQuery)}&countrycodes=in&limit=5`);
        const data = await response.json();
        
        if (data && data.length > 0) {
            const { lat, lon, display_name } = data[0];
            
            if (marker) {
                map.removeLayer(marker);
            }
            
            marker = L.marker([lat, lon]).addTo(map);
            map.setView([lat, lon], 15);
            
            document.getElementById('issue-lat').value = lat;
            document.getElementById('issue-lng').value = lon;
            document.getElementById('issue-address').value = display_name;
        } else {
            alert('Location not found. Please try a different search term.');
        }
    } catch (error) {
        console.error('Error searching location:', error);
        alert('Error searching location. Please try again.');
    }
}
