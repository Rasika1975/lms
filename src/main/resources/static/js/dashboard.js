// User Dashboard functionality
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
    
    // Load dashboard data
    loadDashboardData();
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});

// Load dashboard data
async function loadDashboardData() {
    try {
        // Load user's loan applications
        const loansResponse = await fetch(`http://localhost:8082/my-loans/${localStorage.getItem('userId')}`);
        const loans = await loansResponse.json();
        
        // Display loan summary
        displayLoanSummary(loans);
        
        // Load user details
        loadUserDetails();
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showNotification('Failed to load dashboard data', 'error');
    }
}

// Display loan summary
function displayLoanSummary(loans) {
    const summaryContainer = document.getElementById('loanSummary');
    if (!summaryContainer) return;
    
    if (loans.length === 0) {
        summaryContainer.innerHTML = `
            <div class="no-loans-card">
                <h3>No Loan Applications</h3>
                <p>You haven't applied for any loans yet.</p>
                <a href="apply-loan.html" class="btn btn-primary">Apply for Loan</a>
            </div>
        `;
        return;
    }
    
    // Count loan statuses
    const statusCounts = {
        PENDING: 0,
        APPROVED: 0,
        REJECTED: 0,
        DISBURSED: 0
    };
    
    let totalApprovedAmount = 0;
    
    loans.forEach(loan => {
        statusCounts[loan.status]++;
        if (loan.status === 'APPROVED') {
            totalApprovedAmount += parseFloat(loan.loanAmount);
        }
    });
    
    summaryContainer.innerHTML = `
        <div class="dashboard-stats">
            <div class="stat-card">
                <h3>${loans.length}</h3>
                <p>Total Applications</p>
            </div>
            <div class="stat-card">
                <h3>${statusCounts.PENDING}</h3>
                <p>Pending</p>
            </div>
            <div class="stat-card">
                <h3>${statusCounts.APPROVED}</h3>
                <p>Approved</p>
            </div>
            <div class="stat-card">
                <h3>${formatCurrency(totalApprovedAmount)}</h3>
                <p>Approved Amount</p>
            </div>
        </div>
        
        <div class="recent-applications">
            <h3>Recent Applications</h3>
            <div class="applications-list">
                ${loans.slice(0, 3).map(loan => `
                    <div class="application-item">
                        <div class="app-info">
                            <h4>${loan.loanType} Loan</h4>
                            <p>${formatCurrency(loan.loanAmount)}</p>
                        </div>
                        <div class="app-status">
                            <span class="status-badge ${getStatusClass(loan.status)}">${getStatusText(loan.status)}</span>
                        </div>
                    </div>
                `).join('')}
            </div>
            <a href="my-loans.html" class="btn btn-outline">View All Applications</a>
        </div>
    `;
}

// Load user details
async function loadUserDetails() {
    try {
        const response = await fetch(`http://localhost:8082/get-user/${localStorage.getItem('userId')}`);
        const user = await response.json();
        
        // Update user profile section if exists
        const profileSection = document.getElementById('userProfile');
        if (profileSection) {
            profileSection.innerHTML = `
                <h3>Profile Information</h3>
                <div class="profile-details">
                    <p><strong>Name:</strong> ${user.fullName}</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Phone:</strong> ${user.phone}</p>
                    <p><strong>Aadhar:</strong> ${user.aadharNumber}</p>
                    <p><strong>PAN:</strong> ${user.panNumber}</p>
                </div>
                <a href="profile.html" class="btn btn-outline">Edit Profile</a>
            `;
        }
    } catch (error) {
        console.error('Error loading user details:', error);
    }
}

// Helper function to get status class
function getStatusClass(status) {
    switch(status) {
        case 'PENDING': return 'status-pending';
        case 'APPROVED': return 'status-approved';
        case 'REJECTED': return 'status-rejected';
        case 'DISBURSED': return 'status-disbursed';
        default: return 'status-unknown';
    }
}

// Helper function to get status text
function getStatusText(status) {
    switch(status) {
        case 'PENDING': return 'Pending';
        case 'APPROVED': return 'Approved';
        case 'REJECTED': return 'Rejected';
        case 'DISBURSED': return 'Disbursed';
        default: return status;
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