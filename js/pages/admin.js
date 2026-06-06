'use strict';

function getOnlineUsers() {
    const sessionKey = STORAGE_KEYS.SESSION;
    let onlineCount = 0;
    
    for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key === STORAGE_KEYS.SESSION) {
            try {
                const userData = JSON.parse(sessionStorage.getItem(key));
                if (userData && userData.id) {
                    onlineCount++;
                }
            } catch(e) {}
        }
    }
    
    const allUsers = getUsers();
    const onlineUsers = [];
    
    for (let i = 0; i < sessionStorage.length; i++) {
        const key = sessionStorage.key(i);
        if (key === STORAGE_KEYS.SESSION) {
            try {
                const userData = JSON.parse(sessionStorage.getItem(key));
                if (userData && userData.id) {
                    const fullUser = allUsers.find(u => u.id === userData.id);
                    if (fullUser) {
                        onlineUsers.push(fullUser);
                    }
                }
            } catch(e) {}
        }
    }
    
    return { count: onlineUsers.length, users: onlineUsers };
}

function renderAdmin() {
    const user = getCurrentUser();
    if (user.role !== ROLES.ADMIN) { navigateTo('profile'); return; }
    
    const container = document.getElementById('pageContent');
    container.innerHTML = `
        <div class="admin-page">
            <h1><i class="fas fa-shield-alt"></i> Панель администратора</h1>
            
            <div class="admin-stats-cards">
                <div class="admin-stat-card">
                    <div class="admin-stat-icon"><i class="fas fa-users"></i></div>
                    <div class="admin-stat-info">
                        <h3>Всего пользователей</h3>
                        <p id="totalUsersCount">0</p>
                    </div>
                </div>
                <div class="admin-stat-card online">
                    <div class="admin-stat-icon"><i class="fas fa-circle"></i></div>
                    <div class="admin-stat-info">
                        <h3>Пользователей онлайн</h3>
                        <p id="onlineUsersCount">0</p>
                    </div>
                </div>
                <div class="admin-stat-card">
                    <div class="admin-stat-icon"><i class="fas fa-file-alt"></i></div>
                    <div class="admin-stat-info">
                        <h3>Всего заявок</h3>
                        <p id="totalRequestsCount">0</p>
                    </div>
                </div>
            </div>
            
            <div class="online-users-list">
                <h3><i class="fas fa-circle" style="color: #22c55e; font-size: 0.7rem;"></i> Сейчас онлайн</h3>
                <div id="onlineUsersList" class="online-users-grid"></div>
            </div>
            
            <div class="admin-tabs">
                <button class="admin-tab active" data-tab="users">👥 Управление пользователями</button>
                <button class="admin-tab" data-tab="schedule">📅 Редактирование расписания</button>
                <button class="admin-tab" data-tab="logins">📊 История входов</button>
                <button class="admin-tab" data-tab="actions">📝 История действий</button>
            </div>
            <div id="adminTabContent"></div>
        </div>
    `;
    
    const users = getUsers();
    const allRequests = getAllRequests();
    const onlineData = getOnlineUsers();
    
    document.getElementById('totalUsersCount').textContent = users.length;
    document.getElementById('onlineUsersCount').textContent = onlineData.count;
    document.getElementById('totalRequestsCount').textContent = allRequests.length;
    
    const onlineListDiv = document.getElementById('onlineUsersList');
    if (onlineData.users.length === 0) {
        onlineListDiv.innerHTML = '<p class="no-online">Нет пользователей онлайн</p>';
    } else {
        onlineListDiv.innerHTML = onlineData.users.map(u => `
            <div class="online-user-card">
                <img src="${u.avatar}" alt="${u.fullname}" class="online-user-avatar">
                <div class="online-user-info">
                    <div class="online-user-name">${escapeHtml(u.fullname)}</div>
                    <div class="online-user-role role-badge role-${u.role}">${u.role === ROLES.ADMIN ? 'Админ' : u.role === ROLES.EDUCATION ? 'Учебная часть' : 'Студент'}</div>
                </div>
                <div class="online-status"></div>
            </div>
        `).join('');
    }
    
    const tabs = document.querySelectorAll('.admin-tab');
    const content = document.getElementById('adminTabContent');
    
    function loadTab(tabName) {
        if (tabName === 'users') renderUsersTab(content);
        else if (tabName === 'schedule') renderScheduleEditTab(content);
        else if (tabName === 'logins') renderLoginsTab(content);
        else if (tabName === 'actions') renderActionsTab(content);
    }
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            loadTab(tab.dataset.tab);
        });
    });
    loadTab('users');
}

function renderUsersTab(container) {
    const users = getUsers();
    container.innerHTML = `
        <div class="users-management">
            <div class="users-header">
                <h3>Список пользователей</h3>
                <button class="btn btn-primary" id="addUserBtn"><i class="fas fa-plus"></i> Добавить пользователя</button>
            </div>
            <div class="users-table-wrapper">
                <table class="users-table">
                    <thead>
                        <tr><th>ID</th><th>Логин</th><th>ФИО</th><th>Группа</th><th>Роль</th><th>Email</th><th>Действия</th></tr>
                    </thead>
                    <tbody id="usersTableBody">
                        ${users.map(u => `
                            <tr data-user-id="${u.id}">
                                <td>${u.id}</td>
                                <td>${escapeHtml(u.username)}</td>
                                <td>${escapeHtml(u.fullname)}</td>
                                <td>${escapeHtml(u.group || '-')}</td>
                                <td><span class="role-badge role-${u.role}">${u.role === ROLES.ADMIN ? 'Админ' : u.role === ROLES.EDUCATION ? 'Учебная часть' : 'Студент'}</span></td>
                                <td>${escapeHtml(u.email)}</td>
                                <td>
                                    <button class="btn-icon edit-user" data-id="${u.id}" title="Редактировать"><i class="fas fa-edit"></i></button>
                                    <button class="btn-icon delete-user" data-id="${u.id}" title="Удалить"><i class="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
    
    document.querySelectorAll('.edit-user').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const user = getUsers().find(u => u.id === userId);
            openUserEditModal(user);
        });
    });
    
    document.querySelectorAll('.delete-user').forEach(btn => {
        btn.addEventListener('click', () => {
            const userId = btn.dataset.id;
            const userToDelete = getUsers().find(u => u.id === userId);
            if (userToDelete && userToDelete.username === 'admin') {
                alert('Нельзя удалить главного администратора!');
                return;
            }
            openModal('Подтверждение', `Удалить пользователя "${userToDelete?.fullname}"?`, () => {
                deleteUser(userId);
                renderUsersTab(container);
                logUserAction(getCurrentUser().id, 'delete_user', `Удалён пользователь ${userId}`);
            });
        });
    });
    
    document.getElementById('addUserBtn')?.addEventListener('click', () => openUserEditModal(null));
}

function openUserEditModal(user) {
    const isEdit = !!user;
    const roleOptions = [
        { value: ROLES.STUDENT, label: 'Студент' },
        { value: ROLES.EDUCATION, label: 'Учебная часть' },
        { value: ROLES.ADMIN, label: 'Администратор' }
    ];
    
    const modalHtml = `
        <h3>${isEdit ? 'Редактирование пользователя' : 'Добавление пользователя'}</h3>
        <form id="userEditForm">
            <div class="form-group"><label>Логин</label><input type="text" id="editUsername" value="${user?.username || ''}" ${isEdit ? 'readonly' : 'required'}></div>
            <div class="form-group"><label>ФИО</label><input type="text" id="editFullname" value="${user?.fullname || ''}" required></div>
            <div class="form-group"><label>Группа (для студента)</label><input type="text" id="editGroup" value="${user?.group || ''}" placeholder="Например: ИСП-23"></div>
            <div class="form-group"><label>Email</label><input type="email" id="editEmail" value="${user?.email || ''}" required></div>
            <div class="form-group"><label>Роль</label>
                <select id="editRole">
                    ${roleOptions.map(opt => `<option value="${opt.value}" ${user?.role === opt.value ? 'selected' : ''}>${opt.label}</option>`).join('')}
                </select>
            </div>
            <div class="form-group"><label>Пароль ${isEdit ? '(оставьте пустым, чтобы не менять)' : ''}</label>
                <input type="password" id="editPassword" placeholder="${isEdit ? 'Введите новый пароль' : 'Введите пароль'}">
            </div>
            <div class="modal-buttons">
                <button type="button" class="btn btn-secondary" id="cancelModalBtn">Отмена</button>
                <button type="submit" class="btn btn-primary">Сохранить</button>
            </div>
        </form>
    `;
    
    const tempDiv = document.createElement('div');
    tempDiv.innerHTML = modalHtml;
    const form = tempDiv.querySelector('#userEditForm');
    
    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const username = document.getElementById('editUsername').value.trim();
        const fullname = document.getElementById('editFullname').value.trim();
        const group = document.getElementById('editGroup').value.trim();
        const email = document.getElementById('editEmail').value.trim();
        const role = document.getElementById('editRole').value;
        const password = document.getElementById('editPassword').value;
        
        if (isEdit) {
            const updates = { fullname, group, email, role };
            if (password) updates.password = hashPassword(password);
            updateUser(user.id, updates);
            logUserAction(getCurrentUser().id, 'edit_user', `Отредактирован пользователь ${username}`);
            alert('Пользователь обновлён!');
        } else {
            if (!username || !fullname || !email) {
                alert('Заполните все обязательные поля!');
                return;
            }
            const users = getUsers();
            if (users.find(u => u.username === username)) {
                alert('Пользователь с таким логином уже существует!');
                return;
            }
            if (!password) {
                alert('Введите пароль для нового пользователя!');
                return;
            }
            const newUser = {
                id: Date.now().toString(),
                username,
                password: hashPassword(password),
                fullname,
                group: role === ROLES.STUDENT ? group : '',
                email,
                role,
                avatar: `${DEFAULT_AVATAR}&name=${encodeURIComponent(fullname)}`
            };
            users.push(newUser);
            saveUsers(users);
            logUserAction(getCurrentUser().id, 'add_user', `Добавлен пользователь ${username} с ролью ${role}`);
            alert('Пользователь добавлен!');
        }
        closeModal();
        renderUsersTab(document.getElementById('adminTabContent'));
    });
    
    form.querySelector('#cancelModalBtn').addEventListener('click', closeModal);
    openModalWithContent(form, null);
}

function renderScheduleEditTab(container) {
    container.innerHTML = `
        <div class="schedule-edit">
            <h3>Редактирование расписания</h3>
            <div class="schedule-edit-info"><p><i class="fas fa-info-circle"></i> Выберите группу и день для редактирования</p></div>
            <div class="schedule-edit-controls">
                <div class="form-group"><label>Группа</label><select id="editGroupSelect"></select></div>
                <div class="form-group"><label>День недели</label><select id="editDaySelect">
                    <option value="ПН">Понедельник</option><option value="ВТ">Вторник</option><option value="СР">Среда</option>
                    <option value="ЧТ">Четверг</option><option value="ПТ">Пятница</option><option value="СБ">Суббота</option>
                </select></div>
                <button class="btn btn-primary" id="loadScheduleBtn">Загрузить расписание</button>
            </div>
            <div id="scheduleEditList" class="schedule-edit-list"></div>
            <button class="btn btn-success" id="saveScheduleBtn" style="margin-top:1rem; display:none;">Сохранить изменения</button>
        </div>
    `;
    
    const groupSelect = document.getElementById('editGroupSelect');
    scheduleDataCache?.groups?.forEach(group => {
        const option = document.createElement('option');
        option.value = group;
        option.textContent = group;
        groupSelect.appendChild(option);
    });
    
    let currentLessons = [];
    
    document.getElementById('loadScheduleBtn').addEventListener('click', () => {
        const group = groupSelect.value;
        const day = document.getElementById('editDaySelect').value;
        currentLessons = [...(scheduleDataCache?.schedule?.[group]?.[day] || [])];
        const listContainer = document.getElementById('scheduleEditList');
        listContainer.innerHTML = `
            <div class="edit-list-header">
                <h4>Расписание для ${group}, ${day}</h4>
                <button class="btn btn-outline" id="addLessonBtn"><i class="fas fa-plus"></i> Добавить пару</button>
            </div>
            <div id="lessonsList" class="lessons-list"></div>
        `;
        renderLessonsList();
        document.getElementById('addLessonBtn').addEventListener('click', () => {
            currentLessons.push({ time: "08:30-10:00", subject: "Новый предмет", teacher: "Преподаватель", room: "000" });
            renderLessonsList();
        });
        document.getElementById('saveScheduleBtn').style.display = 'block';
    });
    
    function renderLessonsList() {
        const lessonsContainer = document.getElementById('lessonsList');
        lessonsContainer.innerHTML = currentLessons.map((lesson, idx) => `
            <div class="lesson-edit-item" data-index="${idx}">
                <input type="text" class="lesson-time" value="${lesson.time}" placeholder="Время (08:30-10:00)">
                <input type="text" class="lesson-subject" value="${escapeHtml(lesson.subject)}" placeholder="Предмет">
                <input type="text" class="lesson-teacher" value="${escapeHtml(lesson.teacher)}" placeholder="Преподаватель">
                <input type="text" class="lesson-room" value="${escapeHtml(lesson.room)}" placeholder="Аудитория">
                <button class="btn-icon remove-lesson" data-index="${idx}"><i class="fas fa-trash"></i></button>
            </div>
        `).join('');
        
        document.querySelectorAll('.remove-lesson').forEach(btn => {
            btn.addEventListener('click', () => {
                const idx = parseInt(btn.dataset.index);
                currentLessons.splice(idx, 1);
                renderLessonsList();
            });
        });
        
        document.querySelectorAll('.lesson-time, .lesson-subject, .lesson-teacher, .lesson-room').forEach(input => {
            input.addEventListener('change', function() {
                const idx = parseInt(this.closest('.lesson-edit-item').dataset.index);
                const field = this.className.split('-')[1];
                currentLessons[idx][field] = this.value;
            });
        });
    }
    
    document.getElementById('saveScheduleBtn').addEventListener('click', () => {
        const group = groupSelect.value;
        const day = document.getElementById('editDaySelect').value;
        if (!scheduleDataCache.schedule[group]) scheduleDataCache.schedule[group] = {};
        scheduleDataCache.schedule[group][day] = currentLessons;
        saveScheduleData(scheduleDataCache);
        logUserAction(getCurrentUser().id, 'edit_schedule', `Изменено расписание для ${group}, ${day}`);
        alert('Расписание сохранено!');
    });
}

function renderLoginsTab(container) {
    const logins = getUserLogins();
    const users = getUsers();
    container.innerHTML = `
        <div class="logins-history">
            <h3>История входов в систему</h3>
            <div class="logins-table-wrapper">
                <table class="logins-table">
                    <thead><tr><th>Пользователь</th><th>Статус</th><th>Время</th><th>Устройство</th></tr></thead>
                    <tbody>
                        ${logins.map(l => {
                            const user = users.find(u => u.id === l.userId);
                            return `<tr>
                                <td>${escapeHtml(user?.fullname || l.userId)} (${escapeHtml(user?.username || '')})</td>
                                <td><span style="color: ${l.success ? '#22c55e' : '#ef4444'}">${l.success ? '✅ Успешен' : '❌ Неудачен'}</span></td>
                                <td>${new Date(l.timestamp).toLocaleString()}</td>
                                <td><small>${escapeHtml(l.userAgent?.substring(0, 50) || '')}...</small></td>
                            </tr>`;
                        }).join('')}
                    </tbody>
                </table>
            </div>
        </div>
    `;
}

function renderActionsTab(container) {
    const actions = getUserActions();
    const users = getUsers();
    container.innerHTML = `
        <div class="actions-history">
            <h3>История действий пользователей</h3>
            <div class="actions-filters">
                <select id="actionUserFilter">
                    <option value="all">Все пользователи</option>
                    ${users.map(u => `<option value="${u.id}">${escapeHtml(u.fullname)} (${escapeHtml(u.username)})</option>`).join('')}
                </select>
                <select id="actionTypeFilter">
                    <option value="all">Все типы</option>
                    <option value="login">Входы</option><option value="logout">Выходы</option>
                    <option value="edit_user">Редактирование пользователей</option><option value="delete_user">Удаление пользователей</option>
                    <option value="add_user">Добавление пользователей</option><option value="edit_schedule">Редактирование расписания</option>
                    <option value="process_request">Обработка заявок</option>
                </select>
            </div>
            <div class="actions-table-wrapper">
                <table class="actions-table">
                    <thead><tr><th>Пользователь</th><th>Действие</th><th>Описание</th><th>Время</th></tr></thead>
                    <tbody id="actionsTableBody"></tbody>
                </table>
            </div>
        </div>
    `;
    
    function filterActions() {
        const userId = document.getElementById('actionUserFilter').value;
        const actionType = document.getElementById('actionTypeFilter').value;
        let filtered = actions;
        if (userId !== 'all') filtered = filtered.filter(a => a.userId === userId);
        if (actionType !== 'all') filtered = filtered.filter(a => a.actionType === actionType);
        const tbody = document.getElementById('actionsTableBody');
        tbody.innerHTML = filtered.map(a => {
            const user = users.find(u => u.id === a.userId);
            return `<tr>
                <td>${escapeHtml(user?.fullname || a.userId)} (${escapeHtml(user?.username || '')})</td>
                <td><span class="action-badge">${a.actionType}</span></td>
                <td>${escapeHtml(a.description)}</td>
                <td>${new Date(a.timestamp).toLocaleString()}</td>
            </tr>`;
        }).join('');
    }
    
    document.getElementById('actionUserFilter').addEventListener('change', filterActions);
    document.getElementById('actionTypeFilter').addEventListener('change', filterActions);
    filterActions();
}