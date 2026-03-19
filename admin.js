/**
 * VQuint Console — Core Management Logic
 */

document.addEventListener('DOMContentLoaded', () => {
    initTabNavigation();
    initRowInteraction();
    animateStats();
    initMobileMenu();
});

/**
 * Mobile Menu Logic
 */
function initMobileMenu() {
    const menuToggle = document.getElementById('mobile-menu-toggle');
    const sidebar = document.getElementById('admin-sidebar');
    const overlay = document.getElementById('sidebar-overlay');

    if (menuToggle && sidebar && overlay) {
        function toggleMenu() {
            sidebar.classList.toggle('open');
            overlay.classList.toggle('active');
            document.body.style.overflow = sidebar.classList.contains('open') ? 'hidden' : '';
        }

        menuToggle.addEventListener('click', toggleMenu);
        overlay.addEventListener('click', toggleMenu);
        
        // Close menu when a navigation item is clicked
        const navBtns = sidebar.querySelectorAll('.nav-btn');
        navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                if(window.innerWidth <= 768 && sidebar.classList.contains('open')) {
                    toggleMenu();
                }
            });
        });
    }
}

/**
 * Tab Switching Logic
 */
function initTabNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    const activeTitle = document.getElementById('active-tab-title');

    navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const tabId = btn.getAttribute('data-tab');
            
            // Toggle active classes
            navBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            btn.classList.add('active');
            const targetTab = document.getElementById(`tab-${tabId}`);
            if (targetTab) targetTab.classList.add('active');
            
            // Update breadcrumb
            if (activeTitle) {
                // Get the text node only, excluding the badge-count
                let cleanText = btn.cloneNode(true);
                const badge = cleanText.querySelector('.badge-count');
                if (badge) badge.remove();
                activeTitle.textContent = cleanText.innerText.trim();
            }
        });
    });
}

/**
 * Row Interaction & Modal Logic
 */
function initRowInteraction() {
    const rows = document.querySelectorAll('.data-row');
    rows.forEach(row => {
        row.addEventListener('click', (e) => {
            // Don't trigger if an action button was clicked
            if (e.target.closest('.action-cluster')) return;
            
            const clientName = row.querySelector('.client-name').textContent;
            const destination = row.cells[2].textContent;
            
            openModal(clientName, destination);
        });
    });
}

function openModal(name, dest) {
    const modal = document.getElementById('detail-modal');
    document.getElementById('modal-client-name').textContent = name;
    document.getElementById('modal-dest').textContent = dest;
    
    modal.classList.add('active');
}

function closeModal() {
    const modal = document.getElementById('detail-modal');
    modal.classList.remove('active');
}

/**
 * Management Table Actions
 */
function updateRowStatus(btn, status) {
    const row = btn.closest('tr');
    const statusPill = row.querySelector('.status-pill');
    const clientName = row.querySelector('.client-name').textContent;

    // Visual feedback
    statusPill.textContent = status;
    statusPill.className = `status-pill ${status.toLowerCase()}`;
    
    // Animate row
    row.style.background = 'rgba(197, 160, 89, 0.05)';
    setTimeout(() => {
        row.style.background = '';
    }, 1000);

    showToast(`Inquiry for ${clientName} updated to ${status}.`);
}

/**
 * Global Notifications (Toasts)
 */
function showToast(message) {
    const container = document.getElementById('toast-container');
    if (!container) return;

    const toast = document.createElement('div');
    toast.className = 'toast';
    toast.innerHTML = message;

    container.appendChild(toast);

    // Auto remove
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transform = 'translateY(10px)';
        setTimeout(() => toast.remove(), 500);
    }, 4000);
}

/**
 * Statistics Animation
 */
function animateStats() {
    const stats = document.querySelectorAll('.stat-value');
    stats.forEach(stat => {
        const targetValue = stat.textContent;
        // Mocking a quick shimmer effect on load
        stat.style.opacity = '0';
        setTimeout(() => {
            stat.style.transition = 'opacity 1s ease';
            stat.style.opacity = '1';
        }, 100);
    });
}
