'use strict';

function renderProfile() {
    const user = getCurrentUser();
    const container = document.getElementById('pageContent');
    
    const roleNames = { 'admin': 'Администратор', 'education': 'Учебная часть', 'student': 'Студент' };
    
    container.innerHTML = `
        <div class="profile-page">
            <h1>Профиль пользователя</h1>
            <div class="profile-card">
                <div class="avatar-container"><img id="profileAvatar" src="" alt="Аватар" class="profile-avatar"></div>
                <div class="profile-role-badge">${roleNames[user.role]}</div>
                <form id="profileForm">
                    <div class="form-group"><label>ФИО</label><input type="text" id="profileFullname" required></div>
                    <div class="form-group"><label>${user.role === 'student' ? 'Группа' : 'Отдел'}</label><input type="text" id="profileGroup" placeholder="${user.role === 'student' ? 'Группа' : 'Отдел'}"></div>
                    <div class="form-group"><label>Email</label><input type="email" id="profileEmail" required></div>
                    <div class="form-group"><label>Аватар (URL)</label><input type="url" id="profileAvatarUrl"></div>
                    <button type="submit" class="btn btn-primary">Сохранить</button>
                    <div id="profileMessage" class="success-message"></div>
                </form>
            </div>
        </div>
    `;
    
    document.getElementById('profileFullname').value = user.fullname;
    document.getElementById('profileGroup').value = user.group || '';
    document.getElementById('profileEmail').value = user.email;
    document.getElementById('profileAvatarUrl').value = user.avatar || '';
    document.getElementById('profileAvatar').src = user.avatar || `${DEFAULT_AVATAR}&name=${encodeURIComponent(user.fullname)}`;
    
    document.getElementById('profileForm').addEventListener('submit', (e) => {
        e.preventDefault();
        const newFullname = document.getElementById('profileFullname').value.trim();
        const newGroup = document.getElementById('profileGroup').value.trim();
        const newEmail = document.getElementById('profileEmail').value.trim();
        const newAvatar = document.getElementById('profileAvatarUrl').value.trim();
        
        const users = getUsers();
        const idx = users.findIndex(u => u.id === user.id);
        if (idx !== -1) {
            users[idx].fullname = newFullname;
            users[idx].group = newGroup;
            users[idx].email = newEmail;
            users[idx].avatar = newAvatar || `${DEFAULT_AVATAR}&name=${encodeURIComponent(newFullname)}`;
            saveUsers(users);
            const { password, ...safeUser } = users[idx];
            setSession(safeUser);
            document.getElementById('profileAvatar').src = users[idx].avatar;
            document.getElementById('profileMessage').textContent = 'Профиль обновлён!';
            setTimeout(() => { document.getElementById('profileMessage').textContent = ''; }, 3000);
        }
    });
}