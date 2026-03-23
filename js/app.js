function init() {
    loadFromStorage();
    renderDateDisplay();
    loadMeetingForDate(formatDate(window.currentDate));
    initCalendar();
    resumeTimers();
}

document.addEventListener('click', (e) => {
    if (!e.target.closest('.date-picker-wrapper')) {
        document.getElementById('calendarPopup').classList.remove('active');
    }
});

init();
