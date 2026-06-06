'use strict';

function getCurrentWeekDay() {
    const days = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
    const shortDays = ['ВС', 'ПН', 'ВТ', 'СР', 'ЧТ', 'ПТ', 'СБ'];
    return { full: days[new Date().getDay()], short: shortDays[new Date().getDay()] };
}

function getCurrentTimeFormatted() {
    const now = new Date();
    return {
        hours: now.getHours(),
        minutes: now.getMinutes(),
        string: `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`,
        totalMinutes: now.getHours() * 60 + now.getMinutes()
    };
}

function parseTimeToMinutes(timeStr) {
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours * 60 + minutes;
}

function getTimeLeftText(minutesLeft) {
    if (minutesLeft <= 0) return 'Завершается';
    if (minutesLeft < 60) return `${minutesLeft} мин до конца`;
    const hours = Math.floor(minutesLeft / 60);
    const mins = minutesLeft % 60;
    return `${hours} ч ${mins} мин до конца`;
}

function getCurrentLessonInfo(lessons) {
    const current = getCurrentTimeFormatted();
    
    for (let i = 0; i < lessons.length; i++) {
        const lesson = lessons[i];
        const [startTime, endTime] = lesson.time.split('-');
        const startTotal = parseTimeToMinutes(startTime);
        const endTotal = parseTimeToMinutes(endTime);
        
        if (current.totalMinutes >= startTotal && current.totalMinutes <= endTotal) {
            const minutesLeft = endTotal - current.totalMinutes;
            const minutesPassed = current.totalMinutes - startTotal;
            const totalDuration = endTotal - startTotal;
            const percentComplete = (minutesPassed / totalDuration) * 100;
            
            return {
                ...lesson,
                isActive: true,
                minutesLeft: minutesLeft,
                percentComplete: Math.min(100, Math.max(0, percentComplete)),
                timeLeftText: getTimeLeftText(minutesLeft)
            };
        }
        
        if (current.totalMinutes < startTotal) {
            const minutesUntilStart = startTotal - current.totalMinutes;
            if (minutesUntilStart <= 60) {
                return {
                    ...lesson,
                    isActive: false,
                    isNext: true,
                    minutesUntilStart: minutesUntilStart,
                    timeUntilText: `Через ${minutesUntilStart} мин`
                };
            }
        }
    }
    
    const nextLesson = lessons.find(l => {
        const [startTime] = l.time.split('-');
        return parseTimeToMinutes(startTime) > getCurrentTimeFormatted().totalMinutes;
    });
    
    if (nextLesson) {
        const [startTime] = nextLesson.time.split('-');
        const minutesUntilStart = parseTimeToMinutes(startTime) - getCurrentTimeFormatted().totalMinutes;
        if (minutesUntilStart <= 120) {
            return { ...nextLesson, isNext: true, minutesUntilStart, timeUntilText: `Следующая через ${minutesUntilStart} мин` };
        }
    }
    
    return null;
}

function updateCurrentLessonDisplay() {
    const user = getCurrentUser();
    if (!user) return;
    
    const savedGroup = getScheduleFilter() || user.group;
    const today = getCurrentWeekDay();
    
    if (!scheduleDataCache || !scheduleDataCache.schedule) {
        console.log('Расписание ещё не загружено');
        return;
    }
    
    const groupSchedule = scheduleDataCache?.schedule?.[savedGroup]?.[today.short];
    
    const lessonInfoEl = document.getElementById('currentLesson');
    const lessonProgressEl = document.getElementById('currentLessonProgress');
    const lessonTimerEl = document.getElementById('currentLessonTimer');
    
    if (!groupSchedule || groupSchedule.length === 0) {
        if (lessonInfoEl) lessonInfoEl.innerHTML = 'Сегодня пар нет';
        if (lessonProgressEl) lessonProgressEl.style.width = '0%';
        if (lessonTimerEl) lessonTimerEl.innerHTML = '';
        return;
    }
    
    const info = getCurrentLessonInfo(groupSchedule);
    
    if (info && info.isActive) {
        if (lessonInfoEl) {
            lessonInfoEl.innerHTML = `
                <div style="font-size: 0.8rem; color: var(--accent-success); margin-bottom: 6px;">🔴 ИДЁТ СЕЙЧАС</div>
                <div style="font-weight: 700; font-size: 1rem;">${escapeHtml(info.subject)}</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">${info.time} | ${escapeHtml(info.teacher)} | ауд. ${info.room}</div>
            `;
        }
        if (lessonProgressEl) {
            lessonProgressEl.style.width = `${info.percentComplete}%`;
        }
        if (lessonTimerEl) {
            lessonTimerEl.innerHTML = `<i class="fas fa-hourglass-half"></i> ${info.timeLeftText}`;
            lessonTimerEl.style.color = 'var(--accent-warning)';
        }
    } else if (info && info.isNext) {
        if (lessonInfoEl) {
            lessonInfoEl.innerHTML = `
                <div style="font-size: 0.8rem; color: var(--accent-warning); margin-bottom: 6px;">⏰ СЛЕДУЮЩАЯ ПАРА</div>
                <div style="font-weight: 700; font-size: 1rem;">${escapeHtml(info.subject)}</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">${info.time} | ${escapeHtml(info.teacher)}</div>
            `;
        }
        if (lessonProgressEl) lessonProgressEl.style.width = '0%';
        if (lessonTimerEl) {
            lessonTimerEl.innerHTML = `<i class="fas fa-clock"></i> ${info.timeUntilText}`;
            lessonTimerEl.style.color = 'var(--accent-color)';
        }
    } else if (info) {
        if (lessonInfoEl) {
            lessonInfoEl.innerHTML = `
                <div style="font-size: 0.8rem; color: var(--text-secondary); margin-bottom: 6px;">📚 БЛИЖАЙШАЯ ПАРА</div>
                <div style="font-weight: 700; font-size: 1rem;">${escapeHtml(info.subject)}</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">${info.time} | ${escapeHtml(info.teacher)}</div>
            `;
        }
        if (lessonProgressEl) lessonProgressEl.style.width = '0%';
        if (lessonTimerEl) lessonTimerEl.innerHTML = '';
    } else {
        if (lessonInfoEl) {
            lessonInfoEl.innerHTML = `
                <div style="font-size: 0.9rem; color: var(--accent-success);">✅ Пары на сегодня закончились</div>
                <div style="font-size: 0.75rem; color: var(--text-secondary); margin-top: 4px;">Отличная работа!</div>
            `;
        }
        if (lessonProgressEl) lessonProgressEl.style.width = '100%';
        if (lessonTimerEl) lessonTimerEl.innerHTML = '<i class="fas fa-trophy"></i> Хорошего отдыха!';
        if (lessonTimerEl) lessonTimerEl.style.color = 'var(--accent-success)';
    }
}

async function renderDashboard() {
    const user = getCurrentUser();
    await loadSchedule();
    const container = document.getElementById('pageContent');
    
    container.innerHTML = `
        <div class="dashboard">
            <h1>Добро пожаловать, <span id="welcomeName" style="color: var(--accent-color);"></span>!</h1>
            <div class="stats-grid">
                <div class="stat-card">
                    <i class="fas fa-calendar-day"></i>
                    <h3>Сегодня</h3>
                    <p id="todayDate"></p>
                </div>
                <div class="stat-card">
                    <i class="fas fa-chalkboard-user"></i>
                    <h3>Текущая пара</h3>
                    <div id="currentLesson" style="min-height: 80px;">Загрузка...</div>
                    <div style="margin-top: 12px; background: var(--bg-primary); border-radius: 12px; height: 6px; overflow: hidden;">
                        <div id="currentLessonProgress" style="width: 0%; height: 100%; background: linear-gradient(90deg, var(--accent-color), var(--accent-success)); transition: width 0.5s ease;"></div>
                    </div>
                    <div id="currentLessonTimer" style="margin-top: 8px; font-size: 0.75rem; min-height: 24px;"></div>
                </div>
                <div class="stat-card">
                    <i class="fas fa-tasks"></i>
                    <h3>Активные заявки</h3>
                    <p id="activeRequestsCount">0</p>
                </div>
            </div>
            <section class="quick-actions">
                <h2><i class="fas fa-bolt" style="color: var(--accent-color);"></i> Быстрые действия</h2>
                <div class="action-buttons">
                    <button class="btn btn-outline" data-nav="schedule"><i class="fas fa-calendar"></i> Расписание</button>
                    <button class="btn btn-outline" data-nav="requests"><i class="fas fa-plus-circle"></i> Новая заявка</button>
                    <button class="btn btn-outline" data-nav="profile"><i class="fas fa-user-edit"></i> Профиль</button>
                </div>
            </section>
        </div>
    `;
    
    document.getElementById('welcomeName').textContent = user?.fullname.split(' ')[0] || 'Пользователь';
    document.getElementById('todayDate').textContent = `${getCurrentWeekDay().full}, ${new Date().toLocaleDateString('ru-RU')}`;
    
    const activeRequests = getUserRequests(user.id).filter(r => r.status === 'pending');
    document.getElementById('activeRequestsCount').textContent = activeRequests.length;
    
    setTimeout(() => {
        updateCurrentLessonDisplay();
    }, 100);
    
    if (window.lessonInterval) clearInterval(window.lessonInterval);
    window.lessonInterval = setInterval(updateCurrentLessonDisplay, 10000);
    
    document.querySelectorAll('[data-nav]').forEach(btn => {
        btn.addEventListener('click', () => navigateTo(btn.dataset.nav));
    });
}

function cleanupDashboard() {
    if (window.lessonInterval) {
        clearInterval(window.lessonInterval);
        window.lessonInterval = null;
    }
}