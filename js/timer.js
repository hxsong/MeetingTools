function formatElapsedTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    if (hours > 0) {
        return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }
    return `${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function toggleTimer(dateStr, meetingIndex, itemId) {
    const timerKey = `${dateStr}-${meetingIndex}-${itemId}`;
    const meetings = window.meetingData[dateStr];
    if (!meetings) return;
    
    const meeting = meetings[meetingIndex];
    if (!meeting) return;
    
    const currentItem = meeting.items.find(item => item.id === itemId);
    if (!currentItem) return;
    
    if (!window.timerState[timerKey]) {
        window.timerState[timerKey] = { running: false, elapsed: 0 };
    }
    
    if (window.timerState[timerKey].running) {
        window.timerState[timerKey].running = false;
        clearInterval(window.timerIntervals[timerKey]);
        window.timerIntervals[timerKey] = null;
        currentItem.status = 'completed';
    } else {
        for (const key in window.timerState) {
            if (window.timerState[key].running) {
                window.timerState[key].running = false;
                clearInterval(window.timerIntervals[key]);
                window.timerIntervals[key] = null;
                const otherParts = key.split('-');
                if (otherParts[0] === dateStr && parseInt(otherParts[1]) === meetingIndex) {
                    const otherItemId = otherParts.slice(2).join('-');
                    const otherItem = meeting.items.find(item => item.id === otherItemId);
                    if (otherItem) {
                        otherItem.status = 'completed';
                    }
                }
            }
        }
        
        window.timerState[timerKey].elapsed = 0;
        window.timerState[timerKey].running = true;
        currentItem.status = 'in_progress';
        window.timerIntervals[timerKey] = setInterval(() => {
            window.timerState[timerKey].elapsed++;
            updateTimerDisplay(timerKey);
        }, 1000);
    }
    
    saveToStorage();
    refreshCurrentMeetingView();
}

function updateTimerDisplay(timerKey) {
    const timerEl = document.getElementById(`timer-${timerKey}`);
    if (timerEl && window.timerState[timerKey]) {
        const timer = window.timerState[timerKey];
        const timeSpan = timerEl.querySelector('span');
        const btn = timerEl.querySelector('button');
        
        if (timeSpan) {
            timeSpan.textContent = formatElapsedTime(timer.elapsed);
        }
        
        if (btn) {
            if (timer.running) {
                btn.className = 'item-timer-btn stop';
                btn.innerHTML = '<svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><rect x="6" y="4" width="4" height="16"/><rect x="14" y="4" width="4" height="16"/></svg>';
                timerEl.className = 'item-timer running';
            }
        }
    }
}

function resumeTimers() {
    for (const key in window.timerState) {
        const timer = window.timerState[key];
        if (timer.running) {
            window.timerIntervals[key] = setInterval(() => {
                window.timerState[key].elapsed++;
                updateTimerDisplay(key);
            }, 1000);
        }
    }
}

window.formatElapsedTime = formatElapsedTime;
window.toggleTimer = toggleTimer;
window.updateTimerDisplay = updateTimerDisplay;
window.resumeTimers = resumeTimers;
