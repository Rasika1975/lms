// Registration functionality
document.addEventListener('DOMContentLoaded', function() {
    const registerForm = document.getElementById('registerForm');
    
    if (registerForm) {
        registerForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            // Get form values
            const fullName = document.getElementById('fullName').value.trim();
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const phone = document.getElementById('phone').value.trim();
            const aadhar = document.getElementById('aadhar').value.trim();
            const pan = document.getElementById('pan').value.trim().toUpperCase();
            const accountNumber = document.getElementById('accountNumber').value.trim();
            const role = document.getElementById('role').value; // ✅ Role fetch karo

            // ✅ Debug print
            console.log('Registration attempt with role:', role);

            // Validate inputs
            if (!fullName || !email || !password || !phone || !aadhar || !pan || !accountNumber || !role) {
                alert('Please fill in all fields');
                return;
            }

            // Validate phone number (10 digits)
            if (!/^\d{10}$/.test(phone)) {
                alert('Please enter a valid 10-digit phone number');
                return;
            }

            // Validate Aadhar number (12 digits)
            if (!/^\d{12}$/.test(aadhar)) {
                alert('Please enter a valid 12-digit Aadhar number');
                return;
            }

            // Validate PAN number (10 characters: 5 letters, 4 digits, 1 letter)
            if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
                alert('Please enter a valid PAN number (e.g., ABCDE1234F)');
                return;
            }

            // Validate password (minimum 6 characters)
            if (password.length < 6) {
                alert('Password must be at least 6 characters long');
                return;
            }

            try {
                // ✅ Choose endpoint based on role
                const endpoint = role === 'ADMIN'
                    ? 'http://localhost:8082/admin/register'
                    : 'http://localhost:8082/register';

                console.log('Using endpoint:', endpoint);

                const requestBody = {
                    fullName: fullName,
                    email: email,
                    password: password,
                    phone: phone,
                    aadharNumber: aadhar,
                    panNumber: pan,
                    accountNumber: accountNumber,
                    role: role // ✅ Explicitly send role
                };

                console.log('Request body:', requestBody);

                const response = await fetch(endpoint, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify(requestBody)
                });

                const result = await response.text();
                console.log('Response:', result);

                if (result.includes('Successful')) {
                    alert(`Registration successful as ${role}! Please login to continue.`);
                    window.location.href = 'login.html';
                } else {
                    alert('Registration failed: ' + result);
                }
            } catch (error) {
                console.error('Registration error:', error);
                alert('An error occurred during registration. Please try again.');
            }
        });
    }
});

// Function to validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}