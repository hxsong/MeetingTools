function loadFromStorage() {
    const savedDate = localStorage.getItem(CURRENT_DATE_KEY);
    if (savedDate) {
        window.currentDate = new Date(savedDate);
        window.currentMonth = window.currentDate.getMonth();
        window.currentYear = window.currentDate.getFullYear();
    }

    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        window.meetingData = JSON.parse(savedData);
    }

    const savedTimerState = localStorage.getItem(TIMER_STATE_KEY);
    if (savedTimerState) {
        window.timerState = JSON.parse(savedTimerState);
    }
}

function saveToStorage() {
    localStorage.setItem(CURRENT_DATE_KEY, formatDate(window.currentDate));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(window.meetingData));
    localStorage.setItem(TIMER_STATE_KEY, JSON.stringify(window.timerState));
}

function formatDate(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

window.loadFromStorage = loadFromStorage;
window.saveToStorage = saveToStorage;
window.formatDate = formatDate;
