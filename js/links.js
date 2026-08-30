// 关联链接统一打开模块：按协议分流（http/https、file、自定义协议），失败场景统一回退复制兜底
(function () {
    const PROTOCOL_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;
    const DOMAIN_LIKE_RE = /^[\w-]+(\.[\w-]+)+([/?#].*)?$/;

    function openLink(url) {
        const trimmed = String(url || '').trim();
        if (!trimmed) {
            showToast('链接为空，请先在编辑会议中补充');
            return;
        }

        let target = trimmed;
        // 无协议（mailto/tel 等自带冒号均视为有协议）且形如域名/路径时补全 https://，避免被当作相对路径
        if (!PROTOCOL_RE.test(target) && DOMAIN_LIKE_RE.test(target)) {
            target = 'https://' + target;
        }

        const scheme = (target.match(PROTOCOL_RE) || [''])[0].replace(/:$/, '').toLowerCase();

        if (!scheme || scheme === 'http' || scheme === 'https') {
            openWebLink(target);
        } else if (scheme === 'file') {
            // file:// 受浏览器安全策略限制，网页无法直接打开本地文件，直接走复制兜底
            copyWithToast(target, '浏览器无法直接打开本地文件，链接已复制，请粘贴到对应软件中');
        } else {
            openByCustomProtocol(target);
        }
    }

    function openWebLink(url) {
        const win = window.open(url, '_blank', 'noopener');
        // 返回 null 说明新窗口被浏览器弹窗拦截，回退复制兜底
        if (!win) {
            copyWithToast(url, '新窗口打开被拦截，链接已复制，请粘贴到浏览器打开');
        }
    }

    // 自定义协议（feishu://、dingtalk://、mailto:、tel: 等）：触发系统外部协议处理，并用失焦/后台化检测是否唤起成功
    function openByCustomProtocol(url) {
        // 记录当前页面 URL：设置自定义协议一般不会真正导航离开，无需恢复
        const prevUrl = window.location.href;

        let timer = null;

        function cleanup() {
            window.removeEventListener('blur', onBlur);
            document.removeEventListener('visibilitychange', onVisibilityChange);
            window.removeEventListener('pagehide', onPageHide);
            if (timer) clearTimeout(timer);
        }

        // 页面失焦或转入后台，说明系统已接管、唤起了外部应用，取消兜底
        function onBlur() {
            cleanup();
        }

        function onVisibilityChange() {
            if (document.visibilityState === 'hidden') {
                cleanup();
            }
        }

        // 页面发生跳转离开时仅清理定时器与监听，不做任何兜底处理
        function onPageHide() {
            cleanup();
        }

        window.addEventListener('blur', onBlur);
        document.addEventListener('visibilitychange', onVisibilityChange);
        window.addEventListener('pagehide', onPageHide);

        timer = setTimeout(() => {
            // 2 秒内页面始终可见且未失焦，判定唤起失败，回退复制兜底
            cleanup();
            copyWithToast(url, '未能唤起系统应用，链接已复制，请手动粘贴打开');
        }, 2000);

        window.location.href = url;
    }

    function copyWithToast(url, message) {
        copyToClipboardFallback(url).then((ok) => {
            if (ok) showToast(message);
        });
    }

    // 复制兜底：优先 Clipboard API（需安全上下文），失败时降级为隐藏 textarea + execCommand
    async function copyToClipboardFallback(url) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            try {
                await navigator.clipboard.writeText(url);
                return true;
            } catch (e) {
                // 无剪贴板权限或非安全上下文，落入 execCommand 降级方案
            }
        }

        const textarea = document.createElement('textarea');
        textarea.value = url;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);

        let ok = false;
        try {
            ok = document.execCommand('copy');
        } catch (e) {
            ok = false;
        }
        document.body.removeChild(textarea);
        return ok;
    }

    window.openLink = openLink;
})();
