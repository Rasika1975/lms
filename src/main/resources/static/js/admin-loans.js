// Admin All Loans functionality
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in and is admin
    if (!isLoggedIn() || getUserRole() !== 'ADMIN') {
        window.location.href = 'login.html';
        return;
    }
    
    // Load all loan applications
    loadAllLoans();
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});

// Load all loan applications
async function loadAllLoans() {
    try {
        const response = await fetch('http://localhost:8082/admin/all-loans');
        const loans = await response.json();
        
        const allLoansList = document.getElementById('allLoansList');
        if (!allLoansList) return;
        
        if (loans.length === 0) {
            allLoansList.innerHTML = '<p class="no-loans">No loan applications found.</p>';
            return;
        }
        
        // Clear existing content
        allLoansList.innerHTML = '';
        
        // Create loan cards
        loans.forEach(loan => {
            const loanCard = document.createElement('div');
            loanCard.className = 'loan-card';
            
            // Get user details for the loan
            loadUserDetails(loan.userId, loan, loanCard);
        });
    } catch (error) {
        console.error('Error loading all loans:', error);
        document.getElementById('allLoansList').innerHTML = '<p class="error">Failed to load loan applications. Please try again later.</p>';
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
                    <span class="status-badge ${getStatusClass(loan.status)}">${getStatusText(loan.status)}</span>
                </div>
            </div>
            <div class="loan-details">
                <div class="detail-row">
                    <span class="detail-label">Loan ID:</span>
                    <span class="detail-value">${loan.loanId}</span>
                </div>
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
                ${loan.status === 'APPROVED' && loan.approvedDate ? `
                <div class="detail-row">
                    <span class="detail-label">Approved Date:</span>
                    <span class="detail-value">${formatDate(loan.approvedDate)}</span>
                </div>
                ` : ''}
                ${loan.remarks ? `
                <div class="detail-row">
                    <span class="detail-label">Remarks:</span>
                    <span class="detail-value">${loan.remarks}</span>
                </div>
                ` : ''}
            </div>
            <div class="loan-actions">
                ${loan.status === 'PENDING' ? `
                <button class="btn btn-success" onclick="approveLoan(${loan.loanId})">Approve</button>
                <button class="btn btn-danger" onclick="rejectLoan(${loan.loanId})">Reject</button>
                ` : ''}
            </div>
        `;
        
        document.getElementById('allLoansList').appendChild(loanCard);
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
                    <span class="status-badge ${getStatusClass(loan.status)}">${getStatusText(loan.status)}</span>
                </div>
            </div>
            <div class="loan-details">
                <div class="detail-row">
                    <span class="detail-label">Loan ID:</span>
                    <span class="detail-value">${loan.loanId}</span>
                </div>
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
                ${loan.status === 'APPROVED' && loan.approvedDate ? `
                <div class="detail-row">
                    <span class="detail-label">Approved Date:</span>
                    <span class="detail-value">${formatDate(loan.approvedDate)}</span>
                </div>
                ` : ''}
                ${loan.remarks ? `
                <div class="detail-row">
                    <span class="detail-label">Remarks:</span>
                    <span class="detail-value">${loan.remarks}</span>
                </div>
                ` : ''}
            </div>
            <div class="loan-actions">
                ${loan.status === 'PENDING' ? `
                <button class="btn btn-success" onclick="approveLoan(${loan.loanId})">Approve</button>
                <button class="btn btn-danger" onclick="rejectLoan(${loan.loanId})">Reject</button>
                ` : ''}
            </div>
        `;
        
        document.getElementById('allLoansList').appendChild(loanCard);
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
            // Reload the all loans list
            document.getElementById('allLoansList').innerHTML = '';
            loadAllLoans();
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
            // Reload the all loans list
            document.getElementById('allLoansList').innerHTML = '';
            loadAllLoans();
        } else {
            alert('Rejection failed: ' + result);
        }
    } catch (error) {
        console.error('Error rejecting loan:', error);
        alert('An error occurred while rejecting the loan. Please try again.');
    }
}

// Filter loans by status
function filterLoans() {
    const filterValue = document.getElementById('statusFilter').value;
    
    const loanCards = document.querySelectorAll('.loan-card');
    loanCards.forEach(card => {
        const statusBadge = card.querySelector('.status-badge');
        const statusText = statusBadge.textContent.trim();
        
        if (filterValue === 'all' || statusText === getStatusText(filterValue)) {
            card.style.display = 'block';
        } else {
            card.style.display = 'none';
        }
    });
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