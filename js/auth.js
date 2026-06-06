'use strict';

function renderLogin() {
    const container = document.getElementById('pageContent');
    
    container.innerHTML = `
        <div class="auth-page">
            <div class="auth-card">
                <h2>Вход в систему</h2>
                <div class="tabs"><button class="tab-btn active" data-tab="login">Вход</button><button class="tab-btn" data-tab="register">Регистрация</button></div>
                <form id="loginForm" class="auth-form">
                    <div class="form-group"><label for="loginUsername">Логин</label><input type="text" id="loginUsername" required placeholder="Введите логин"></div>
                    <div class="form-group"><label for="loginPassword">Пароль</label><input type="password" id="loginPassword" required placeholder="Введите пароль"></div>
                    <div id="loginError" class="error-message"></div>
                    <button type="submit" class="btn btn-primary">Войти</button>
                </form>
                <form id="registerForm" class="auth-form" style="display:none;">
                    <div class="form-group"><label for="regFullname">ФИО</label><input type="text" id="regFullname" required placeholder="Иванов Иван Иванович"></div>
                    <div class="form-group"><label for="regGroup">Группа</label><input type="text" id="regGroup" required placeholder="ИСП-23"></div>
                    <div class="form-group"><label for="regEmail">Email</label><input type="email" id="regEmail" required placeholder="student@college.ru"></div>
                    <div class="form-group"><label for="regUsername">Логин</label><input type="text" id="regUsername" required placeholder="логин"></div>
                    <div class="form-group"><label for="regPassword">Пароль</label><input type="password" id="regPassword" required placeholder="минимум 4 символа" minlength="4"></div>
                    <div class="form-group"><label for="regAvatar">Аватар (URL)</label><input type="url" id="regAvatar" placeholder="https://example.com/avatar.jpg"></div>
                    <div id="regError" class="error-message"></div>
                    <button type="submit" class="btn btn-primary">Зарегистрироваться</button>
                </form>
            </div>
        </div>
    `;
    
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const tabBtns = document.querySelectorAll('.tab-btn');
    const loginError = document.getElementById('loginError');
    const regError = document.getElementById('regError');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            if (btn.dataset.tab === 'login') {
                loginForm.style.display = 'flex';
                registerForm.style.display = 'none';
            } else {
                loginForm.style.display = 'none';
                registerForm.style.display = 'flex';
            }
        });
    });
    
    loginForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('loginUsername').value.trim();
        const password = document.getElementById('loginPassword').value;
        const users = getUsers();
        const user = users.find(u => u.username === username);
        
        const success = !!(user && verifyPassword(password, user.password));
        logUserLogin(username, success);
        
        if (!user || !verifyPassword(password, user.password)) {
            loginError.textContent = 'Неверный логин или пароль';
            return;
        }
        
        const { password: _, ...safeUser } = user;
        setSession(safeUser);
        updateNavVisibility();
        
        let defaultPage = 'dashboard';
        if (user.role === ROLES.ADMIN) defaultPage = 'admin';
        else if (user.role === ROLES.EDUCATION) defaultPage = 'education';
        
        navigateTo(defaultPage);
    });
    
    registerForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const fullname = document.getElementById('regFullname').value.trim();
        const group = document.getElementById('regGroup').value.trim();
        const email = document.getElementById('regEmail').value.trim();
        const username = document.getElementById('regUsername').value.trim();
        const password = document.getElementById('regPassword').value;
        const avatar = document.getElementById('regAvatar').value.trim() || `${DEFAULT_AVATAR}&name=${encodeURIComponent(fullname)}`;
        
        if (password.length < 4) { regError.textContent = 'Пароль должен быть не менее 4 символов'; return; }
        
        const users = getUsers();
        if (users.find(u => u.username === username)) { regError.textContent = 'Такой логин уже существует'; return; }
        
        const newUser = { id: Date.now().toString(), username, password: hashPassword(password), fullname, group, email, avatar, role: ROLES.STUDENT };
        users.push(newUser);
        saveUsers(users);
        alert('Регистрация успешна! Теперь войдите.');
        tabBtns[0].click();
        registerForm.reset();
    });
}