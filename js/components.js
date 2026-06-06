'use strict';

function initTheme() {
    const savedTheme = localStorage.getItem(STORAGE_KEYS.THEME);
    if (savedTheme === 'light') {
        document.body.classList.add('light-theme');
    } else {
        document.body.classList.remove('light-theme');
    }
}

function toggleTheme() {
    document.body.classList.toggle('light-theme');
    localStorage.setItem(STORAGE_KEYS.THEME, document.body.classList.contains('light-theme') ? 'light' : 'dark');
}

function updateNavVisibility() {
    const user = getCurrentUser();
    const navList = document.getElementById('mainNavList');
    if (!navList) return;
    
    if (!user) {
        navList.innerHTML = '';
        return;
    }
    
    let links = [];
    
    if (user.role === ROLES.ADMIN) {
        links = [
            { page: 'admin', icon: 'fa-shield-alt', name: 'Админ панель' },
            { page: 'profile', icon: 'fa-user', name: 'Профиль' }
        ];
    } else if (user.role === ROLES.EDUCATION) {
        links = [
            { page: 'education', icon: 'fa-chalkboard-user', name: 'Учебная часть' },
            { page: 'profile', icon: 'fa-user', name: 'Профиль' }
        ];
    } else {
        links = [
            { page: 'dashboard', icon: 'fa-tachometer-alt', name: 'Главная' },
            { page: 'schedule', icon: 'fa-calendar-alt', name: 'Расписание' },
            { page: 'requests', icon: 'fa-file-alt', name: 'Заявки' },
            { page: 'profile', icon: 'fa-user', name: 'Профиль' }
        ];
    }
    
    navList.innerHTML = links.map(link => `
        <li class="nav__item">
            <a href="#" data-page="${link.page}" class="nav__link">
                <i class="fas ${link.icon}"></i>
                <span>${link.name}</span>
            </a>
        </li>
    `).join('');
    
    navList.innerHTML += `
        <li class="nav__item">
            <a href="#" id="logoutBtn" class="nav__link">
                <i class="fas fa-sign-out-alt"></i>
                <span>Выйти</span>
            </a>
        </li>
    `;
    
    document.querySelectorAll('.nav__link[data-page]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            navigateTo(link.dataset.page);
        });
    });
    
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            clearSession();
            navigateTo('login');
            updateNavVisibility();
        });
    }
}

function updateActiveNav(page) {
    document.querySelectorAll('.nav__link[data-page]').forEach(link => {
        if (link.dataset.page === page) {
            link.style.color = 'var(--accent-color)';
            link.style.background = 'rgba(0,212,255,0.1)';
        } else {
            link.style.color = '';
            link.style.background = '';
        }
    });
}

function initNavigation() {
    const menuToggle = document.getElementById('mobileMenuToggle');
    const mainNav = document.getElementById('mainNav');
    if (menuToggle && mainNav) {
        menuToggle.addEventListener('click', () => { mainNav.classList.toggle('open'); });
    }
}