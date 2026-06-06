'use strict';

let currentPage = 'login';
let currentLessonInterval = null;

async function navigateTo(page) {
    if (currentLessonInterval) { clearInterval(currentLessonInterval); currentLessonInterval = null; }
    currentPage = page;
    updateActiveNav(page);
    
    if (page === 'login') { renderLogin(); }
    else if (page === 'dashboard') { await renderDashboard(); }
    else if (page === 'schedule') { await renderSchedule(); }
    else if (page === 'requests') { renderRequests(); }
    else if (page === 'profile') { renderProfile(); }
    else if (page === 'admin') { renderAdmin(); }
    else if (page === 'education') { renderEducation(); }
}

function getDefaultPageByRole(role) {
    switch(role) {
        case ROLES.ADMIN: return 'admin';
        case ROLES.EDUCATION: return 'education';
        default: return 'dashboard';
    }
}

document.addEventListener('DOMContentLoaded', async () => {
    initData();
    initTheme();
    initNavigation();
    document.getElementById('themeToggle')?.addEventListener('click', toggleTheme);
    
    const modal = document.getElementById('modal');
    const modalOverlay = document.querySelector('.modal__overlay');
    const modalCloseBtn = document.getElementById('modalCloseBtn');
    if (modalOverlay) modalOverlay.addEventListener('click', closeModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && modal.style.display === 'flex') closeModal(); });
    
    const user = getCurrentUser();
    if (user) {
        updateNavVisibility();
        const defaultPage = getDefaultPageByRole(user.role);
        await navigateTo(defaultPage);
    } else {
        navigateTo('login');
    }
});