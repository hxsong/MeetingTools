function getStatusText(status) {
    const statusMap = {
        'pending': '待讨论',
        'in_progress': '进行中',
        'completed': '已完成'
    };
    return statusMap[status] || status;
}

function renderItems(items, dateStr, meetingIndex) {
    const container = document.getElementById('meetingItems');
    container.innerHTML = items.map((item, index) => {
        const timerKey = `${dateStr}-${meetingIndex}-${item.id}`;
        const timer = window.timerState[timerKey] || { running: false, elapsed: 0 };
        const timerDisplay = formatElapsedTime(timer.elapsed);
        const timerClass = timer.running ? 'running' : (timer.elapsed > 0 ? 'stopped' : '');
        const timerBtnIcon = timer.running ? 
            '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>' : 
            '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></svg>';
        
        return `
        <div class="meeting-item expanded ${item.status === 'in_progress' ? 'active' : ''}" id="item-${index}" data-id="${item.id}">
            <div class="meeting-item-header" onclick="toggleItem(this)">
                <div class="item-number">${String(index + 1).padStart(2, '0')}</div>
                <div class="item-info">
                    <div class="item-title-row">
                        <span class="item-title">${item.title}</span>
                        <span class="item-status ${item.status}">${getStatusText(item.status)}</span>
                    </div>
                    <div class="item-description">${item.description}</div>
                </div>
                <div class="item-meta">
                    <div class="item-time">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                            <circle cx="12" cy="12" r="10"/>
                            <polyline points="12 6 12 12 16 14"/>
                        </svg>
                        ${item.allocatedTime}
                    </div>
                    <div class="item-timer ${timerClass}" id="timer-${timerKey}">
                        <span>${timerDisplay}</span>
                        <button class="item-timer-btn ${timer.running ? 'stop' : 'start'}" onclick="event.stopPropagation(); toggleTimer('${dateStr}', ${meetingIndex}, '${item.id}')">
                            ${timerBtnIcon}
                        </button>
                    </div>
                    <svg class="item-expand-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="6 9 12 15 18 9"/>
                    </svg>
                </div>
            </div>
            <div class="meeting-item-details">
                <div class="details-content">
                    <div class="details-label">事项详情</div>
                    <p class="item-full-description">${item.description}</p>
                    ${item.links && item.links.length > 0 ? `
                        <div class="links-section">
                            <div class="details-label">关联链接</div>
                            <div class="links-grid">
                                ${item.links.map(link => `
                                    <a href="${link.url}" target="_blank" class="link-card" onclick="event.preventDefault(); event.stopPropagation(); openLink('${link.url}')">
                                        <div class="link-icon ${link.type}">${linkTypeIcons[link.type]?.icon || '🔗'}</div>
                                        <div class="link-info">
                                            <div class="link-name">${link.name}</div>
                                            <div class="link-type">${linkTypeIcons[link.type]?.label || '链接'}</div>
                                        </div>
                                        <div class="link-actions">
                                            <button class="link-action" onclick="event.preventDefault(); event.stopPropagation(); copyLink('${link.url}')" title="复制链接">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                                                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                                                </svg>
                                            </button>
                                        </div>
                                    </a>
                                `).join('')}
                            </div>
                        </div>
                    ` : ''}
                    <div class="details-label" style="margin-top: 16px;">切换状态</div>
                    <div class="status-selector">
                        <button class="status-option ${item.status === 'pending' ? 'active pending' : ''}" onclick="changeStatus('${dateStr}', '${item.id}', 'pending')">待讨论</button>
                        <button class="status-option ${item.status === 'in_progress' ? 'active in-progress' : ''}" onclick="changeStatus('${dateStr}', '${item.id}', 'in_progress')">进行中</button>
                        <button class="status-option ${item.status === 'completed' ? 'active completed' : ''}" onclick="changeStatus('${dateStr}', '${item.id}', 'completed')">已完成</button>
                    </div>
                </div>
            </div>
        </div>
    `;
    }).join('');
}

function toggleItem(header) {
    const item = header.closest('.meeting-item');
    item.classList.toggle('expanded');
}

function changeStatus(dateStr, itemId, newStatus) {
    const meetings = window.meetingData[dateStr];
    if (!meetings || window.selectedMeetingIndex === null) return;

    const meeting = meetings[window.selectedMeetingIndex];
    if (!meeting) return;

    const item = meeting.items.find(item => item.id === itemId);
    if (item) {
        const timerKey = `${dateStr}-${window.selectedMeetingIndex}-${itemId}`;
        
        if (newStatus === 'pending') {
            if (window.timerState[timerKey]) {
                if (window.timerState[timerKey].running) {
                    clearInterval(window.timerIntervals[timerKey]);
                    window.timerIntervals[timerKey] = null;
                }
                window.timerState[timerKey] = { running: false, elapsed: 0 };
            }
        } else if (newStatus === 'completed') {
            if (window.timerState[timerKey] && window.timerState[timerKey].running) {
                clearInterval(window.timerIntervals[timerKey]);
                window.timerIntervals[timerKey] = null;
                window.timerState[timerKey].running = false;
            }
        }
        
        item.status = newStatus;
        saveToStorage();
        refreshCurrentMeetingView();
    }
}

function refreshCurrentMeetingView() {
    if (window.currentMeetingDate && window.selectedMeetingIndex !== null) {
        const meetings = window.meetingData[window.currentMeetingDate];
        if (meetings && meetings[window.selectedMeetingIndex]) {
            renderMeetingDetails(meetings[window.selectedMeetingIndex], window.currentMeetingDate);
            renderItems(meetings[window.selectedMeetingIndex].items, window.currentMeetingDate, window.selectedMeetingIndex);
            updateNextItemHint(meetings[window.selectedMeetingIndex].items);
        }
    }
}

function updateNextItemHint(items) {
    const hint = document.getElementById('nextItemHint');
    const titleEl = document.getElementById('nextItemTitle');

    const currentIndex = items.findIndex(item => item.status === 'in_progress');
    if (currentIndex >= 0 && currentIndex < items.length - 1) {
        hint.style.display = 'flex';
        titleEl.textContent = items[currentIndex + 1].title;
    } else if (currentIndex === -1) {
        const pendingIndex = items.findIndex(item => item.status === 'pending');
        if (pendingIndex >= 0 && pendingIndex < items.length - 1) {
            hint.style.display = 'flex';
            titleEl.textContent = items[pendingIndex + 1].title;
        } else {
            hint.style.display = 'none';
        }
    } else {
        hint.style.display = 'none';
    }
}

function copyLink(url) {
    navigator.clipboard.writeText(url).then(() => {
        showToast('链接已复制到剪贴板');
    }).catch(() => {
        showToast('复制失败，请手动复制');
    });
}

window.getStatusText = getStatusText;
window.renderItems = renderItems;
window.toggleItem = toggleItem;
window.changeStatus = changeStatus;
window.refreshCurrentMeetingView = refreshCurrentMeetingView;
window.updateNextItemHint = updateNextItemHint;
window.copyLink = copyLink;
