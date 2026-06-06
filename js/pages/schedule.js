'use strict';

function parseTimeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function getTimeLeftText(minutesLeft) {
    if (minutesLeft <= 0) return 'Завершается';
    if (minutesLeft < 60) return `${minutesLeft} мин`;
    const hours = Math.floor(minutesLeft / 60);
    const mins = minutesLeft % 60;
    return `${hours}ч ${mins}м`;
}

function renderScheduleTable(tbody, group, day) {
    const lessons = scheduleDataCache?.schedule?.[group]?.[day] || [];
    tbody.innerHTML = '';
    
    const now = new Date();
    const currentTotal = now.getHours() * 60 + now.getMinutes();
    const daysMap = { 'ПН': 1, 'ВТ': 2, 'СР': 3, 'ЧТ': 4, 'ПТ': 5, 'СБ': 6 };
    const todayNumber = new Date().getDay();
    const todayShort = Object.keys(daysMap).find(key => daysMap[key] === todayNumber) || 'ПН';
    const isToday = (day === todayShort);
    
    lessons.forEach(lesson => {
        const row = tbody.insertRow();
        const [startTime, endTime] = lesson.time.split('-');
        const startTotal = parseTimeToMinutes(startTime);
        const endTotal = parseTimeToMinutes(endTime);
        
        let isCurrent = false;
        let statusLabel = '';
        let timeLeft = '';
        
        if (isToday && currentTotal >= startTotal && currentTotal <= endTotal) {
            isCurrent = true;
            const minutesLeft = endTotal - currentTotal;
            timeLeft = getTimeLeftText(minutesLeft);
            statusLabel = `🔴 ИДЁТ (ост. ${timeLeft})`;
        } else if (isToday && currentTotal < startTotal) {
            const minutesUntil = startTotal - currentTotal;
            if (minutesUntil <= 60) {
                statusLabel = `⏰ ЧЕРЕЗ ${minutesUntil} МИН`;
            }
        }
        
        if (isCurrent) row.classList.add('current-lesson');
        
        const tdTime = row.insertCell(0);
        const tdSubject = row.insertCell(1);
        const tdTeacher = row.insertCell(2);
        const tdRoom = row.insertCell(3);
        const tdStatus = row.insertCell(4);
        
        tdTime.textContent = lesson.time;
        tdSubject.innerHTML = isCurrent ? `<strong>🔥 ${lesson.subject}</strong>` : lesson.subject;
        tdTeacher.textContent = lesson.teacher;
        tdRoom.textContent = lesson.room;
        tdStatus.innerHTML = statusLabel;
        tdStatus.style.fontWeight = 'bold';
        tdStatus.style.color = isCurrent ? 'var(--accent-success)' : 'var(--accent-color)';
        
        tdTime.setAttribute('data-label', 'Время');
        tdSubject.setAttribute('data-label', 'Предмет');
        tdTeacher.setAttribute('data-label', 'Преподаватель');
        tdRoom.setAttribute('data-label', 'Аудитория');
        tdStatus.setAttribute('data-label', 'Статус');
    });
}

async function renderSchedule() {
    const user = getCurrentUser();
    await loadSchedule();
    const container = document.getElementById('pageContent');
    
    container.innerHTML = `
        <div class="schedule-page">
            <h1>📅 Расписание занятий</h1>
            <div class="schedule-filters">
                <div class="form-group">
                    <label for="groupFilter"><i class="fas fa-users"></i> Выберите группу</label>
                    <select id="groupFilter" class="filter-select"></select>
                </div>
            </div>
            <div class="week-tabs" id="weekTabs"></div>
            <div class="schedule-table-container">
                <table class="schedule-table" id="scheduleTable">
                    <thead>
                        <tr><th>Время</th><th>Предмет</th><th>Преподаватель</th><th>Аудитория</th><th>Статус</th></tr>
                    </thead>
                    <tbody id="scheduleBody"></tbody>
                </table>
            </div>
        </div>
    `;
    
    const groupFilter = document.getElementById('groupFilter');
    const weekTabs = document.getElementById('weekTabs');
    const scheduleBody = document.getElementById('scheduleBody');
    
    scheduleDataCache.groups.forEach(group => {
        const option = document.createElement('option');
        option.value = group;
        option.textContent = group;
        groupFilter.appendChild(option);
    });
    
    const savedGroup = getScheduleFilter() || user.group;
    if (savedGroup && scheduleDataCache.groups.includes(savedGroup)) groupFilter.value = savedGroup;
    
    const days = ['ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    const daysMap = { 'ПН': 1, 'ВТ': 2, 'СР': 3, 'ЧТ': 4, 'ПТ': 5, 'СБ': 6 };
    const todayNumber = new Date().getDay();
    const currentDay = Object.keys(daysMap).find(key => daysMap[key] === todayNumber) || 'ПН';
    
    days.forEach(day => {
        const tab = document.createElement('button');
        tab.className = `week-tab ${currentDay === day ? 'active' : ''}`;
        tab.textContent = day;
        tab.addEventListener('click', () => {
            document.querySelectorAll('.week-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            renderScheduleTable(scheduleBody, groupFilter.value, day);
        });
        weekTabs.appendChild(tab);
    });
    
    groupFilter.addEventListener('change', () => {
        setScheduleFilter(groupFilter.value);
        const activeDay = document.querySelector('.week-tab.active')?.textContent || currentDay;
        renderScheduleTable(scheduleBody, groupFilter.value, activeDay);
    });
    
    renderScheduleTable(scheduleBody, groupFilter.value, currentDay);
    
    if (window.scheduleInterval) clearInterval(window.scheduleInterval);
    window.scheduleInterval = setInterval(() => {
        const activeDay = document.querySelector('.week-tab.active')?.textContent || currentDay;
        renderScheduleTable(scheduleBody, groupFilter.value, activeDay);
    }, 10000);
}