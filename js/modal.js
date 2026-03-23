function openNewMeetingModal(dateStr = null, forceNew = false, meetingIndex = null) {
    window.editingDate = dateStr || formatDate(window.currentDate);
    window.editingMeetingIndex = meetingIndex;
    const meetings = window.meetingData[window.editingDate];
    const isEdit = !forceNew && meetings && meetings.length > 0 && meetingIndex !== null;
    
    document.getElementById('modalTitle').textContent = isEdit ? '编辑会议' : '新建会议';
    document.getElementById('deleteMeetingBtn').style.display = isEdit ? 'block' : 'none';
    
    document.getElementById('formMeetingDate').value = window.editingDate;
    
    if (isEdit) {
        const meeting = meetings[meetingIndex];
        document.getElementById('formMeetingTitle').value = meeting.meetingInfo.title;
        document.getElementById('formMeetingStartTime').value = meeting.meetingInfo.startTime;
        document.getElementById('formMeetingEndTime').value = meeting.meetingInfo.endTime;
        document.getElementById('formMeetingHost').value = meeting.meetingInfo.host;
        window.formParticipants = [...meeting.meetingInfo.participants];
        window.formItems = JSON.parse(JSON.stringify(meeting.items));
    } else {
        document.getElementById('formMeetingTitle').value = '';
        document.getElementById('formMeetingStartTime').value = '09:00';
        document.getElementById('formMeetingEndTime').value = '10:00';
        document.getElementById('formMeetingHost').value = '';
        window.formParticipants = [];
        window.formItems = [{ id: '01', title: '', description: '', status: 'pending', allocatedTime: '10 分钟', links: [] }];
    }
    
    updateDuration();
    renderParticipants();
    renderItemsEditor();
    
    document.getElementById('meetingModal').classList.add('active');
}

function closeModal() {
    document.getElementById('meetingModal').classList.remove('active');
    window.editingDate = null;
    window.formParticipants = [];
    window.formItems = [];
}

function updateDuration() {
    const startTime = document.getElementById('formMeetingStartTime').value;
    const endTime = document.getElementById('formMeetingEndTime').value;
    
    if (startTime && endTime) {
        const [startHour, startMin] = startTime.split(':').map(Number);
        const [endHour, endMin] = endTime.split(':').map(Number);
        const durationMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
        
        if (durationMinutes > 0) {
            document.getElementById('durationDisplay').innerHTML = `时长：<span>${durationMinutes} 分钟</span>`;
        } else {
            document.getElementById('durationDisplay').innerHTML = `时长：<span style="color: var(--error);">结束时间需晚于开始时间</span>`;
        }
    }
}

function handleParticipantKeypress(event) {
    if (event.key === 'Enter') {
        addParticipant();
    }
}

function addParticipant() {
    const input = document.getElementById('newParticipant');
    const name = input.value.trim();
    
    if (name && !window.formParticipants.includes(name)) {
        window.formParticipants.push(name);
        input.value = '';
        renderParticipants();
    }
}

function removeParticipant(name) {
    window.formParticipants = window.formParticipants.filter(p => p !== name);
    renderParticipants();
}

function renderParticipants() {
    const container = document.getElementById('participantsList');
    container.innerHTML = window.formParticipants.map(p => `
        <div class="participant-tag">
            ${p}
            <button onclick="removeParticipant('${p}')">×</button>
        </div>
    `).join('');
}

function addNewItem() {
    const newId = String(window.formItems.length + 1).padStart(2, '0');
    window.formItems.push({
        id: newId,
        title: '',
        description: '',
        status: 'pending',
        allocatedTime: '10 分钟',
        links: []
    });
    renderItemsEditor();
}

function removeItem(index) {
    if (window.formItems.length > 1) {
        window.formItems.splice(index, 1);
        window.formItems.forEach((item, i) => {
            item.id = String(i + 1).padStart(2, '0');
        });
        renderItemsEditor();
    } else {
        showToast('至少保留一个事项');
    }
}

function updateItemField(index, field, value) {
    window.formItems[index][field] = value;
}

function addLink(itemIndex) {
    window.formItems[itemIndex].links.push({ name: '', type: 'doc', url: '' });
    renderItemsEditor();
}

function removeLink(itemIndex, linkIndex) {
    window.formItems[itemIndex].links.splice(linkIndex, 1);
    renderItemsEditor();
}

function updateLink(itemIndex, linkIndex, field, value) {
    window.formItems[itemIndex].links[linkIndex][field] = value;
}

function renderItemsEditor() {
    const container = document.getElementById('itemsEditorList');
    container.innerHTML = window.formItems.map((item, index) => `
        <div class="item-editor">
            <div class="item-editor-header">
                <div class="item-editor-title">
                    <span class="item-editor-number">${String(index + 1).padStart(2, '0')}</span>
                    事项 ${index + 1}
                </div>
                <div class="item-editor-actions">
                    <button class="item-editor-btn danger" onclick="removeItem(${index})">删除</button>
                </div>
            </div>
            <div class="form-row">
                <div class="form-group" style="margin-bottom: 0;">
                    <input type="text" class="form-input" placeholder="事项标题" value="${item.title}" onchange="updateItemField(${index}, 'title', this.value)">
                </div>
                <div class="form-group" style="margin-bottom: 0; width: 120px;">
                    <select class="form-select" onchange="updateItemField(${index}, 'allocatedTime', this.value)">
                        <option value="5 分钟" ${item.allocatedTime === '5 分钟' ? 'selected' : ''}>5 分钟</option>
                        <option value="10 分钟" ${item.allocatedTime === '10 分钟' ? 'selected' : ''}>10 分钟</option>
                        <option value="15 分钟" ${item.allocatedTime === '15 分钟' ? 'selected' : ''}>15 分钟</option>
                        <option value="20 分钟" ${item.allocatedTime === '20 分钟' ? 'selected' : ''}>20 分钟</option>
                        <option value="30 分钟" ${item.allocatedTime === '30 分钟' ? 'selected' : ''}>30 分钟</option>
                        <option value="45 分钟" ${item.allocatedTime === '45 分钟' ? 'selected' : ''}>45 分钟</option>
                        <option value="60 分钟" ${item.allocatedTime === '60 分钟' ? 'selected' : ''}>60 分钟</option>
                    </select>
                </div>
            </div>
            <div class="form-group" style="margin-bottom: 0; margin-top: 12px;">
                <input type="text" class="form-input" placeholder="事项描述" value="${item.description}" onchange="updateItemField(${index}, 'description', this.value)">
            </div>
            ${item.links && item.links.length > 0 ? `
                <div class="links-editor">
                    <div class="links-editor-title">关联链接</div>
                    ${item.links.map((link, linkIndex) => `
                        <div class="link-editor-item">
                            <input type="text" class="form-input" placeholder="链接名称" value="${link.name}" onchange="updateLink(${index}, ${linkIndex}, 'name', this.value)">
                            <select class="form-select" onchange="updateLink(${index}, ${linkIndex}, 'type', this.value)">
                                <option value="doc" ${link.type === 'doc' ? 'selected' : ''}>文档</option>
                                <option value="ppt" ${link.type === 'ppt' ? 'selected' : ''}>PPT</option>
                                <option value="figma" ${link.type === 'figma' ? 'selected' : ''}>设计稿</option>
                                <option value="video" ${link.type === 'video' ? 'selected' : ''}>视频</option>
                                <option value="web" ${link.type === 'web' ? 'selected' : ''}>网页</option>
                                <option value="task" ${link.type === 'task' ? 'selected' : ''}>任务</option>
                            </select>
                            <input type="text" class="form-input" placeholder="链接地址" value="${link.url}" onchange="updateLink(${index}, ${linkIndex}, 'url', this.value)">
                            <button class="link-editor-btn danger" onclick="removeLink(${index}, ${linkIndex})">
                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                    <line x1="18" y1="6" x2="6" y2="18"/>
                                    <line x1="6" y1="6" x2="18" y2="18"/>
                                </svg>
                            </button>
                        </div>
                    `).join('')}
                    <button class="add-link-btn" onclick="addLink(${index})">+ 添加链接</button>
                </div>
            ` : `
                <button class="add-link-btn" onclick="addLink(${index})" style="margin-top: 12px;">+ 添加链接</button>
            `}
        </div>
    `).join('');
}

function saveMeeting() {
    const dateStr = document.getElementById('formMeetingDate').value;
    const title = document.getElementById('formMeetingTitle').value.trim();
    const startTime = document.getElementById('formMeetingStartTime').value;
    const endTime = document.getElementById('formMeetingEndTime').value;
    const host = document.getElementById('formMeetingHost').value.trim();
    
    if (!dateStr || !title || !startTime || !endTime || !host) {
        showToast('请填写所有必填字段');
        return;
    }
    
    const [startHour, startMin] = startTime.split(':').map(Number);
    const [endHour, endMin] = endTime.split(':').map(Number);
    const durationMinutes = (endHour * 60 + endMin) - (startHour * 60 + startMin);
    
    if (durationMinutes <= 0) {
        showToast('结束时间需晚于开始时间');
        return;
    }
    
    const validItems = window.formItems.filter(item => item.title.trim());
    if (validItems.length === 0) {
        showToast('请至少填写一个事项标题');
        return;
    }

    const newMeeting = {
        meetingDate: dateStr,
        meetingInfo: {
            title,
            startTime,
            endTime,
            duration: `${durationMinutes} 分钟`,
            host,
            participants: window.formParticipants
        },
        items: validItems
    };

    if (!window.meetingData[dateStr]) {
        window.meetingData[dateStr] = [];
    }

    if (window.editingMeetingIndex !== null && window.editingMeetingIndex !== undefined) {
        window.meetingData[dateStr][window.editingMeetingIndex] = newMeeting;
    } else {
        window.meetingData[dateStr].push(newMeeting);
    }
    
    saveToStorage();
    
    window.currentDate = new Date(dateStr);
    window.currentMonth = window.currentDate.getMonth();
    window.currentYear = window.currentDate.getFullYear();
    renderDateDisplay();
    renderCalendar();
    loadMeetingForDate(dateStr);
    
    closeModal();
    showToast(window.editingMeetingIndex !== null ? '会议已更新' : '会议已创建');
}

function deleteMeeting() {
    const meetings = window.meetingData[window.editingDate];
    if (window.editingDate && meetings && window.editingMeetingIndex !== null && window.editingMeetingIndex !== undefined) {
        if (confirm('确定要删除这个会议吗？此操作不可恢复。')) {
            meetings.splice(window.editingMeetingIndex, 1);
            if (meetings.length === 0) {
                delete window.meetingData[window.editingDate];
            }
            saveToStorage();
            loadMeetingForDate(formatDate(window.currentDate));
            closeModal();
            showToast('会议已删除');
        }
    }
}

window.openNewMeetingModal = openNewMeetingModal;
window.closeModal = closeModal;
window.updateDuration = updateDuration;
window.handleParticipantKeypress = handleParticipantKeypress;
window.addParticipant = addParticipant;
window.removeParticipant = removeParticipant;
window.renderParticipants = renderParticipants;
window.addNewItem = addNewItem;
window.removeItem = removeItem;
window.updateItemField = updateItemField;
window.addLink = addLink;
window.removeLink = removeLink;
window.updateLink = updateLink;
window.renderItemsEditor = renderItemsEditor;
window.saveMeeting = saveMeeting;
window.deleteMeeting = deleteMeeting;
