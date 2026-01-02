// General utility functions for the LMS application

// Function to check if user is logged in
function isLoggedIn() {
    return localStorage.getItem('userId') !== null;
}

// Function to get user role
function getUserRole() {
    return localStorage.getItem('userRole');
}

// Function to get user ID
function getUserId() {
    return localStorage.getItem('userId');
}

// Function to logout
function logout() {
    localStorage.removeItem('userId');
    localStorage.removeItem('userRole');
    localStorage.removeItem('userEmail');
    localStorage.removeItem('userName');
    window.location.href = 'login.html';
}

// Function to format currency
function formatCurrency(amount) {
    return '₹' + parseFloat(amount).toLocaleString('en-IN');
}

// Function to format date
function formatDate(dateString) {
    if (!dateString) return 'N/A';
    
    // Handle both date formats (ISO string and LocalDateTime string)
    let date;
    if (dateString.includes('T')) {
        // If it's an ISO string with time, just take the date part
        date = new Date(dateString.split('T')[0]);
    } else {
        // If it's just a date string
        date = new Date(dateString);
    }
    
    return date.toLocaleDateString('en-IN');
}

// Function to validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Function to validate phone number (10 digits)
function validatePhone(phone) {
    return /^\d{10}$/.test(phone);
}

// Function to validate Aadhar number (12 digits)
function validateAadhar(aadhar) {
    return /^\d{12}$/.test(aadhar);
}

// Function to validate PAN number (10 characters: 5 letters, 4 digits, 1 letter)
function validatePAN(pan) {
    return /^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan);
}

// Function to show notification
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.textContent = message;
    
    // Add style for notification
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 15px 20px;
        border-radius: 5px;
        color: white;
        font-weight: bold;
        z-index: 10000;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        animation: slideIn 0.3s ease-out;
    `;
    
    // Add type-specific colors
    switch(type) {
        case 'success':
            notification.style.backgroundColor = '#4CAF50';
            break;
        case 'error':
            notification.style.backgroundColor = '#f44336';
            break;
        case 'warning':
            notification.style.backgroundColor = '#ff9800';
            break;
        default:
            notification.style.backgroundColor = '#2196F3';
    }
    
    // Add to document
    document.body.appendChild(notification);
    
    // Remove after 3 seconds
    setTimeout(() => {
        notification.remove();
    }, 3000);
}

// Function to create loading spinner
function showLoading(element) {
    const spinner = document.createElement('div');
    spinner.className = 'loading-spinner';
    spinner.innerHTML = `
        <div class="spinner"></div>
        <span>Loading...</span>
    `;
    
    // Style the spinner
    spinner.style.cssText = `
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        padding: 20px;
        color: #333;
    `;
    
    spinner.querySelector('.spinner').style.cssText = `
        border: 4px solid #f3f3f3;
        border-top: 4px solid #3498db;
        border-radius: 50%;
        width: 30px;
        height: 30px;
        animation: spin 1s linear infinite;
    `;
    
    // Replace element content with spinner
    const originalContent = element.innerHTML;
    element.innerHTML = '';
    element.appendChild(spinner);
    
    return () => {
        element.innerHTML = originalContent;
    };
}