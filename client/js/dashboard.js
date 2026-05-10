// dashboard.js - Handles dashboard logic
const API = '/api';
const token = localStorage.getItem('token');
if (!token) window.location.href = 'login.html';

const headers = { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token };

// Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.onclick = () => {
        localStorage.removeItem('token');
        window.location.href = 'login.html';
    };
}

// Fetch profile and wallet
async function loadProfile() {
    try {
        const res = await fetch(API + '/auth/profile', { headers });
        const user = await res.json();
        document.getElementById('walletBalance').textContent = '₦' + (user.walletBalance || 0);
    } catch (err) {
        if (err instanceof Response) {
            err.json().then(data => {
                document.getElementById('dashboardError').textContent = data.message || 'Failed to load wallet.';
            });
        } else {
            document.getElementById('dashboardError').textContent = 'Network error.';
        }
    }
}

// Fetch savings goals
async function loadSavings() {
    try {
        const res = await fetch(API + '/savings', { headers });
        const savings = await res.json();
        const list = document.getElementById('savingsList');
        list.innerHTML = '';
        savings.forEach(goal => {
            const div = document.createElement('div');
            div.className = 'savings-goal' + (goal.completed ? ' completed' : '');
            div.innerHTML = `<strong>${goal.title}</strong> - ₦${goal.currentAmount} / ₦${goal.targetAmount} ${goal.completed ? '<span class="badge">Completed</span>' : ''}
                <form class="addMoneyForm">
                    <input type="number" name="amount" min="1" placeholder="Add ₦" required ${goal.completed ? 'disabled' : ''}>
                    <button type="submit" class="btn-gradient" ${goal.completed ? 'disabled' : ''}>Add</button>
                </form>`;
            // Add money handler
            div.querySelector('.addMoneyForm').onsubmit = async (e) => {
                e.preventDefault();
                const amount = Number(e.target.amount.value);
                if (!amount || amount <= 0) return;
                try {
                    const res = await fetch(API + '/savings/' + goal._id, {
                        method: 'PATCH',
                        headers,
                        body: JSON.stringify({ amount })
                    });
                    const data = await res.json();
                    if (res.ok) {
                        loadSavings();
                        loadProfile();
                    } else {
                        document.getElementById('dashboardError').textContent = data.message;
                    }
                } catch (err) {
                    document.getElementById('dashboardError').textContent = 'Network error.';
                }
            };
            list.appendChild(div);
        });
    } catch (err) {
        document.getElementById('dashboardError').textContent = 'Failed to load savings.';
    }
}

// Fetch transactions
async function loadTransactions() {
    try {
        const res = await fetch(API + '/transactions', { headers });
        const txs = await res.json();
        const list = document.getElementById('transactionsList');
        list.innerHTML = '';
        txs.forEach(tx => {
            const div = document.createElement('div');
            div.className = 'transaction-card';
            div.innerHTML = `<span>${tx.type.toUpperCase()}</span> <span>₦${tx.amount}</span> <span>${new Date(tx.createdAt).toLocaleString()}</span>`;
            list.appendChild(div);
        });
    } catch (err) {
        document.getElementById('dashboardError').textContent = 'Failed to load transactions.';
    }
}

// Create savings goal
const createSavingsForm = document.getElementById('createSavingsForm');
if (createSavingsForm) {
    createSavingsForm.onsubmit = async (e) => {
        e.preventDefault();
        const title = createSavingsForm.title.value;
        const targetAmount = Number(createSavingsForm.targetAmount.value);
        if (!title || !targetAmount || targetAmount <= 0) return;
        try {
            const res = await fetch(API + '/savings/create', {
                method: 'POST',
                headers,
                body: JSON.stringify({ title, targetAmount })
            });
            const data = await res.json();
            if (res.ok) {
                loadSavings();
            } else {
                document.getElementById('dashboardError').textContent = data.message;
            }
        } catch (err) {
            document.getElementById('dashboardError').textContent = 'Network error.';
        }
    };
}

// Deposit
const depositBtn = document.getElementById('depositBtn');
if (depositBtn) {
    depositBtn.onclick = async () => {
        const amount = prompt('Enter deposit amount (₦):');
        if (!amount || isNaN(amount) || Number(amount) <= 0) return;
        try {
            const res = await fetch(API + '/wallet/deposit', {
                method: 'POST',
                headers,
                body: JSON.stringify({ amount: Number(amount) })
            });
            const data = await res.json();
            if (res.ok) {
                loadProfile();
                loadTransactions();
            } else {
                document.getElementById('dashboardError').textContent = data.message;
            }
        } catch (err) {
            document.getElementById('dashboardError').textContent = 'Network error.';
        }
    };
}

// Withdraw
const withdrawBtn = document.getElementById('withdrawBtn');
if (withdrawBtn) {
    withdrawBtn.onclick = async () => {
        const amount = prompt('Enter withdrawal amount (₦):');
        if (!amount || isNaN(amount) || Number(amount) <= 0) return;
        const pin = prompt('Enter your 4-digit PIN:');
        if (!pin || pin.length < 4) {
            document.getElementById('dashboardError').textContent = 'PIN is required for withdrawal.';
            return;
        }
        try {
            const res = await fetch(API + '/wallet/withdraw', {
                method: 'POST',
                headers,
                body: JSON.stringify({ amount: Number(amount), pin })
            });
            const data = await res.json();
            if (res.ok) {
                loadProfile();
                loadTransactions();
            } else {
                document.getElementById('dashboardError').textContent = data.message;
            }
        } catch (err) {
            document.getElementById('dashboardError').textContent = 'Network error.';
        }
    };
}

// Initial load
loadProfile();
loadSavings();
loadTransactions();
