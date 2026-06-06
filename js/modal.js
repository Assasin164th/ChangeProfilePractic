'use strict';

function openModal(title, message, onConfirm) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = `<h3 style="margin-bottom:1rem;">${escapeHtml(title)}</h3><p>${escapeHtml(message)}</p><div class="modal-buttons"><button class="btn btn-secondary" id="modalCancelBtn">Отмена</button><button class="btn btn-primary" id="modalConfirmBtn">Подтвердить</button></div>`;
    modal.style.display = 'flex';
    document.getElementById('modalCancelBtn').onclick = closeModal;
    document.getElementById('modalConfirmBtn').onclick = () => { if (onConfirm) onConfirm(); closeModal(); };
}

function openModalWithContent(contentElement, onOpen) {
    const modal = document.getElementById('modal');
    const modalBody = document.getElementById('modalBody');
    modalBody.innerHTML = '';
    modalBody.appendChild(contentElement);
    modal.style.display = 'flex';
    if (onOpen) onOpen();
}

function closeModal() {
    document.getElementById('modal').style.display = 'none';
    document.getElementById('modalBody').innerHTML = '';
}

function escapeHtml(str) { if (!str) return ''; return str.replace(/[&<>]/g, m => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m])); }

function getStatusText(status) {
    const texts = { pending: 'На рассмотрении', ready: 'Готово', rejected: 'Отклонено', cancelled: 'Отменено' };
    return texts[status] || status;
}