'use strict';

function renderRequests() {
    const user = getCurrentUser();
    const container = document.getElementById('pageContent');
    
    container.innerHTML = `
        <div class="requests-page">
            <h1>Мои заявки на справки</h1>
            <button class="btn btn-primary" id="newRequestBtn"><i class="fas fa-plus"></i> Создать заявку</button>
            <div class="request-filters"><button class="filter-btn active" data-status="all">Все</button><button class="filter-btn" data-status="pending">На рассмотрении</button><button class="filter-btn" data-status="ready">Готово</button><button class="filter-btn" data-status="rejected">Отклонено</button><button class="filter-btn" data-status="cancelled">Отменено</button></div>
            <div class="requests-list" id="requestsList"></div>
        </div>
    `;
    
    let currentFilter = 'all';
    
    function refreshList() {
        let requests = getUserRequests(user.id);
        if (currentFilter !== 'all') requests = requests.filter(r => r.status === currentFilter);
        const listEl = document.getElementById('requestsList');
        if (requests.length === 0) { listEl.innerHTML = '<p style="text-align:center;padding:2rem;">Нет заявок</p>'; return; }
        
        listEl.innerHTML = requests.map(req => `
            <div class="request-card" style="border-left-color: ${req.status === 'pending' ? '#ffaa00' : req.status === 'ready' ? '#00ff88' : req.status === 'rejected' ? '#ff4757' : '#475569'}">
                <div style="display:flex;justify-content:space-between;align-items:start;flex-wrap:wrap;margin-bottom:0.5rem;"><strong>${escapeHtml(req.type)}</strong><span class="request-status status-${req.status}">${getStatusText(req.status)}</span></div>
                <p><small>${new Date(req.createdAt).toLocaleString()}</small></p>
                <p>${escapeHtml(req.reason)}</p>
                ${req.status === 'pending' ? `<button class="btn btn-outline cancel-request" data-id="${req.id}" style="margin-top:0.75rem;padding:0.4rem 1rem;">Отменить</button>` : ''}
            </div>
        `).join('');
        
        document.querySelectorAll('.cancel-request').forEach(btn => {
            btn.addEventListener('click', () => {
                openModal('Подтверждение', 'Вы уверены, что хотите отменить заявку?', () => {
                    const requests = getAllRequests();
                    const idx = requests.findIndex(r => r.id === btn.dataset.id);
                    if (idx !== -1 && requests[idx].status === 'pending') {
                        requests[idx].status = 'cancelled';
                        saveRequests(requests);
                        refreshList();
                    }
                });
            });
        });
    }
    
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.status;
            refreshList();
        });
    });
    
    document.getElementById('newRequestBtn').addEventListener('click', () => {
        const modalHtml = `<h2>Создание заявки</h2><form id="createRequestForm"><div class="form-group"><label>Тип справки</label><select id="requestType" required><option value="Справка об обучении">Справка об обучении</option><option value="Академическая справка">Академическая справка</option><option value="Справка для ГИБДД">Справка для ГИБДД</option></select></div><div class="form-group"><label>Причина</label><textarea id="requestReason" rows="3" required minlength="10" placeholder="Укажите причину (не менее 10 символов)"></textarea><div id="reasonError" class="error-message"></div></div><div class="modal-buttons"><button type="button" class="btn btn-secondary" id="cancelModalBtn">Отмена</button><button type="submit" class="btn btn-primary">Отправить</button></div></form>`;
        const tempDiv = document.createElement('div');
        tempDiv.innerHTML = modalHtml;
        const form = tempDiv.querySelector('#createRequestForm');
        const reason = form.querySelector('#requestReason');
        const reasonError = form.querySelector('#reasonError');
        const validate = () => { if (reason.value.length < 10) { reasonError.textContent = 'Причина должна быть не менее 10 символов'; return false; } reasonError.textContent = ''; return true; };
        reason.addEventListener('input', validate);
        form.addEventListener('submit', (e) => {
            e.preventDefault();
            if (!validate()) return;
            const newRequest = { id: Date.now().toString(), userId: user.id, type: form.querySelector('#requestType').value, reason: reason.value, status: 'pending', comment: null, attachedFile: null, createdAt: new Date().toISOString(), updatedAt: null };
            const requests = getAllRequests();
            requests.push(newRequest);
            saveRequests(requests);
            closeModal();
            refreshList();
        });
        form.querySelector('#cancelModalBtn').addEventListener('click', closeModal);
        openModalWithContent(form, null);
    });
    
    refreshList();
}