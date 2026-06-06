'use strict';

function initData() {
    const defaultUsers = [
        { id: '1', username: 'admin', password: btoa('admin123'), fullname: 'Администратор Системы', group: 'ИСП-23', email: 'admin@college.ru', avatar: 'https://ui-avatars.com/api/?background=ef4444&color=fff&name=Admin', role: ROLES.ADMIN },
        { id: '2', username: 'education', password: btoa('edu123'), fullname: 'Иванова Мария Петровна', group: '', email: 'education@college.ru', avatar: 'https://ui-avatars.com/api/?background=f59e0b&color=fff&name=Education', role: ROLES.EDUCATION },
        { id: '3', username: 'student', password: btoa('1234'), fullname: 'Петров Иван Сергеевич', group: 'ИСП-23', email: 'student@college.ru', avatar: 'https://ui-avatars.com/api/?background=22c55e&color=fff&name=Student', role: ROLES.STUDENT }
    ];
    
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
    } else {
        let users = getUsers();
        let needUpdate = false;
        
        if (!users.find(u => u.username === 'education')) {
            users.push(defaultUsers[1]);
            needUpdate = true;
        }
        if (!users.find(u => u.username === 'admin')) {
            users.push(defaultUsers[0]);
            needUpdate = true;
        }
        if (!users.find(u => u.username === 'student')) {
            users.push(defaultUsers[2]);
            needUpdate = true;
        }
        
        if (needUpdate) {
            saveUsers(users);
        }
    }
    
    if (!localStorage.getItem(STORAGE_KEYS.REQUESTS)) {
        const defaultRequests = [
            { id: 'r1', userId: '3', type: 'Справка об обучении', reason: 'Для предоставления в ГИБДД при сдаче экзаменов', status: 'pending', comment: null, attachedFile: null, createdAt: new Date().toISOString(), updatedAt: null }
        ];
        localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(defaultRequests));
    }
    if (!localStorage.getItem(STORAGE_KEYS.USER_ACTIONS)) {
        localStorage.setItem(STORAGE_KEYS.USER_ACTIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.USER_LOGINS)) {
        localStorage.setItem(STORAGE_KEYS.USER_LOGINS, JSON.stringify([]));
    }
}

function getUsers() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS) || '[]'); }
function saveUsers(users) { localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users)); }
function getUserById(id) { return getUsers().find(u => u.id === id); }
function updateUser(userId, updates) {
    const users = getUsers();
    const index = users.findIndex(u => u.id === userId);
    if (index !== -1) { users[index] = { ...users[index], ...updates }; saveUsers(users); return true; }
    return false;
}
function deleteUser(userId) {
    let users = getUsers();
    users = users.filter(u => u.id !== userId);
    saveUsers(users);
}

function getAllRequests() { return JSON.parse(localStorage.getItem(STORAGE_KEYS.REQUESTS) || '[]'); }
function saveRequests(requests) { localStorage.setItem(STORAGE_KEYS.REQUESTS, JSON.stringify(requests)); }
function getUserRequests(userId) { return getAllRequests().filter(r => r.userId === userId); }
function updateRequest(requestId, updates) {
    const requests = getAllRequests();
    const index = requests.findIndex(r => r.id === requestId);
    if (index !== -1) { requests[index] = { ...requests[index], ...updates, updatedAt: new Date().toISOString() }; saveRequests(requests); return true; }
    return false;
}

function getCurrentUser() {
    const sessionData = sessionStorage.getItem(STORAGE_KEYS.SESSION);
    if (!sessionData) return null;
    try { return JSON.parse(sessionData); } catch { return null; }
}
function setSession(user) { 
    sessionStorage.setItem(STORAGE_KEYS.SESSION, JSON.stringify(user));
    logUserAction(user.id, 'login', 'Пользователь вошёл в систему');
}
function clearSession() { 
    const user = getCurrentUser();
    if (user) logUserAction(user.id, 'logout', 'Пользователь вышел из системы');
    sessionStorage.removeItem(STORAGE_KEYS.SESSION); 
}

function hashPassword(password) { return btoa(password); }
function verifyPassword(plain, hashed) { return hashPassword(plain) === hashed; }
function getScheduleFilter() { return localStorage.getItem(STORAGE_KEYS.SCHEDULE_FILTER); }
function setScheduleFilter(group) { localStorage.setItem(STORAGE_KEYS.SCHEDULE_FILTER, group); }

function logUserAction(userId, actionType, description) {
    const actions = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_ACTIONS) || '[]');
    actions.unshift({
        id: Date.now().toString(),
        userId: userId,
        actionType: actionType,
        description: description,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent
    });
    if (actions.length > 1000) actions.pop();
    localStorage.setItem(STORAGE_KEYS.USER_ACTIONS, JSON.stringify(actions));
}

function logUserLogin(userId, success) {
    const logins = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_LOGINS) || '[]');
    logins.unshift({
        id: Date.now().toString(),
        userId: userId,
        success: success,
        timestamp: new Date().toISOString(),
        ip: 'client-side',
        userAgent: navigator.userAgent
    });
    if (logins.length > 500) logins.pop();
    localStorage.setItem(STORAGE_KEYS.USER_LOGINS, JSON.stringify(logins));
}

function getUserActions(userId = null) {
    const actions = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_ACTIONS) || '[]');
    if (userId) return actions.filter(a => a.userId === userId);
    return actions;
}

function getUserLogins(userId = null) {
    const logins = JSON.parse(localStorage.getItem(STORAGE_KEYS.USER_LOGINS) || '[]');
    if (userId) return logins.filter(l => l.userId === userId);
    return logins;
}

let scheduleDataCache = null;

async function loadSchedule() {
    if (scheduleDataCache) return scheduleDataCache;
    try {
        const response = await fetch('data/schedule.json');
        if (!response.ok) throw new Error();
        scheduleDataCache = await response.json();
        return scheduleDataCache;
    } catch {
        scheduleDataCache = { groups: ["ИСП-23", "ИСП-24"], schedule: {} };
        return scheduleDataCache;
    }
}

function saveScheduleData(newData) {
    scheduleDataCache = newData;
    localStorage.setItem('college_schedule_backup', JSON.stringify(newData));
}