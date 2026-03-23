function renderDateDisplay() {
    const options = { year: 'numeric', month: 'long', day: 'numeric', weekday: 'long' };
    document.getElementById('currentDate').textContent = window.currentDate.toLocaleDateString('zh-CN', options);
}

function toggleCalendar() {
    const popup = document.getElementById('calendarPopup');
    const isActive = popup.classList.toggle('active');
    if (isActive) {
        document.getElementById('calendarYear').value = window.currentYear;
        document.getElementById('calendarMonth').value = window.currentMonth;
        renderCalendar();
    }
}

function initCalendar() {
    const yearSelect = document.getElementById('calendarYear');
    const monthSelect = document.getElementById('calendarMonth');

    for (let y = window.currentYear - 1; y <= window.currentYear + 1; y++) {
        const option = document.createElement('option');
        option.value = y;
        option.textContent = y + '年';
        yearSelect.appendChild(option);
    }

    for (let m = 0; m < 12; m++) {
        const option = document.createElement('option');
        option.value = m;
        option.textContent = (m + 1) + '月';
        monthSelect.appendChild(option);
    }

    renderCalendar();
}

function renderCalendar() {
    const calendarDays = document.getElementById('calendarDays');
    calendarDays.innerHTML = '';

    const firstDay = new Date(window.currentYear, window.currentMonth, 1).getDay();
    const daysInMonth = new Date(window.currentYear, window.currentMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(window.currentYear, window.currentMonth, 0).getDate();

    const today = new Date();
    const selectedDate = formatDate(window.currentDate);

    for (let i = firstDay - 1; i >= 0; i--) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = daysInPrevMonth - i;
        calendarDays.appendChild(day);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const dateStr = `${window.currentYear}-${String(window.currentMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
        const dayEl = document.createElement('div');
        dayEl.className = 'calendar-day';
        dayEl.textContent = day;

        if (dateStr === formatDate(today)) {
            dayEl.classList.add('today');
        }
        if (dateStr === selectedDate) {
            dayEl.classList.add('selected');
        }

        dayEl.onclick = () => selectDate(window.currentYear, window.currentMonth, day);
        calendarDays.appendChild(dayEl);
    }

    const remainingDays = 42 - (firstDay + daysInMonth);
    for (let i = 1; i <= remainingDays; i++) {
        const day = document.createElement('div');
        day.className = 'calendar-day other-month';
        day.textContent = i;
        calendarDays.appendChild(day);
    }

    document.getElementById('calendarYear').value = window.currentYear;
    document.getElementById('calendarMonth').value = window.currentMonth;
}

function onCalendarSelectChange() {
    window.currentYear = parseInt(document.getElementById('calendarYear').value);
    window.currentMonth = parseInt(document.getElementById('calendarMonth').value);
    renderCalendar();
}

function changeMonth(delta) {
    window.currentMonth += delta;
    if (window.currentMonth > 11) {
        window.currentMonth = 0;
        window.currentYear++;
    } else if (window.currentMonth < 0) {
        window.currentMonth = 11;
        window.currentYear--;
    }
    updateYearOptions();
    document.getElementById('calendarYear').value = window.currentYear;
    document.getElementById('calendarMonth').value = window.currentMonth;
    renderCalendar();
}

function updateYearOptions() {
    const yearSelect = document.getElementById('calendarYear');
    const currentOption = parseInt(yearSelect.value);
    const minYear = parseInt(yearSelect.options[0].value);
    const maxYear = parseInt(yearSelect.options[yearSelect.options.length - 1].value);
    
    if (window.currentYear < minYear) {
        const option = document.createElement('option');
        option.value = window.currentYear;
        option.textContent = window.currentYear + '年';
        yearSelect.insertBefore(option, yearSelect.options[0]);
    } else if (window.currentYear > maxYear) {
        const option = document.createElement('option');
        option.value = window.currentYear;
        option.textContent = window.currentYear + '年';
        yearSelect.appendChild(option);
    }
}

function selectDate(year, month, day) {
    window.currentDate = new Date(year, month, day);
    window.currentMonth = month;
    window.currentYear = year;
    renderDateDisplay();
    renderCalendar();
    document.getElementById('calendarPopup').classList.remove('active');
    loadMeetingForDate(formatDate(window.currentDate));
    saveToStorage();
}

function setQuickDate(type) {
    const today = new Date();
    switch (type) {
        case 'today':
            window.currentDate = today;
            break;
        case 'tomorrow':
            window.currentDate = new Date(today);
            window.currentDate.setDate(window.currentDate.getDate() + 1);
            break;
        case 'prevWeek':
            window.currentDate = new Date(today);
            window.currentDate.setDate(window.currentDate.getDate() - 7);
            break;
        case 'nextWeek':
            window.currentDate = new Date(today);
            window.currentDate.setDate(window.currentDate.getDate() + 7);
            break;
    }
    window.currentMonth = window.currentDate.getMonth();
    window.currentYear = window.currentDate.getFullYear();
    renderDateDisplay();
    renderCalendar();
    loadMeetingForDate(formatDate(window.currentDate));
    saveToStorage();
}

window.renderDateDisplay = renderDateDisplay;
window.toggleCalendar = toggleCalendar;
window.initCalendar = initCalendar;
window.renderCalendar = renderCalendar;
window.onCalendarSelectChange = onCalendarSelectChange;
window.changeMonth = changeMonth;
window.selectDate = selectDate;
window.setQuickDate = setQuickDate;
