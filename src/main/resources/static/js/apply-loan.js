// Apply Loan functionality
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
    
    // Loan application form
    const loanForm = document.getElementById('loanForm');
    if (loanForm) {
        loanForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const loanType = document.getElementById('loanType').value;
            const loanAmount = parseFloat(document.getElementById('loanAmount').value);
            const interestRate = parseFloat(document.getElementById('interestRate').value);
            const tenure = parseInt(document.getElementById('tenure').value);
            
            // Validate inputs
            if (!loanType || !loanAmount || !interestRate || !tenure) {
                alert('Please fill in all fields');
                return;
            }
            
            if (loanAmount < 10000) {
                alert('Loan amount must be at least ₹10,000');
                return;
            }
            
            if (interestRate <= 0 || interestRate > 30) {
                alert('Interest rate must be between 1% and 30%');
                return;
            }
            
            try {
                const response = await fetch('http://localhost:8082/apply-loan', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({
                        userId: parseInt(localStorage.getItem('userId')),
                        loanType: loanType,
                        loanAmount: loanAmount,
                        interestRate: interestRate,
                        tenureMonths: tenure
                    })
                });
                
                const result = await response.text();
                
                if (result === 'Loan Application Submitted Successfully') {
                    alert('Loan application submitted successfully! Your application is under review.');
                    window.location.href = 'my-loans.html';
                } else {
                    alert('Loan application failed: ' + result);
                }
            } catch (error) {
                console.error('Loan application error:', error);
                alert('An error occurred during loan application. Please try again.');
            }
        });
    }
    
    // Logout button
    const logoutBtn = document.querySelector('.btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', logout);
    }
});

// EMI calculation function
function calculateEMI() {
    const loanAmount = parseFloat(document.getElementById('loanAmount').value);
    const interestRate = parseFloat(document.getElementById('interestRate').value);
    const tenure = parseInt(document.getElementById('tenure').value);
    
    if (!loanAmount || !interestRate || !tenure) {
        alert('Please fill in all loan details');
        return;
    }
    
    // Convert annual interest rate to monthly
    const monthlyRate = interestRate / 1200; // (interestRate / 100) / 12
    const months = tenure;
    
    // Calculate EMI using the formula: EMI = [P x R x (1+R)^N] / [(1+R)^N - 1]
    const power = Math.pow(1 + monthlyRate, months);
    const emi = (loanAmount * monthlyRate * power) / (power - 1);
    
    // Calculate total interest and total amount
    const totalAmount = emi * months;
    const totalInterest = totalAmount - loanAmount;
    
    // Display results
    document.getElementById('monthlyEmi').textContent = '₹' + Math.round(emi).toLocaleString();
    document.getElementById('totalInterest').textContent = '₹' + Math.round(totalInterest).toLocaleString();
    document.getElementById('totalAmount').textContent = '₹' + Math.round(totalAmount).toLocaleString();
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