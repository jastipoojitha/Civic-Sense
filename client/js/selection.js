const stateCities = {
    "Andhra Pradesh": ["Visakhapatnam", "Vijayawada", "Guntur", "Nellore", "Kurnool", "Tirupati", "Rajahmundry", "Anantapur"],
    "Telangana": ["Hyderabad", "Warangal", "Karimnagar", "Nizamabad", "Khammam"],
    "Karnataka": ["Bangalore", "Mysore", "Mangalore", "Hubli", "Belgaum"],
    "Tamil Nadu": ["Chennai", "Coimbatore", "Madurai", "Tiruchirappalli", "Salem"],
    "Maharashtra": ["Mumbai", "Pune", "Nagpur", "Nashik", "Aurangabad"],
    "Delhi": ["New Delhi", "Delhi"],
    "West Bengal": ["Kolkata", "Howrah", "Durgapur"],
    "Gujarat": ["Ahmedabad", "Surat", "Vadodara", "Rajkot"],
    "Uttar Pradesh": ["Lucknow", "Kanpur", "Agra", "Varanasi", "Prayagraj"]
};

const cityCoordinates = {
    "Visakhapatnam": [17.6869, 83.2185], "Vijayawada": [16.5062, 80.6480], "Guntur": [16.3067, 80.4365],
    "Nellore": [14.4426, 79.9865], "Kurnool": [15.8281, 78.0373], "Tirupati": [13.6288, 79.4192],
    "Rajahmundry": [17.0005, 81.8040], "Anantapur": [14.6819, 77.6006],
    "Hyderabad": [17.3850, 78.4867], "Warangal": [17.9689, 79.5941], "Karimnagar": [18.4386, 79.1288],
    "Nizamabad": [18.6725, 78.0941], "Khammam": [17.2473, 80.1514],
    "Bangalore": [12.9716, 77.5946], "Mysore": [12.2958, 76.6394], "Mangalore": [12.9141, 74.8560],
    "Hubli": [15.3647, 75.1240], "Belgaum": [15.8497, 74.4977],
    "Chennai": [13.0827, 80.2707], "Coimbatore": [11.0168, 76.9558], "Madurai": [9.9252, 78.1198],
    "Tiruchirappalli": [10.7905, 78.7047], "Salem": [11.6643, 78.1460],
    "Mumbai": [19.0760, 72.8777], "Pune": [18.5204, 73.8567], "Nagpur": [21.1458, 79.0882],
    "Nashik": [19.9975, 73.7898], "Aurangabad": [19.8762, 75.3433],
    "New Delhi": [28.6139, 77.2090], "Delhi": [28.7041, 77.1025],
    "Kolkata": [22.5726, 88.3639], "Howrah": [22.5958, 88.2636], "Durgapur": [23.5204, 87.3119],
    "Ahmedabad": [23.0225, 72.5714], "Surat": [21.1702, 72.8311], "Vadodara": [22.3072, 73.1812],
    "Rajkot": [22.3039, 70.8022],
    "Lucknow": [26.8467, 80.9462], "Kanpur": [26.4499, 80.3319], "Agra": [27.1767, 78.0081],
    "Varanasi": [25.3176, 82.9739], "Prayagraj": [25.4358, 81.8463]
};

let selectedRole = null;

document.querySelectorAll('.role-card').forEach(card => {
    card.addEventListener('click', function() {
        document.querySelectorAll('.role-card').forEach(c => c.classList.remove('selected'));
        this.classList.add('selected');
        selectedRole = this.getAttribute('data-role');
        checkContinueButton();
    });
});

document.getElementById('state-select').addEventListener('change', function() {
    const citySelect = document.getElementById('city-select');
    const cities = stateCities[this.value];
    
    citySelect.innerHTML = '<option value="" disabled selected>Select Your City...</option>';
    cities.forEach(city => {
        citySelect.innerHTML += `<option value="${city}">${city}</option>`;
    });
    citySelect.disabled = false;
    checkContinueButton();
});

document.getElementById('city-select').addEventListener('change', function() {
    const selectedCity = this.value;
    localStorage.setItem('selectedCity', selectedCity);
    
    const coords = cityCoordinates[selectedCity];
    if (coords) {
        localStorage.setItem('cityCoords', JSON.stringify(coords));
    }
    checkContinueButton();
});

document.getElementById('continue-btn').addEventListener('click', function() {
    if (selectedRole === 'citizen') {
        window.location.href = 'citizenLogin.html';
    } else if (selectedRole === 'admin') {
        window.location.href = 'adminLogin.html';
    }
});

function checkContinueButton() {
    const citySelected = document.getElementById('city-select').value;
    const continueBtn = document.getElementById('continue-btn');
    
    if (selectedRole && citySelected) {
        continueBtn.disabled = false;
    } else {
        continueBtn.disabled = true;
    }
}
