// Admin Dashboard functionality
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
    // Check if user is logged in and is admin
    if (!isLoggedIn() || getUserRole() !== 'ADMIN') {
        window.location.href = 'login.html';
        return;
    }
    
    // Load dashboard data
    loadAdminDashboardData();
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});

// Load admin dashboard data
async function loadAdminDashboardData() {
    try {
        // Load dashboard stats
        const statsResponse = await fetch('http://localhost:8082/admin/dashboard-stats');
        const stats = await statsResponse.json();
        
        // Display dashboard stats
        displayDashboardStats(stats);
        
        // Load recent applications
        loadRecentApplications();
        
        // Load pending applications count
        loadPendingApplicationsCount();
    } catch (error) {
        console.error('Error loading admin dashboard data:', error);
        showNotification('Failed to load dashboard data', 'error');
    }
}

// Display dashboard stats
function displayDashboardStats(stats) {
    const statsContainer = document.getElementById('dashboardStats');
    if (!statsContainer) return;
    
    statsContainer.innerHTML = `
        <div class="stats-grid">
            <div class="stat-card primary">
                <h3>${stats.totalLoans || 0}</h3>
                <p>Total Loans</p>
            </div>
            <div class="stat-card warning">
                <h3>${stats.pendingLoans || 0}</h3>
                <p>Pending Applications</p>
            </div>
            <div class="stat-card success">
                <h3>${stats.approvedLoans || 0}</h3>
                <p>Approved Loans</p>
            </div>
            <div class="stat-card danger">
                <h3>${stats.rejectedLoans || 0}</h3>
                <p>Rejected Loans</p>
            </div>
        </div>
    `;
}

// Load recent applications
async function loadRecentApplications() {
    try {
        const response = await fetch('http://localhost:8082/admin/recent-loans');
        const loans = await response.json();
        
        const recentAppsContainer = document.getElementById('recentApplications');
        if (!recentAppsContainer) return;
        
        if (loans.length === 0) {
            recentAppsContainer.innerHTML = '<p class="no-data">No recent applications</p>';
            return;
        }
        
        // Get user details for each loan
        const recentAppsHtml = await Promise.all(loans.slice(0, 5).map(async (loan) => {
            try {
                const userResponse = await fetch(`http://localhost:8082/get-user/${loan.userId}`);
                const user = await userResponse.json();
                
                return `
                    <div class="application-item">
                        <div class="app-info">
                            <h4>${loan.loanType} Loan</h4>
                            <p>by ${user.fullName}</p>
                            <small>${formatDate(loan.applicationDate)}</small>
                        </div>
                        <div class="app-status">
                            <span class="status-badge ${getStatusClass(loan.status)}">${getStatusText(loan.status)}</span>
                        </div>
                    </div>
                `;
            } catch (error) {
                // If user details fail to load, show with user ID
                return `
                    <div class="application-item">
                        <div class="app-info">
                            <h4>${loan.loanType} Loan</h4>
                            <p>User ID: ${loan.userId}</p>
                            <small>${formatDate(loan.applicationDate)}</small>
                        </div>
                        <div class="app-status">
                            <span class="status-badge ${getStatusClass(loan.status)}">${getStatusText(loan.status)}</span>
                        </div>
                    </div>
                `;
            }
        }));
        
        recentAppsContainer.innerHTML = recentAppsHtml.join('');
    } catch (error) {
        console.error('Error loading recent applications:', error);
        document.getElementById('recentApplications').innerHTML = '<p class="error">Failed to load recent applications</p>';
    }
}

// Load pending applications count
async function loadPendingApplicationsCount() {
    try {
        const response = await fetch('http://localhost:8082/admin/pending-loans');
        const pendingLoans = await response.json();
        
        const pendingCountElement = document.getElementById('pendingCount');
        if (pendingCountElement) {
            pendingCountElement.textContent = pendingLoans.length;
        }
        
        // Update pending loans link
        const pendingLink = document.querySelector('a[href="admin-pending.html"]');
        if (pendingLink && pendingLoans.length > 0) {
            pendingLink.innerHTML = `Pending Loans <span class="badge">${pendingLoans.length}</span>`;
        }
    } catch (error) {
        console.error('Error loading pending applications count:', error);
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