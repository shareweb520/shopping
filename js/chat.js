/* 悦购优选 - 智能客服聊天窗口（全站通用：自动注入面板、关键词知识库应答、快捷提问） */
(function (w) {
    'use strict';
    var S = w.Shop;
    var testMode = new URLSearchParams(location.search).get('test');
    var demoMode = new URLSearchParams(location.search).get('demo');

    /* ---------- 客服知识库：关键词命中计分，命中越长越优先 ---------- */
    var RULES = [
        { k: ['人工', '转接', '真人', '投诉', '客服电话'], a: '正在为您转接人工客服…当前排队 2 位，预计等待约 30 秒。人工客服在线时间 9:00–22:00，您也可以先描述一下问题，小悦先帮您看看～' },
        { k: ['发货', '多久', '几天', '什么时候', '物流', '快递', '配送', '到货', '运单', '查件'], a: '现货商品通常在付款后 24 小时内发出，大促期间 48 小时内发货。发货后可在「我的 → 我的订单」里查看物流轨迹；全国大部分地区 2–3 天送达，偏远地区 3–5 天。' },
        { k: ['退货', '退款', '换货', '退换', '售后', '七天', '7天', '无理由', '坏了', '破损', '少发', '漏发'], a: '本店支持 7 天无理由退换货（商品需完好、不影响二次销售）。操作路径：「我的 → 我的订单」找到对应订单，点击「申请退款」或联系客服登记，审核通过后 1–3 个工作日原路退回。生鲜类如有坏果，拍照联系客服坏一赔一。' },
        { k: ['运费', '包邮', '邮费', '快递费', '偏远'], a: '全场商品全国包邮（港澳台及偏远地区除外），无门槛、不额外收取运费。满 199 元还可再减 50 元，提交订单时自动抵扣。' },
        { k: ['优惠券', '优惠', '满减', '折扣', '打折', '活动', '领券', '便宜'], a: '首页「🎟️ 领券中心」可领取 30 元新客券、满 199 减 50、满 599 减 100、会员 8.5 折券；优惠券在提交订单满足门槛时自动抵扣，每笔订单限用 1 张，不与其他折扣叠加。' },
        { k: ['尺码', '码数', '多大', '尺寸', '大小', '偏大', '偏小'], a: '服饰鞋包类商品在详情页「规格参数」中都附有尺码信息：运动跑鞋为正常码，脚宽建议选大 1 码；纯棉 T 恤为宽松落肩版型，按平时尺码选择即可；瑜伽垫为 183 × 61cm 加长加宽尺寸。' },
        { k: ['保价', '降价', '差价', '买贵'], a: '本店支持 7 天价保：下单后 7 天内同一商品降价，可凭订单截图联系客服申请退还差价，审核通过后差价原路退回。' },
        { k: ['发票', '开票', '抬头', '税号'], a: '支持开具电子普通发票与增值税专用发票：下单时在备注中填写抬头与税号，或把信息发给客服，发票会在发货后 3 个工作日内发送至您的手机或邮箱。' },
        { k: ['正品', '真假', '保修', '质保', '授权', '假一赔十'], a: '悦购优选所售商品均为品牌官方授权或自营采购，支持正品验证，假一赔十。数码家电享受全国联保 1 年（部分商品 2 年），具体以详情页「规格参数」为准。' },
        { k: ['付款', '支付', '微信', '支付宝', '花呗', '银行卡', '分期'], a: '支持微信支付、支付宝、银行卡与花呗分期。未付款订单会在 30 分钟后自动取消，下单后请及时完成支付哦。' },
        { k: ['地址', '收货', '改地址', '默认地址'], a: '收货地址可在「我的 → 收货地址」中查看和管理，并设置默认地址；订单发货前也可以联系客服协助修改收货信息。' },
        { k: ['客服时间', '上班', '几点', '在线时间'], a: '人工客服在线时间为每天 9:00–22:00；智能助手小悦 7×24 小时在线，随时为您解答发货、退换货、运费、优惠券等常见问题。' },
        { k: ['你好', '您好', '在吗', 'hi', 'hello', '哈喽', '嗨'], a: '您好，我是悦购智能客服小悦 😊 关于发货时间、退换货、运费、优惠券、尺码等问题都可以问我，也可以点下方的快捷问题哦～' },
        { k: ['谢谢', '感谢', '好的', '知道了'], a: '不客气～ 如果还有其他问题随时来找小悦，祝您购物愉快！🎉' }
    ];
    var FALLBACK = '抱歉，小悦还没完全理解您的意思 🤔 您可以换个说法，或点击下方常见问题；需要人工协助请发送「转人工」。';
    var QUICK = ['什么时候发货？', '运费怎么算？', '怎么退货？', '优惠券怎么用？', '尺码怎么选？', '转人工客服'];

    /* 纯函数：根据用户输入返回最匹配的答案 */
    function answer(text) {
        var q = String(text || '').toLowerCase().replace(/\s+/g, '');
        if (!q) return FALLBACK;
        var best = null, bestScore = 0;
        RULES.forEach(function (rule) {
            var score = 0;
            rule.k.forEach(function (kw) {
                if (q.indexOf(kw.toLowerCase()) >= 0) score += kw.length;
            });
            if (score > bestScore) { bestScore = score; best = rule; }
        });
        return best ? best.a : FALLBACK;
    }

    /* ---------- DOM 构建 ---------- */
    var panel, body, input, quickBox, btn;
    function el(tag, cls, html) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (html != null) n.innerHTML = html;
        return n;
    }
    function hhmm() {
        var d = new Date(), p = function (n) { return String(n).padStart(2, '0'); };
        return p(d.getHours()) + ':' + p(d.getMinutes());
    }

    function ensureDom() {
        if (panel) return;
        panel = el('div', 'chat-panel');
        panel.id = 'chatPanel';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '悦购智能客服');
        panel.innerHTML =
            '<div class="chat-head">' +
                '<div class="chat-ava">🤖</div>' +
                '<div class="chat-title"><b>悦购小助手 · 小悦</b><span><i class="dot"></i>在线 · 通常秒回</span></div>' +
                '<button type="button" class="chat-close" id="chatClose" aria-label="关闭客服窗口">✕</button>' +
            '</div>' +
            '<div class="chat-body" id="chatBody"></div>' +
            '<div class="chat-quick" id="chatQuick"></div>' +
            '<form class="chat-input" id="chatForm" autocomplete="off">' +
                '<input id="chatText" placeholder="请描述您的问题，例如：什么时候发货？" aria-label="输入问题">' +
                '<button type="submit">发送</button>' +
            '</form>';
        document.body.appendChild(panel);

        body = panel.querySelector('#chatBody');
        input = panel.querySelector('#chatText');
        quickBox = panel.querySelector('#chatQuick');

        QUICK.forEach(function (q) {
            var b = el('button', '', q);
            b.type = 'button';
            b.addEventListener('click', function () { ask(q); });
            quickBox.appendChild(b);
        });

        panel.querySelector('#chatClose').addEventListener('click', close);
        panel.querySelector('#chatForm').addEventListener('submit', function (e) {
            e.preventDefault();
            var t = input.value.trim();
            if (!t) { input.focus(); return; }
            input.value = '';
            ask(t);
        });

        addTime();
        addMsg('bot', '您好，我是悦购智能客服小悦 😊 请问有什么可以帮您？发货、退换货、运费、优惠券等问题都可以直接问我哦～');
    }

    function addTime() {
        body.appendChild(el('div', 'chat-time', hhmm()));
    }
    function scrollBottom() { body.scrollTop = body.scrollHeight; }

    function addMsg(role, text) {
        var msg = el('div', 'chat-msg ' + role);
        msg.appendChild(el('div', 'cm-ava', role === 'user' ? '我' : '🤖'));
        var b = el('div', 'cm-bubble');
        b.textContent = text;
        msg.appendChild(b);
        body.appendChild(msg);
        scrollBottom();
        return msg;
    }

    /* 机器人应答：先显示“正在输入”，再返回知识库答案 */
    function reply(text) {
        addTime();
        var typing = el('div', 'chat-msg bot typing');
        typing.appendChild(el('div', 'cm-ava', '🤖'));
        typing.appendChild(el('div', 'cm-bubble', '<i></i><i></i><i></i>'));
        body.appendChild(typing);
        scrollBottom();
        var a = answer(text);
        var delay = 420 + Math.min(360, a.length * 2);
        setTimeout(function () {
            typing.parentNode && typing.parentNode.removeChild(typing);
            addMsg('bot', a);
            panel.dispatchEvent(new CustomEvent('chat:reply', { detail: { q: text, a: a } }));
        }, delay);
    }

    function ask(text) {
        ensureDom();
        var t = String(text || '').trim();
        if (!t) return;
        addMsg('user', t);
        reply(t);
    }

    function markRead() {
        if (!btn) return;
        var dot = btn.querySelector('.fb-badge');
        if (dot) dot.parentNode.removeChild(dot);
    }
    function open() {
        ensureDom();
        if (w.ShopCartPanel && w.ShopCartPanel.isOpen()) w.ShopCartPanel.close();
        panel.hidden = false;
        document.body.classList.add('chat-open');
        markRead();
        scrollBottom();
        setTimeout(function () { if (input) input.focus(); }, 60);
        panel.dispatchEvent(new CustomEvent('chat:open'));
    }
    function close() {
        if (!panel) return;
        panel.hidden = true;
        document.body.classList.remove('chat-open');
        panel.dispatchEvent(new CustomEvent('chat:close'));
    }
    function isOpen() { return !!panel && !panel.hidden; }
    function toggle() { isOpen() ? close() : open(); }

    function bindButtons() {
        Array.prototype.forEach.call(document.querySelectorAll('#serviceBtn, [data-chat-open]'), function (b) {
            if (b._chatBound) return;
            b._chatBound = true;
            if (b.id === 'serviceBtn' && !b.querySelector('.fb-badge')) {
                var dot = el('i', 'fb-badge');
                b.appendChild(dot);
            }
            b.addEventListener('click', function (e) {
                e.preventDefault();
                toggle();
            });
            /* 服务保障区的「在线客服」是 div[role=button]，补键盘操作 */
            if (b.getAttribute('role') === 'button') {
                b.addEventListener('keydown', function (e) {
                    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); }
                });
            }
        });
    }

    w.ShopChat = { open: open, close: close, toggle: toggle, ask: ask, answer: answer, isOpen: isOpen };

    document.addEventListener('DOMContentLoaded', function () {
        btn = document.getElementById('serviceBtn');
        ensureDom();
        bindButtons();

        /* -------- ?test=chat：客服窗口自检；?demo=chat：自动演示一段对话（供截图/演示） -------- */
        if (testMode !== 'chat' && demoMode !== 'chat') return;
        setTimeout(function () {
            /* 真实点击悬浮客服按钮（不再直接调用 open，避免自检假阳性） */
            close();
            var svc = document.getElementById('serviceBtn');
            if (svc) svc.click();
            var clickOk = isOpen();
            /* 服务保障区「在线客服」文字入口也可打开 */
            var entry = document.querySelector('[data-chat-open]');
            var entryOk = true;
            if (entry) { close(); entry.click(); entryOk = isOpen(); }
            if (!isOpen()) open();
            var checks = [
                ['点击悬浮客服按钮可打开聊天窗口', clickOk],
                ['服务保障区「在线客服」入口可点击', entryOk],
                ['欢迎语已显示', body.textContent.indexOf('小悦') >= 0],
                ['快捷问题不少于 6 个', quickBox.querySelectorAll('button').length >= 6],
                ['知识库：发货时效', answer('下单后什么时候发货').indexOf('24 小时') >= 0],
                ['知识库：退换货政策', answer('怎么退货').indexOf('7 天无理由') >= 0],
                ['知识库：运费包邮', answer('运费怎么算').indexOf('包邮') >= 0],
                ['知识库：优惠券', answer('优惠券怎么用').indexOf('满 199 减 50') >= 0],
                ['知识库：转人工', answer('转人工').indexOf('人工客服') >= 0],
                ['知识库：兜底回复', answer('asdfghjkl') === FALLBACK]
            ];
            /* 模拟真实发送：点击快捷问题 → 用户消息上屏 → 机器人回复上屏 */
            var qBtn = quickBox.querySelectorAll('button')[2];
            if (demoMode === 'chat') {
                setTimeout(function () { ask('什么时候发货？'); }, 500);
                setTimeout(function () { ask('怎么退货？'); }, 2400);
                return;
            }
            qBtn.click();
            setTimeout(function () {
                var msgs = body.querySelectorAll('.chat-msg');
                var last = msgs[msgs.length - 1];
                checks.push(['点击快捷问题发送用户消息', !!body.querySelector('.chat-msg.user')]);
                checks.push(['机器人自动回复退货问题', last.classList.contains('bot') && last.textContent.indexOf('7 天无理由') >= 0]);
                input.value = '帮我转人工';
                panel.querySelector('#chatForm').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
                setTimeout(function () {
                    var m2 = body.querySelectorAll('.chat-msg');
                    checks.push(['输入框发送并应答人工请求', m2[m2.length - 1].textContent.indexOf('人工客服') >= 0]);
                    checks.push(['发送后不残留“正在输入”', body.querySelectorAll('.chat-msg.typing').length === 0]);
                    if (testMode === 'chat') S.renderTest('客服自检', checks);
                }, 800);
            }, 950);
        }, 300);
    });
})(window);
