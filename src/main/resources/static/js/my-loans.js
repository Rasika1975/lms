// My Loans functionality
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
    
    // Load user's loan applications
    loadMyLoans();
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});

// Load user's loan applications
async function loadMyLoans() {
    try {
        const response = await fetch(`http://localhost:8082/my-loans/${localStorage.getItem('userId')}`);
        const loans = await response.json();
        
        const loansList = document.getElementById('loansList');
        if (!loansList) return;
        
        if (loans.length === 0) {
            loansList.innerHTML = '<p class="no-loans">You have no loan applications yet.</p>';
            return;
        }
        
        // Clear existing content
        loansList.innerHTML = '';
        
        // Create loan cards
        loans.forEach(loan => {
            const loanCard = document.createElement('div');
            loanCard.className = 'loan-card';
            
            // Format status with color
            let statusClass = '';
            let statusText = '';
            switch(loan.status) {
                case 'PENDING':
                    statusClass = 'status-pending';
                    statusText = 'Pending Review';
                    break;
                case 'APPROVED':
                    statusClass = 'status-approved';
                    statusText = 'Approved';
                    break;
                case 'REJECTED':
                    statusClass = 'status-rejected';
                    statusText = 'Rejected';
                    break;
                case 'DISBURSED':
                    statusClass = 'status-disbursed';
                    statusText = 'Disbursed';
                    break;
                default:
                    statusClass = 'status-unknown';
                    statusText = loan.status;
            }
            
            loanCard.innerHTML = `
                <div class="loan-header">
                    <div class="loan-info">
                        <h3>${loan.loanType} Loan</h3>
                        <p class="loan-amount">₹${parseFloat(loan.loanAmount).toLocaleString()}</p>
                    </div>
                    <div class="loan-status">
                        <span class="status-badge ${statusClass}">${statusText}</span>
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
                    ${loan.status === 'APPROVED' ? `
                    <div class="detail-row">
                        <span class="detail-label">Approved Date:</span>
                        <span class="detail-value">${loan.approvedDate ? formatDate(loan.approvedDate) : 'N/A'}</span>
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
                    ${loan.status === 'APPROVED' ? `
                    <button class="btn btn-secondary" onclick="viewEMISchedule(${loan.loanId})">View EMI Schedule</button>
                    ` : ''}
                </div>
            `;
            
            loansList.appendChild(loanCard);
        });
    } catch (error) {
        console.error('Error loading loans:', error);
        document.getElementById('loansList').innerHTML = '<p class="error">Failed to load loan applications. Please try again later.</p>';
    }
}

// View EMI schedule
async function viewEMISchedule(loanId) {
    try {
        const response = await fetch(`http://localhost:8082/emi-schedule/${loanId}`);
        const emis = await response.json();
        
        if (emis.length === 0) {
            alert('No EMI schedule found for this loan.');
            return;
        }
        
        // Create EMI schedule table
        let emiTable = '<table class="emi-table"><thead><tr><th>EMI #</th><th>Due Date</th><th>Amount</th><th>Status</th><th>Action</th></tr></thead><tbody>';
        
        emis.forEach(emi => {
            let statusClass = '';
            let statusText = '';
            switch(emi.status) {
                case 'PAID':
                    statusClass = 'status-paid';
                    statusText = 'Paid';
                    break;
                case 'PENDING':
                    statusClass = 'status-pending';
                    statusText = 'Pending';
                    break;
                case 'OVERDUE':
                    statusClass = 'status-overdue';
                    statusText = 'Overdue';
                    break;
                default:
                    statusClass = 'status-unknown';
                    statusText = emi.status;
            }
            
            emiTable += `
                <tr>
                    <td>${emi.emiNumber}</td>
                    <td>${formatDate(emi.dueDate)}</td>
                    <td>₹${parseFloat(emi.emiAmount).toLocaleString()}</td>
                    <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                    <td>
                        ${emi.status === 'PENDING' ? 
                            `<button class="btn btn-small" onclick="payEMI(${emi.emiId})">Pay Now</button>` : 
                            emi.status === 'OVERDUE' ? 
                            `<button class="btn btn-small btn-warning" onclick="payEMI(${emi.emiId})">Pay Now</button>` : 
                            '<span class="paid-text">Paid</span>'
                        }
                    </td>
                </tr>
            `;
        });
        
        emiTable += '</tbody></table>';
        
        // Show in modal
        document.getElementById('emiScheduleContent').innerHTML = emiTable;
        document.getElementById('emiModal').style.display = 'block';
    } catch (error) {
        console.error('Error loading EMI schedule:', error);
        alert('Failed to load EMI schedule. Please try again later.');
    }
}

// Pay EMI
async function payEMI(emiId) {
    if (!confirm('Are you sure you want to pay this EMI?')) {
        return;
    }
    
    try {
        const response = await fetch(`http://localhost:8082/pay-emi/${emiId}`, {
            method: 'POST'
        });
        
        const result = await response.text();
        
        if (result === 'EMI Paid Successfully') {
            alert('EMI paid successfully!');
            document.getElementById('emiModal').style.display = 'none';
            // Reload the EMI schedule
            setTimeout(() => {
                const loanCards = document.querySelectorAll('.loan-card');
                loanCards.forEach(card => {
                    const viewBtn = card.querySelector('.btn-secondary');
                    if (viewBtn) {
                        // Find the loanId from the card and refresh
                        const loanId = viewBtn.getAttribute('onclick').match(/\d+/)[0];
                        viewEMISchedule(loanId);
                    }
                });
            }, 1000);
        } else {
            alert('Payment failed: ' + result);
        }
    } catch (error) {
        console.error('Error paying EMI:', error);
        alert('An error occurred while processing payment. Please try again.');
    }
}

// Close modal
function closeModal() {
    document.getElementById('emiModal').style.display = 'none';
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