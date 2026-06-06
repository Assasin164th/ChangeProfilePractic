'use strict';

function renderEducation() {
    const user = getCurrentUser();
    if (user.role !== ROLES.EDUCATION) { navigateTo('profile'); return; }
    
    const container = document.getElementById('pageContent');
    container.innerHTML = `
        <div class="education-page">
            <h1><i class="fas fa-chalkboard-user"></i> Учебная часть</h1>
            
            <div class="education-stats-cards">
                <div class="edu-stat-card pending">
                    <div class="edu-stat-icon"><i class="fas fa-clock"></i></div>
                    <div class="edu-stat-info">
                        <h3>На рассмотрении</h3>
                        <p id="pendingCount">0</p>
                    </div>
                </div>
                <div class="edu-stat-card ready">
                    <div class="edu-stat-icon"><i class="fas fa-check-circle"></i></div>
                    <div class="edu-stat-info">
                        <h3>Готово</h3>
                        <p id="readyCount">0</p>
                    </div>
                </div>
                <div class="edu-stat-card rejected">
                    <div class="edu-stat-icon"><i class="fas fa-times-circle"></i></div>
                    <div class="edu-stat-info">
                        <h3>Отклонено</h3>
                        <p id="rejectedCount">0</p>
                    </div>
                </div>
                <div class="edu-stat-card total">
                    <div class="edu-stat-icon"><i class="fas fa-chart-line"></i></div>
                    <div class="edu-stat-info">
                        <h3>Всего заявок</h3>
                        <p id="totalCount">0</p>
                    </div>
                </div>
            </div>
            
            <div class="education-tabs">
                <button class="edu-tab active" data-tab="requests">📋 Обработка заявок</button>
                <button class="edu-tab" data-tab="schedule">📅 Редактирование расписания</button>
            </div>
            <div id="eduTabContent"></div>
        </div>
    `;
    
    const allRequests = getAllRequests();
    const pendingRequests = allRequests.filter(r => r.status === 'pending').length;
    const readyRequests = allRequests.filter(r => r.status === 'ready').length;
    const rejectedRequests = allRequests.filter(r => r.status === 'rejected').length;
    
    document.getElementById('pendingCount').textContent = pendingRequests;
    document.getElementById('readyCount').textContent = readyRequests;
    document.getElementById('rejectedCount').textContent = rejectedRequests;
    document.getElementById('totalCount').textContent = allRequests.length;
    
    const tabs = document.querySelectorAll('.edu-tab');
    const content = document.getElementById('eduTabContent');
    
    function loadTab(tabName) {
        if (tabName === 'requests') renderEducationRequestsTab(content);
        else if (tabName === 'schedule') renderEducationScheduleTab(content);
    }
    
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            loadTab(tab.dataset.tab);
        });
    });
    loadTab('requests');
}

function renderEducationRequestsTab(container) {
    const allRequests = getAllRequests();
    const users = getUsers();
    let currentFilter = 'all';
    
    function refreshList() {
        let filtered = currentFilter === 'all' ? allRequests : allRequests.filter(r => r.status === currentFilter);
        
        container.innerHTML = `
            <div class="edu-requests">
                <div class="request-filters">
                    <button class="filter-btn ${currentFilter === 'all' ? 'active' : ''}" data-status="all">📋 Все</button>
                    <button class="filter-btn ${currentFilter === 'pending' ? 'active' : ''}" data-status="pending">⏳ На рассмотрении</button>
                    <button class="filter-btn ${currentFilter === 'ready' ? 'active' : ''}" data-status="ready">✅ Готово</button>
                    <button class="filter-btn ${currentFilter === 'rejected' ? 'active' : ''}" data-status="rejected">❌ Отклонено</button>
                    <button class="filter-btn ${currentFilter === 'cancelled' ? 'active' : ''}" data-status="cancelled">🚫 Отменено</button>
                </div>
                <div id="eduRequestsList" class="edu-requests-list"></div>
            </div>
        `;
        
        const listEl = document.getElementById('eduRequestsList');
        if (filtered.length === 0) {
            listEl.innerHTML = '<div class="empty-state"><i class="fas fa-inbox"></i><p>Нет заявок</p></div>';
            return;
        }
        
        listEl.innerHTML = filtered.map(req => {
            const reqUser = users.find(u => u.id === req.userId);
            const statusColor = req.status === 'pending' ? '#f59e0b' : req.status === 'ready' ? '#22c55e' : req.status === 'rejected' ? '#ef4444' : '#64748b';
            
            return `
                <div class="edu-request-card" data-request-id="${req.id}">
                    <div class="edu-request-header">
                        <div class="edu-request-type">
                            <strong>📄 ${escapeHtml(req.type)}</strong>
                            <span class="request-status status-${req.status}" style="background: ${statusColor}20; color: ${statusColor}; border: 1px solid ${statusColor};">${getStatusText(req.status)}</span>
                        </div>
                        <div class="edu-request-date">📅 ${new Date(req.createdAt).toLocaleString()}</div>
                    </div>
                    
                    <div class="edu-request-student">
                        <i class="fas fa-user-graduate"></i> ${escapeHtml(reqUser?.fullname || 'Неизвестно')} 
                        <span class="student-group">(${escapeHtml(reqUser?.group || '—')})</span>
                    </div>
                    
                    <div class="edu-request-reason">
                        <strong>📝 Причина:</strong> ${escapeHtml(req.reason)}
                    </div>
                    
                    ${req.comment ? `<div class="edu-request-comment"><strong>💬 Комментарий:</strong> ${escapeHtml(req.comment)}</div>` : ''}
                    
                    ${req.attachedFile ? `<div class="edu-request-file"><strong>📎 Вложение:</strong> <a href="${req.attachedFile}" target="_blank" class="file-link"><i class="fas fa-download"></i> Скачать файл</a></div>` : ''}
                    
                    <div class="edu-request-actions">
                        <div class="status-select-wrapper">
                            <label><i class="fas fa-tag"></i> Статус:</label>
                            <select class="edu-status-select" data-id="${req.id}">
                                <option value="pending" ${req.status === 'pending' ? 'selected' : ''}>⏳ На рассмотрении</option>
                                <option value="ready" ${req.status === 'ready' ? 'selected' : ''}>✅ Готово</option>
                                <option value="rejected" ${req.status === 'rejected' ? 'selected' : ''}>❌ Отклонено</option>
                            </select>
                        </div>
                        <button class="btn-comment" data-id="${req.id}"><i class="fas fa-comment"></i> Комментарий</button>
                        <button class="btn-attach" data-id="${req.id}"><i class="fas fa-paperclip"></i> Вложение</button>
                    </div>
                    
                    <div id="comment-area-${req.id}" class="comment-area" style="display: none;">
                        <textarea id="comment-text-${req.id}" rows="2" placeholder="Введите комментарий к заявке..."></textarea>
                        <button class="btn-save-comment" data-id="${req.id}"><i class="fas fa-save"></i> Сохранить</button>
                    </div>
                </div>
            `;
        }).join('');
        
        document.querySelectorAll('.edu-status-select').forEach(select => {
            select.addEventListener('change', () => {
                const reqId = select.dataset.id;
                const newStatus = select.value;
                updateRequest(reqId, { status: newStatus });
                logUserAction(getCurrentUser().id, 'process_request', `Изменён статус заявки ${reqId} на ${newStatus}`);
                location.reload();
            });
        });
        
        document.querySelectorAll('.btn-comment').forEach(btn => {
            btn.addEventListener('click', () => {
                const reqId = btn.dataset.id;
                const area = document.getElementById(`comment-area-${reqId}`);
                area.style.display = area.style.display === 'none' ? 'flex' : 'none';
            });
        });
        
        document.querySelectorAll('.btn-save-comment').forEach(btn => {
            btn.addEventListener('click', () => {
                const reqId = btn.dataset.id;
                const commentText = document.getElementById(`comment-text-${reqId}`).value;
                if (commentText.trim()) {
                    updateRequest(reqId, { comment: commentText });
                    logUserAction(getCurrentUser().id, 'add_comment', `Добавлен комментарий к заявке ${reqId}`);
                    refreshList();
                }
            });
        });
        
        document.querySelectorAll('.btn-attach').forEach(btn => {
            btn.addEventListener('click', () => {
                const reqId = btn.dataset.id;
                const fileInput = document.createElement('input');
                fileInput.type = 'file';
                fileInput.accept = '.pdf,.doc,.docx,.jpg,.png';
                fileInput.onchange = (e) => {
                    const file = e.target.files[0];
                    if (file) {
                        const reader = new FileReader();
                        reader.onload = (ev) => {
                            updateRequest(reqId, { attachedFile: ev.target.result });
                            logUserAction(getCurrentUser().id, 'attach_file', `Прикреплён файл к заявке ${reqId}: ${file.name}`);
                            refreshList();
                        };
                        reader.readAsDataURL(file);
                    }
                };
                fileInput.click();
            });
        });
        
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                currentFilter = btn.dataset.status;
                refreshList();
            });
        });
    }
    
    refreshList();
}

function renderEducationScheduleTab(container) {
    container.innerHTML = `
        <div class="schedule-edit">
            <h3>📅 Редактирование расписания</h3>
            <div class="schedule-edit-info">
                <p><i class="fas fa-info-circle"></i> Выберите группу и день для редактирования</p>
            </div>
            <div class="schedule-edit-controls">
                <div class="form-group">
                    <label><i class="fas fa-users"></i> Группа</label>
                    <select id="editGroupSelect"></select>
                </div>
                <div class="form-group">
                    <label><i class="fas fa-calendar-day"></i> День недели</label>
                    <select id="editDaySelect">
                        <option value="ПН">Понедельник</option><option value="ВТ">Вторник</option>
                        <option value="СР">Среда</option><option value="ЧТ">Четверг</option>
                        <option value="ПТ">Пятница</option><option value="СБ">Суббота</option>
                    </select>
                </div>
                <button class="btn btn-primary" id="loadScheduleBtn"><i class="fas fa-download"></i> Загрузить</button>
            </div>
            <div id="scheduleEditList" class="schedule-edit-list"></div>
            <button class="btn btn-success" id="saveScheduleBtn" style="display:none;"><i class="fas fa-save"></i> Сохранить изменения</button>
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
                <h4>📋 Расписание для <strong>${group}</strong>, <strong>${day}</strong></h4>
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
        alert('✅ Расписание сохранено!');
    });
}