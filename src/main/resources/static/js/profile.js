// User Profile functionality
// Include utility functions
if (typeof formatCurrency === 'undefined') {
    // If utils.js is not loaded, define basic functions
    function formatCurrency(amount) {
        return '₹' + parseFloat(amount).toLocaleString('en-IN');
    }
    
    function formatDate(dateString) {
        if (!dateString) return 'N/A';
        
        let date;
        if (dateString.includes('T')) {
            date = new Date(dateString.split('T')[0]);
        } else {
            date = new Date(dateString);
        }
        
        return date.toLocaleDateString('en-IN');
    }
}
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (!isLoggedIn()) {
        window.location.href = 'login.html';
        return;
    }
    
    // Set user name in navbar
    const userNameElement = document.getElementById('userName');
    if (userNameElement) {
        userNameElement.textContent = 'Welcome, ' + localStorage.getItem('userEmail');
    }
    
    // Load user profile
    loadUserProfile();
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
    
    // Edit profile button
    const editBtn = document.getElementById('editProfileBtn');
    if (editBtn) {
        editBtn.addEventListener('click', toggleEditProfile);
    }
    
    // Save profile button
    const saveBtn = document.getElementById('saveProfileBtn');
    if (saveBtn) {
        saveBtn.addEventListener('click', saveProfile);
    }
});

// Load user profile
async function loadUserProfile() {
    try {
        const response = await fetch(`http://localhost:8082/get-user/${localStorage.getItem('userId')}`);
        const user = await response.json();
        
        // Display user profile
        displayUserProfile(user);
    } catch (error) {
        console.error('Error loading user profile:', error);
        showNotification('Failed to load user profile', 'error');
    }
}

// Display user profile
function displayUserProfile(user) {
    const profileContainer = document.getElementById('profileContainer');
    if (!profileContainer) return;
    
    profileContainer.innerHTML = `
        <div class="profile-card">
            <h2>Profile Information</h2>
            <div class="profile-details">
                <div class="profile-row">
                    <label>Full Name:</label>
                    <span id="fullNameDisplay">${user.fullName}</span>
                    <input type="text" id="fullNameInput" value="${user.fullName}" class="edit-input" style="display:none;">
                </div>
                <div class="profile-row">
                    <label>Email:</label>
                    <span>${user.email}</span>
                </div>
                <div class="profile-row">
                    <label>Phone:</label>
                    <span id="phoneDisplay">${user.phone}</span>
                    <input type="tel" id="phoneInput" value="${user.phone}" class="edit-input" style="display:none;">
                </div>
                <div class="profile-row">
                    <label>Aadhar Number:</label>
                    <span>${user.aadharNumber}</span>
                </div>
                <div class="profile-row">
                    <label>PAN Number:</label>
                    <span>${user.panNumber}</span>
                </div>
                <div class="profile-row">
                    <label>Account Number:</label>
                    <span>${user.accountNumber}</span>
                </div>
                <div class="profile-row">
                    <label>Role:</label>
                    <span>${user.role}</span>
                </div>
                <div class="profile-row">
                    <label>Member Since:</label>
                    <span>${formatDate(user.createdAt)}</span>
                </div>
            </div>
            <div class="profile-actions">
                <button id="editProfileBtn" class="btn btn-primary">Edit Profile</button>
                <button id="saveProfileBtn" class="btn btn-success" style="display:none;">Save Changes</button>
                <button id="cancelEditBtn" class="btn btn-secondary" style="display:none;">Cancel</button>
            </div>
        </div>
    `;
    
    // Add event listener for cancel button
    const cancelBtn = document.getElementById('cancelEditBtn');
    if (cancelBtn) {
        cancelBtn.addEventListener('click', cancelEditProfile);
    }
}

// Toggle edit profile mode
function toggleEditProfile() {
    const editBtn = document.getElementById('editProfileBtn');
    const saveBtn = document.getElementById('saveProfileBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const displayElements = document.querySelectorAll('[id$="Display"]');
    const inputElements = document.querySelectorAll('.edit-input');
    
    if (editBtn.style.display !== 'none') {
        // Switch to edit mode
        editBtn.style.display = 'none';
        saveBtn.style.display = 'inline-block';
        cancelBtn.style.display = 'inline-block';
        
        displayElements.forEach(el => el.style.display = 'none');
        inputElements.forEach(el => el.style.display = 'inline-block');
    }
}

// Cancel edit profile
function cancelEditProfile() {
    const editBtn = document.getElementById('editProfileBtn');
    const saveBtn = document.getElementById('saveProfileBtn');
    const cancelBtn = document.getElementById('cancelEditBtn');
    const displayElements = document.querySelectorAll('[id$="Display"]');
    const inputElements = document.querySelectorAll('.edit-input');
    
    // Switch back to display mode
    editBtn.style.display = 'inline-block';
    saveBtn.style.display = 'none';
    cancelBtn.style.display = 'none';
    
    displayElements.forEach(el => el.style.display = 'inline');
    inputElements.forEach(el => el.style.display = 'none');
    
    // Reload profile to reset any changes
    loadUserProfile();
}

// Save profile
async function saveProfile() {
    const fullName = document.getElementById('fullNameInput').value;
    const phone = document.getElementById('phoneInput').value;
    
    // Validate inputs
    if (!fullName.trim()) {
        showNotification('Full name is required', 'error');
        return;
    }
    
    if (!validatePhone(phone)) {
        showNotification('Please enter a valid 10-digit phone number', 'error');
        return;
    }
    
    try {
        const response = await fetch('http://localhost:8082/update-profile', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                userId: parseInt(localStorage.getItem('userId')),
                fullName: fullName,
                phone: phone
            })
        });
        
        const result = await response.text();
        
        if (result === 'Profile Updated Successfully') {
            showNotification('Profile updated successfully!', 'success');
            // Switch back to display mode
            cancelEditProfile();
            // Update local storage if needed
            localStorage.setItem('userName', fullName);
        } else {
            showNotification('Failed to update profile: ' + result, 'error');
        }
    } catch (error) {
        console.error('Error saving profile:', error);
        showNotification('An error occurred while updating profile', 'error');
    }
}

// Function to check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('userId') !== null;
}

// Function to get user role
function getUserRole() {
    return localStorage.getItem('userRole');
}

// Function to logout
function logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    window.location.href = 'login.html';
}