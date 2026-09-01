function attachSortable(container, options) {
    const config = Object.assign({ itemSelector: '', handleSelector: '', onReorder: null }, options);
    if (!container || !config.itemSelector) return;
    // 防重复绑定：同一容器重复初始化会叠加监听器导致回调多次触发，直接返回
    if (container.__sortableAttached) return;
    container.__sortableAttached = true;

    let dragRow = null;

    // 行由 innerHTML 动态重建，每次实时查询以拿到最新 DOM
    function getRows() {
        return Array.from(container.querySelectorAll(config.itemSelector));
    }

    // 从事件目标解析 item 行，须落在当前容器内
    function closestItem(target) {
        if (!target || typeof target.closest !== 'function') return null;
        const row = target.closest(config.itemSelector);
        return row && container.contains(row) ? row : null;
    }

    // 清理拖拽行高亮与落点指示类（querySelector 方式清理，容忍行已被重建）
    function clearVisualState() {
        if (dragRow) dragRow.classList.remove('dragging');
        container.querySelectorAll('.drop-above, .drop-below').forEach(function (row) {
            row.classList.remove('drop-above', 'drop-below');
        });
    }

    container.addEventListener('dragstart', function (e) {
        const row = closestItem(e.target);
        if (!row) return;
        // 手柄区域外发起的拖拽一律阻止；未配置 handleSelector 则整行可拖
        if (config.handleSelector) {
            const handle = e.target.closest(config.handleSelector);
            if (!handle || !row.contains(handle)) {
                e.preventDefault();
                return;
            }
        }
        // 边界：不足 2 行时排序无意义，直接阻止
        if (getRows().length < 2) {
            e.preventDefault();
            return;
        }
        dragRow = row;
        row.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try {
            // Firefox 要求必须 setData 才能正常进入拖拽流程
            e.dataTransfer.setData('text/plain', '');
        } catch (err) {
            // 忽略个别环境 setData 的安全异常
        }
        try {
            // 拖拽源常是手柄（draggable 设在手柄上），默认拖拽影像只是小图标，改为整行更直观
            const rect = row.getBoundingClientRect();
            e.dataTransfer.setDragImage(row, rect.width / 2, rect.height / 2);
        } catch (err) {
            // 个别环境不支持 setDragImage，忽略即可
        }
    });

    container.addEventListener('dragover', function (e) {
        if (!dragRow) return;
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        // 先清除旧落点指示，再按最新位置标记
        container.querySelectorAll('.drop-above, .drop-below').forEach(function (row) {
            row.classList.remove('drop-above', 'drop-below');
        });
        const targetRow = closestItem(e.target);
        if (!targetRow || targetRow === dragRow) return;
        const rect = targetRow.getBoundingClientRect();
        const isUpperHalf = e.clientY < rect.top + rect.height / 2;
        targetRow.classList.add(isUpperHalf ? 'drop-above' : 'drop-below');
    });

    container.addEventListener('drop', function (e) {
        if (!dragRow) return;
        e.preventDefault();
        const rows = getRows();
        const fromIndex = rows.indexOf(dragRow);
        const targetRow = closestItem(e.target);
        let insertIndex = -1;
        if (targetRow && targetRow !== dragRow && fromIndex !== -1) {
            const toIndex = rows.indexOf(targetRow);
            const rect = targetRow.getBoundingClientRect();
            const isUpperHalf = e.clientY < rect.top + rect.height / 2;
            insertIndex = isUpperHalf ? toIndex : toIndex + 1;
            // 索引修正：先 splice 移除原位置元素后，位于其后的插入点需前移一位
            if (fromIndex < insertIndex) insertIndex -= 1;
        }
        clearVisualState();
        dragRow = null;
        // 未落在有效目标行上（insertIndex 为 -1）时仅清理、不回调
        if (fromIndex !== -1 && insertIndex !== -1 && fromIndex !== insertIndex && typeof config.onReorder === 'function') {
            config.onReorder(fromIndex, insertIndex);
        }
    });

    // 兜底：拖拽被取消（Esc / 拖出窗口）时 dragend 仍会触发，确保状态复位
    container.addEventListener('dragend', function () {
        clearVisualState();
        dragRow = null;
    });
}

window.attachSortable = attachSortable;
