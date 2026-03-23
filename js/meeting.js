function loadMeetingForDate(dateStr) {
    const noMeeting = document.getElementById('noMeeting');
    const meetingListSection = document.getElementById('meetingListSection');
    const meetingContent = document.getElementById('meetingContent');

    const meetings = window.meetingData[dateStr];
    
    if (!meetings || meetings.length === 0) {
        noMeeting.style.display = 'block';
        meetingListSection.style.display = 'none';
        meetingContent.style.display = 'none';
        window.currentMeetingDate = null;
        window.selectedMeetingIndex = null;
        return;
    }

    noMeeting.style.display = 'none';
    meetingListSection.style.display = 'block';
    meetingContent.style.display = 'none';
    window.currentMeetingDate = dateStr;
    window.selectedMeetingIndex = null;
    renderMeetingList(meetings, dateStr);
}

function renderMeetingList(meetings, dateStr) {
    const meetingList = document.getElementById('meetingList');
    const meetingCount = document.getElementById('meetingCount');
    meetingCount.textContent = meetings.length;
    
    meetingList.innerHTML = meetings.map((meeting, index) => `
        <div class="meeting-list-item ${window.selectedMeetingIndex === index ? 'active' : ''}" onclick="selectMeeting('${dateStr}', ${index})">
            <div class="meeting-list-item-info">
                <div class="meeting-list-item-title">${meeting.meetingInfo.title}</div>
                <div class="meeting-list-item-meta">
                    <span>${meeting.meetingInfo.startTime} - ${meeting.meetingInfo.endTime}</span>
                    <span>主持人：${meeting.meetingInfo.host}</span>
                    <span>${meeting.items.length} 个事项</span>
                </div>
            </div>
            <div class="meeting-list-item-actions">
                <button class="item-action-btn" onclick="event.stopPropagation(); editMeetingByIndex('${dateStr}', ${index})" title="编辑">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/>
                        <path d="M18.5 2.5a2.121 2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>
                    </svg>
                </button>
            </div>
        </div>
    `).join('');
}

function selectMeeting(dateStr, index) {
    window.selectedMeetingIndex = index;
    const meetings = window.meetingData[dateStr];
    if (meetings && meetings[index]) {
        document.getElementById('meetingListSection').style.display = 'none';
        document.getElementById('meetingContent').style.display = 'block';
        document.getElementById('backToListBtn').style.display = 'inline-flex';
        renderMeetingDetails(meetings[index], dateStr);
        renderMeetingList(meetings, dateStr);
    }
}

function renderMeetingDetails(meeting, dateStr) {
    document.getElementById('meetingTitle').textContent = meeting.meetingInfo.title;
    document.getElementById('meetingTime').textContent = `${meeting.meetingInfo.startTime} - ${meeting.meetingInfo.endTime} (${meeting.meetingInfo.duration})`;
    document.getElementById('meetingHost').textContent = meeting.meetingInfo.host;
    document.getElementById('editMeetingBtn').style.display = 'block';

    const participantsContainer = document.getElementById('meetingParticipants');
    participantsContainer.innerHTML = meeting.meetingInfo.participants.map(p => `
        <div class="participant">
            <div class="participant-avatar">${p.charAt(0)}</div>
            ${p}
        </div>
    `).join('');

    document.getElementById('itemsCount').textContent = meeting.items.length;

    renderItems(meeting.items, dateStr, window.selectedMeetingIndex);
    updateNextItemHint(meeting.items);
}

function editMeetingByIndex(dateStr, index) {
    openNewMeetingModal(dateStr, false, index);
}

function backToMeetingList() {
    if (window.currentMeetingDate) {
        window.selectedMeetingIndex = null;
        document.getElementById('meetingContent').style.display = 'none';
        document.getElementById('meetingListSection').style.display = 'block';
        document.getElementById('backToListBtn').style.display = 'none';
        renderMeetingList(window.meetingData[window.currentMeetingDate], window.currentMeetingDate);
    }
}

function editCurrentMeeting() {
    if (window.currentMeetingDate && window.selectedMeetingIndex !== null) {
        openNewMeetingModal(window.currentMeetingDate, false, window.selectedMeetingIndex);
    }
}

window.loadMeetingForDate = loadMeetingForDate;
window.renderMeetingList = renderMeetingList;
window.selectMeeting = selectMeeting;
window.renderMeetingDetails = renderMeetingDetails;
window.editMeetingByIndex = editMeetingByIndex;
window.backToMeetingList = backToMeetingList;
window.editCurrentMeeting = editCurrentMeeting;
