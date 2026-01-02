// Login functionality
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    
    if (loginForm) {
        loginForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const email = document.getElementById('email').value.trim();
            const password = document.getElementById('password').value;
            const role = document.getElementById('role').value;

            // Validate inputs
            if (!email || !password || !role) {
                alert('Please fill in all fields');
                return;
            }

            // Validate email format
            if (!validateEmail(email)) {
                alert('Please enter a valid email address');
                return;
            }

            try {
                const response = await fetch('http://localhost:8082/login', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        email: email,
                        password: password,
                        role: role
                    })
                });

                const result = await response.text();

                if (result === 'User Not Found') {
                    alert('User not found. Please check your email or register first.');
                } else if (result === 'Password Incorrect') {
                    alert('Incorrect password. Please try again.');
                } else if (result === 'Role Incorrect') {
                    alert('Incorrect role selected. Please select the correct role.');
                } else if (!isNaN(result) && result.trim() !== '') {
                    // Login successful - store user data
                    const userId = parseInt(result);
                    localStorage.setItem('userId', userId);
                    localStorage.setItem('userRole', role);
                    localStorage.setItem('userEmail', email);

                    alert('Login successful! Welcome back.');

                    // Redirect based on role
                    if (role === 'ADMIN') {
                        window.location.href = 'admin-dashboard.html';
                    } else {
                        window.location.href = 'dashboard.html';
                    }
                } else {
                    alert('Login failed: ' + result);
                }
            } catch (error) {
                console.error('Login error:', error);
                alert('An error occurred during login. Please try again later.');
            }
        });
    }
});

// Function to validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Function to check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('userId') !== null;
}

// Function to get user ID
function getUserId() {
    return localStorage.getItem('userId');
}

// Function to get user role
function getUserRole() {
    return localStorage.getItem('userRole');
}

// Function to get user email
function getUserEmail() {
    return localStorage.getItem('userEmail');
}

// Function to logout
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('userId');
        localStorage.removeItem('userRole');
        localStorage.removeItem('userEmail');
        alert('Logged out successfully!');
        window.location.href = 'login.html';
    }
}

// Function to protect pages (redirect if not logged in)
function protectPage() {
    if (!isLoggedIn()) {
        alert('Please login to access this page');
        window.location.href = 'login.html';
    }
}

// Function to protect admin pages
function protectAdminPage() {
    if (!isLoggedIn()) {
        alert('Please login to access this page');
        window.location.href = 'login.html';
    } else if (getUserRole() !== 'ADMIN') {
        alert('Access denied. Admin privileges required.');
        window.location.href = 'dashboard.html';
    }
}