function showToast(message) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toastMessage');
    toastMessage.textContent = message;
    toast.classList.add('show', 'success');

    setTimeout(() => {
        toast.classList.remove('show', 'success');
    }, 3000);
}

function exportData() {
    const dataStr = JSON.stringify(window.meetingData, null, 2);
    const blob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `会议数据_${formatDate(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('数据已导出');
}

function importData(event) {
    const file = event.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
        try {
            const importedData = JSON.parse(e.target.result);
            const convertedData = convertToNewFormat(importedData);
            
            for (const dateKey in convertedData) {
                const newMeetings = convertedData[dateKey];
                if (!window.meetingData[dateKey]) {
                    window.meetingData[dateKey] = newMeetings;
                } else {
                    const existingMeetings = window.meetingData[dateKey];
                    window.meetingData[dateKey] = [...existingMeetings, ...newMeetings];
                }
            }
            
            saveToStorage();
            loadMeetingForDate(formatDate(window.currentDate));
            showToast('数据导入成功');
        } catch (err) {
            showToast('导入失败，文件格式错误');
        }
    };
    reader.readAsText(file);
    event.target.value = '';
}

function convertToNewFormat(data) {
    const converted = {};
    for (const dateKey in data) {
        const meeting = data[dateKey];
        if (Array.isArray(meeting)) {
            converted[dateKey] = meeting;
        } else if (meeting && meeting.meetingInfo) {
            converted[dateKey] = [meeting];
        }
    }
    return converted;
}

function clearAllData() {
    if (confirm('确定要清除所有会议数据吗？此操作不可恢复。')) {
        localStorage.removeItem(STORAGE_KEY);
        localStorage.removeItem(CURRENT_DATE_KEY);
        window.meetingData = {};
        window.currentDate = new Date();
        window.currentMonth = window.currentDate.getMonth();
        window.currentYear = window.currentDate.getFullYear();
        window.currentMeetingDate = null;
        renderDateDisplay();
        renderCalendar();
        loadMeetingForDate(formatDate(window.currentDate));
        showToast('所有数据已清除');
    }
}

window.showToast = showToast;
window.exportData = exportData;
window.importData = importData;
window.convertToNewFormat = convertToNewFormat;
window.clearAllData = clearAllData;
