// Admin Pending Loans functionality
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
    
    // Load pending loan applications
    loadPendingLoans();
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});

// Load pending loan applications
async function loadPendingLoans() {
    try {
        const response = await fetch('http://localhost:8082/admin/pending-loans');
        const loans = await response.json();
        
        const pendingLoansList = document.getElementById('pendingLoansList');
        if (!pendingLoansList) return;
        
        if (loans.length === 0) {
            pendingLoansList.innerHTML = '<p class="no-loans">No pending loan applications.</p>';
            return;
        }
        
        // Clear existing content
        pendingLoansList.innerHTML = '';
        
        // Create loan cards
        loans.forEach(loan => {
            const loanCard = document.createElement('div');
            loanCard.className = 'loan-card';
            
            // Get user details for the loan
            loadUserDetails(loan.userId, loan, loanCard);
        });
    } catch (error) {
        console.error('Error loading pending loans:', error);
        document.getElementById('pendingLoansList').innerHTML = '<p class="error">Failed to load pending loan applications. Please try again later.</p>';
    }
}

// Load user details and update loan card
async function loadUserDetails(userId, loan, loanCard) {
    try {
        const response = await fetch(`http://localhost:8082/get-user/${userId}`);
        const user = await response.json();
        
        loanCard.innerHTML = `
            <div class="loan-header">
                <div class="loan-info">
                    <h3>${loan.loanType} Loan - ${user.fullName}</h3>
                    <p class="loan-amount">₹${parseFloat(loan.loanAmount).toLocaleString()}</p>
                </div>
                <div class="loan-status">
                    <span class="status-badge status-pending">Pending</span>
                </div>
            </div>
            <div class="loan-details">
                <div class="detail-row">
                    <span class="detail-label">Application Date:</span>
                    <span class="detail-value">${formatDate(loan.applicationDate)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Applicant Email:</span>
                    <span class="detail-value">${user.email}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Applicant Phone:</span>
                    <span class="detail-value">${user.phone}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Tenure:</span>
                    <span class="detail-value">${loan.tenureMonths} months</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Interest Rate:</span>
                    <span class="detail-value">${loan.interestRate}%</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Monthly EMI:</span>
                    <span class="detail-value">₹${parseFloat(loan.monthlyEmi).toLocaleString()}</span>
                </div>
            </div>
            <div class="loan-actions">
                <button class="btn btn-success" onclick="approveLoan(${loan.loanId})">Approve</button>
                <button class="btn btn-danger" onclick="rejectLoan(${loan.loanId})">Reject</button>
            </div>
        `;
        
        document.getElementById('pendingLoansList').appendChild(loanCard);
    } catch (error) {
        console.error('Error loading user details:', error);
        
        // Show loan card without user details
        loanCard.innerHTML = `
            <div class="loan-header">
                <div class="loan-info">
                    <h3>${loan.loanType} Loan - User ID: ${loan.userId}</h3>
                    <p class="loan-amount">₹${parseFloat(loan.loanAmount).toLocaleString()}</p>
                </div>
                <div class="loan-status">
                    <span class="status-badge status-pending">Pending</span>
                </div>
            </div>
            <div class="loan-details">
                <div class="detail-row">
                    <span class="detail-label">Application Date:</span>
                    <span class="detail-value">${formatDate(loan.applicationDate)}</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Tenure:</span>
                    <span class="detail-value">${loan.tenureMonths} months</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Interest Rate:</span>
                    <span class="detail-value">${loan.interestRate}%</span>
                </div>
                <div class="detail-row">
                    <span class="detail-label">Monthly EMI:</span>
                    <span class="detail-value">₹${parseFloat(loan.monthlyEmi).toLocaleString()}</span>
                </div>
            </div>
            <div class="loan-actions">
                <button class="btn btn-success" onclick="approveLoan(${loan.loanId})">Approve</button>
                <button class="btn btn-danger" onclick="rejectLoan(${loan.loanId})">Reject</button>
            </div>
        `;
        
        document.getElementById('pendingLoansList').appendChild(loanCard);
    }
}

// Approve loan
async function approveLoan(loanId) {
    if (!confirm('Are you sure you want to approve this loan application?')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:8082/admin/approve/${loanId}`, {
            method: 'POST'
        });
        
        const result = await response.text();
        
        if (result === 'Loan Approved Successfully') {
            alert('Loan approved successfully!');
            // Reload the pending loans list
            document.getElementById('pendingLoansList').innerHTML = '';
            loadPendingLoans();
        } else {
            alert('Approval failed: ' + result);
        }
    } catch (error) {
        console.error('Error approving loan:', error);
        alert('An error occurred while approving the loan. Please try again.');
    }
}

// Reject loan
async function rejectLoan(loanId) {
    const remarks = prompt('Please enter rejection remarks:');
    
    if (!remarks) {
        alert('Rejection requires remarks.');
        return;
    }
    
    if (!confirm('Are you sure you want to reject this loan application?')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:8082/admin/reject/${loanId}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                remarks: remarks
            })
        });
        
        const result = await response.text();
        
        if (result === 'Loan Rejected') {
            alert('Loan rejected successfully!');
            // Reload the pending loans list
            document.getElementById('pendingLoansList').innerHTML = '';
            loadPendingLoans();
        } else {
            alert('Rejection failed: ' + result);
        }
    } catch (error) {
        console.error('Error rejecting loan:', error);
        alert('An error occurred while rejecting the loan. Please try again.');
    }
}

// Format date function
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