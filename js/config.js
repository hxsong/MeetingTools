const STORAGE_KEY = 'meeting_data';
const CURRENT_DATE_KEY = 'current_selected_date';
const TIMER_STATE_KEY = 'meeting_timer_state';

let currentDate = new Date();
let currentMonth = new Date().getMonth();
let currentYear = new Date().getFullYear();
let meetingData = {};
let activeItemId = null;
let timerState = {};
let timerIntervals = {};
let editingDate = null;
let editingMeetingIndex = null;
let formParticipants = [];
let formItems = [];
let currentMeetingDate = null;
let selectedMeetingIndex = null;

const linkTypeIcons = {
    doc: { icon: '📄', label: '文档' },
    ppt: { icon: '📊', label: 'PPT' },
    figma: { icon: '🎨', label: '设计稿' },
    video: { icon: '🎬', label: '视频' },
    web: { icon: '🌐', label: '网页' },
    task: { icon: '✅', label: '任务' }
};

window.STORAGE_KEY = STORAGE_KEY;
window.CURRENT_DATE_KEY = CURRENT_DATE_KEY;
window.TIMER_STATE_KEY = TIMER_STATE_KEY;
window.currentDate = currentDate;
window.currentMonth = currentMonth;
window.currentYear = currentYear;
window.meetingData = meetingData;
window.activeItemId = activeItemId;
window.timerState = timerState;
window.timerIntervals = timerIntervals;
window.editingDate = editingDate;
window.editingMeetingIndex = editingMeetingIndex;
window.formParticipants = formParticipants;
window.formItems = formItems;
window.currentMeetingDate = currentMeetingDate;
window.selectedMeetingIndex = selectedMeetingIndex;
window.linkTypeIcons = linkTypeIcons;
