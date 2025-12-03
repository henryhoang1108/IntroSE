// DOM Elements
const navItems = document.querySelectorAll('.nav-item');
const sections = document.querySelectorAll('.section');
const menuToggle = document.querySelector('.menu-toggle');
const sidebar = document.querySelector('.sidebar');
const addHouseholdBtn = document.getElementById('addHouseholdBtn');
const addResidentBtn = document.getElementById('addResidentBtn');
const modal = document.getElementById('addHouseholdModal');
const closeButtons = document.querySelectorAll('.close-btn');
const closeModals = document.querySelectorAll('.close-modal');
const pageTitle = document.getElementById('page-title');

// Authentication State Management
class AuthManager {
    constructor() {
        this.isLoggedIn = false;
        this.currentUser = null;
        this.init();
    }

    init() {
        const savedUser = localStorage.getItem('loggedInUser');
        if (savedUser) {
            this.isLoggedIn = true;
            this.currentUser = JSON.parse(savedUser);
            this.showDashboard();
        } else {
            this.showLogin();
        }
    }

    login(username, password) {
        if (username === 'admin' && password === 'admin') {
            this.currentUser = {
                username: username,
                displayName: 'Quản Trị Viên'
            };
            this.isLoggedIn = true;
            localStorage.setItem('loggedInUser', JSON.stringify(this.currentUser));
            this.showDashboard();
            return true;
        }
        return false;
    }

    logout() {
        this.isLoggedIn = false;
        this.currentUser = null;
        localStorage.removeItem('loggedInUser');
        this.showLogin();
    }

    showDashboard() {
        const loginPage = document.getElementById('loginPage');
        const mainApp = document.getElementById('mainApp');
        
        if (loginPage) {
            loginPage.classList.remove('active');
        }
        if (mainApp) {
            mainApp.classList.add('active');
        }
        
        if (this.currentUser) {
            const displayNameElement = document.getElementById('displayName');
            if (displayNameElement) {
                displayNameElement.textContent = this.currentUser.displayName;
            }
        }
    }

    showLogin() {
        const loginPage = document.getElementById('loginPage');
        const mainApp = document.getElementById('mainApp');
        
        if (loginPage) {
            loginPage.classList.add('active');
        }
        if (mainApp) {
            mainApp.classList.remove('active');
        }
        
        // Clear form
        const form = document.getElementById('loginForm');
        if (form) {
            form.reset();
        }
    }
}

// Initialize Auth Manager
const authManager = new AuthManager();

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        
        const username = document.getElementById('username').value.trim();
        const password = document.getElementById('password').value.trim();
        
        if (authManager.login(username, password)) {
            loginForm.reset();
        } else {
            alert('Sai tài khoản hoặc mật khẩu!\n\nVui lòng nhập:\nTài khoản: admin\nMật khẩu: admin');
            document.getElementById('password').value = '';
            document.getElementById('username').focus();
        }
    });
}

// Logout Button Handler
const logoutBtn = document.querySelector('.logout-btn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (confirm('Bạn chắc chắn muốn đăng xuất?')) {
            authManager.logout();
        }
    });
}

// Navigation
navItems.forEach(item => {
    item.addEventListener('click', (e) => {
        e.preventDefault();
        
        const sectionId = item.dataset.section;
        
        // Remove active class
        navItems.forEach(nav => nav.classList.remove('active'));
        sections.forEach(section => section.classList.remove('active'));
        
        // Add active class
        item.classList.add('active');
        const section = document.getElementById(sectionId);
        if (section) {
            section.classList.add('active');
            
            // Update page title
            const titleMap = {
                dashboard: 'Dashboard',
                households: 'Quản Lý Hộ Khẩu',
                residents: 'Quản Lý Nhân Khẩu',
                reports: 'Báo Cáo Thống Kê',
                settings: 'Cài Đặt Hệ Thống'
            };
            pageTitle.textContent = titleMap[sectionId] || 'Dashboard';
        }
        
        // Close sidebar on mobile
        if (window.innerWidth <= 768) {
            sidebar.classList.remove('show');
        }
    });
});

// Menu toggle for mobile
menuToggle.addEventListener('click', () => {
    sidebar.classList.toggle('show');
});

// Close sidebar when clicking outside
document.addEventListener('click', (e) => {
    if (!sidebar.contains(e.target) && !menuToggle.contains(e.target)) {
        sidebar.classList.remove('show');
    }
});

// Modal Functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('show');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
}

// Add Household
addHouseholdBtn.addEventListener('click', () => {
    openModal('addHouseholdModal');
});

// Add Resident
addResidentBtn.addEventListener('click', () => {
    alert('Chức năng thêm nhân khẩu sẽ mở modal tương tự');
});

// Close Modal Buttons
closeButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    });
});

closeModals.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const modal = e.target.closest('.modal');
        if (modal) {
            modal.classList.remove('show');
            document.body.style.overflow = 'auto';
        }
    });
});

// Close modal on outside click
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('modal')) {
        e.target.classList.remove('show');
        document.body.style.overflow = 'auto';
    }
});

// Form submission
const saveBtn = document.querySelector('.modal-footer .btn-primary');
if (saveBtn) {
    saveBtn.addEventListener('click', () => {
        const form = document.querySelector('#addHouseholdModal form');
        if (form) {
            console.log('[v0] Form submitted');
            alert('Hộ khẩu mới đã được thêm thành công!');
            closeModal('addHouseholdModal');
            form.reset();
        }
    });
}

// Table Actions
const tableButtons = document.querySelectorAll('.data-table .icon-btn');
tableButtons.forEach(btn => {
    btn.addEventListener('click', (e) => {
        const icon = e.currentTarget.querySelector('i');
        const row = e.currentTarget.closest('tr');
        const firstTd = row.querySelector('td:first-child');
        
        if (icon.classList.contains('fa-eye')) {
            alert('Xem chi tiết: ' + firstTd.textContent);
        } else if (icon.classList.contains('fa-edit')) {
            alert('Chỉnh sửa: ' + firstTd.textContent);
        } else if (icon.classList.contains('fa-trash')) {
            if (confirm('Bạn có chắc muốn xóa?')) {
                alert('Đã xóa: ' + firstTd.textContent);
            }
        }
    });
});

// Search/Filter
const filterInputs = document.querySelectorAll('.filter-input');
filterInputs.forEach(input => {
    input.addEventListener('keyup', () => {
        const searchText = input.value.toLowerCase();
        const table = input.closest('.section').querySelector('.data-table');
        
        if (table) {
            const rows = table.querySelectorAll('tbody tr');
            rows.forEach(row => {
                const text = row.textContent.toLowerCase();
                row.style.display = text.includes(searchText) ? '' : 'none';
            });
        }
    });
});

// Settings Save
const settingsForm = document.querySelectorAll('.settings-card');
settingsForm.forEach(card => {
    const button = card.querySelector('.btn-primary');
    if (button) {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            alert('Cài đặt đã được lưu thành công!');
        });
    }
});

// Charts placeholder (you can integrate real charts here)
function initCharts() {
    const ageChart = document.getElementById('ageChart');
    const statusChart = document.getElementById('statusChart');
    
    if (ageChart && statusChart) {
        console.log('[v0] Charts initialized');
    }
}

// Initialize on load
window.addEventListener('load', () => {
    initCharts();
    // Set first nav item as active
    if (navItems.length > 0) {
        navItems[0].click();
    }
});

// Responsive adjustments
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        sidebar.classList.remove('show');
    }
});
