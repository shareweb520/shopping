/* 悦购优选 - 个人中心：资料头部、最近购买、订单（待付款/待发货/待收货/待评价/售后）、历史浏览、优惠券、地址、设置 */
(function (w) {
    'use strict';
    var S = w.Shop;
    var params = new URLSearchParams(location.search);
    var test = params.get('test');

    var SETTING_KEY = 'yg_settings', ADDR_KEY = 'yg_addr_default';
    var STATUS_ICON = { '待付款': '💳', '待发货': '📦', '待收货': '🚚', '待评价': '✍️', '已完成': '✅', '售后中': '🛠️' };
    var BADGE_MAP = { '待付款': 'cntPay', '待发货': 'cntShip', '待收货': 'cntRecv', '待评价': 'cntReview', '售后中': 'cntAfter' };

    var ADDRESSES = [
        { name: '李同学', phone: '138****6027', tag: '家', text: '浙江省杭州市西湖区文一西路 969 号 悦购公寓 3 幢 502 室' },
        { name: '李同学', phone: '138****6027', tag: '学校', text: '浙江省杭州市滨江区学院路 88 号 电商学院 2 号楼 306' },
        { name: '李女士', phone: '139****3410', tag: '公司', text: '浙江省杭州市余杭区未来科技城文一西路 1218 号 5 楼' }
    ];
    var COUPONS = [
        { amt: '30', unit: '¥', name: '新客无门槛券', desc: '全场通用 · 无门槛立减 30 元', valid: '有效期至 2026-12-31', off: false },
        { amt: '50', unit: '¥', name: '好物节满减券', desc: '全场满 199 元可用 · 立减 50 元', valid: '有效期至 2026-12-31', off: false },
        { amt: '100', unit: '¥', name: '数码品类券', desc: '数码电子满 599 元可用 · 立减 100 元', valid: '有效期至 2026-12-20', off: false },
        { amt: '8.5', unit: '折', name: '会员专享折扣券', desc: '黄金会员以上可用 · 不与满减叠加', valid: '已过期 · 2026-11-30', off: true }
    ];
    var DEFAULT_SETTINGS = { notifyOrder: true, notifyPromo: false, notifyChat: true };

    var state = { pane: 'recent', orderFilter: '全部' };

    function $(id) { return document.getElementById(id); }
    function pad(n) { return String(n).padStart(2, '0'); }
    function esc(s) {
        return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
    }

    function getSettings() {
        try {
            var s = JSON.parse(localStorage.getItem(SETTING_KEY) || '{}');
            return { notifyOrder: s.notifyOrder !== false, notifyPromo: !!s.notifyPromo, notifyChat: s.notifyChat !== false };
        } catch (e) { return { notifyOrder: true, notifyPromo: false, notifyChat: true }; }
    }
    function saveSettings(s) { try { localStorage.setItem(SETTING_KEY, JSON.stringify(s)); } catch (e) {} }
    function getDefaultAddr() {
        var i = parseInt(localStorage.getItem(ADDR_KEY), 10);
        return isNaN(i) || i < 0 || i >= ADDRESSES.length ? 0 : i;
    }

    /* ---------- 头部资料 ---------- */
    function renderHeader() {
        var u = S.getUser();
        var name = u ? (u.nick || '悦购会员') : '未登录';
        $('uhName').textContent = name;
        $('uhAvatar').textContent = name.charAt(0).toUpperCase();
        $('uhSub').textContent = u
            ? '账号：' + (u.account || '快捷登录') + ' · 已登录' + (u.source ? '（' + u.source + '）' : '') + ' · 欢迎回来挑选好物～'
            : '登录后可同步订单、优惠券与浏览足迹';
        var btn = $('uhLoginBtn');
        if (u) { btn.textContent = '编辑资料'; btn.classList.add('ghost'); }
        else { btn.textContent = '登录 / 注册'; btn.classList.remove('ghost'); }
        $('stCoupons').textContent = COUPONS.filter(function (c) { return !c.off; }).length;
        $('stFoot').textContent = S.getHistory().length;
        /* 设置面板内与登录相关的提示 */
        $('setNickDesc').textContent = u ? '当前昵称「' + name + '」，修改后全站同步显示' : '登录后可修改昵称，用于评价与客服称呼';
        $('setPhoneDesc').textContent = u ? ('已绑定 ' + (/^1\d{10}$/.test(u.account || '') ? u.account.slice(0, 3) + '****' + u.account.slice(7) : '138****6027') + ' · 用于登录与订单通知') : '未登录 · 登录后可查看绑定手机号';
        $('nickInput').value = u ? (u.nick || '') : '';
        $('nickInput').disabled = !u;
        $('saveNickBtn').disabled = !u;
        $('logoutBtn').textContent = u ? '退出登录' : '去登录';
        $('logoutBtn').classList.toggle('primary', !u);
        $('logoutDesc').textContent = u ? '退出后将清除本机登录状态，订单与足迹仍保留' : '当前未登录，点击前往登录页';
    }

    /* ---------- 订单状态快捷入口 ---------- */
    function renderEntries() {
        var orders = S.getOrders(), count = {};
        orders.forEach(function (o) { count[o.status] = (count[o.status] || 0) + 1; });
        Object.keys(BADGE_MAP).forEach(function (st) {
            var el = $(BADGE_MAP[st]), n = count[st] || 0;
            el.textContent = n;
            el.classList.toggle('zero', n === 0);
        });
    }

    /* ---------- 最近购买：由订单中已付款的商品去重汇总 ---------- */
    function renderRecent() {
        var box = $('recentStrip');
        var orders = S.getOrders().filter(function (o) { return o.status !== '待付款'; });
        var seen = {}, items = [];
        orders.forEach(function (o) {
            o.items.forEach(function (it) {
                if (seen[it.id]) return;
                seen[it.id] = 1;
                items.push({ id: it.id, name: it.name, img: it.img, price: it.price, ts: o.ts });
            });
        });
        if (!items.length) {
            box.innerHTML = '<div class="um-empty w-100"><div class="em-ico">🛍️</div><p>还没有购买记录，去挑几件心仪好物吧～</p><a class="obtn primary" href="list.html">去逛逛</a></div>';
            return;
        }
        box.innerHTML = items.map(function (it) {
            return '<div class="recent-card">' +
                '<a href="detail.html?id=' + it.id + '"><img src="images/' + it.img + '" alt="' + esc(it.name) + '"></a>' +
                '<div class="rc-body">' +
                '<a class="rc-name" href="detail.html?id=' + it.id + '">' + esc(it.name) + '</a>' +
                '<div class="rc-meta">' + S.orderTime(it.ts).slice(0, 10) + ' 购买</div>' +
                '<div class="d-flex align-items-center justify-content-between mt-1">' +
                '<span class="price" style="font-size:15px">' + it.price + '</span>' +
                '<button class="rc-buy" type="button" data-rebuy="' + it.id + '">再买一单</button>' +
                '</div></div></div>';
        }).join('');
    }

    /* ---------- 我的订单 ---------- */
    function statusClass(st) { return st === '已完成' ? ' done' : st === '售后中' ? ' after' : ''; }
    function obtn(act, label, primary, no) {
        return '<button class="obtn' + (primary ? ' primary' : '') + '" type="button" data-act="' + act + '" data-no="' + no + '">' + label + '</button>';
    }
    function orderBtns(o) {
        switch (o.status) {
            case '待付款': return obtn('cancel', '取消订单', false, o.no) + obtn('pay', '立即付款', true, o.no);
            case '待发货': return obtn('urge', '提醒发货', false, o.no) + obtn('refund', '申请退款', false, o.no);
            case '待收货': return obtn('trace', '查看物流', false, o.no) + obtn('confirm', '确认收货', true, o.no);
            case '待评价': return obtn('trace', '查看物流', false, o.no) + obtn('review', '评价晒单', true, o.no);
            case '已完成': return obtn('rebuy', '再次购买', false, o.no) + obtn('del', '删除订单', false, o.no);
            case '售后中': return obtn('refundInfo', '售后进度', true, o.no);
            default: return '';
        }
    }
    function orderCardHtml(o) {
        var itemsHtml = o.items.map(function (it) {
            return '<div class="order-item">' +
                '<a href="detail.html?id=' + it.id + '"><img src="images/' + it.img + '" alt="' + esc(it.name) + '"></a>' +
                '<div class="oi-info"><a class="oi-name" href="detail.html?id=' + it.id + '">' + esc(it.name) + '</a>' +
                '<div class="oi-sub">' + esc(it.spec || '') + '</div></div>' +
                '<div class="oi-price">¥' + it.price + ' × ' + it.qty + '</div></div>';
        }).join('');
        var qty = o.items.reduce(function (s, x) { return s + x.qty; }, 0);
        return '<div class="order-card" data-no="' + o.no + '">' +
            '<div class="order-head"><span class="oh-no">订单号：' + o.no + ' · ' + S.orderTime(o.ts) + ' · ' + esc(o.pay) + '</span>' +
            '<span class="order-status' + statusClass(o.status) + '">' + (STATUS_ICON[o.status] || '') + ' ' + o.status + '</span></div>' +
            itemsHtml +
            (o.refund ? '<div class="px-3 pb-2 small text-secondary">售后说明：' + esc(o.refund) + '</div>' : '') +
            '<div class="order-foot"><span>共 ' + qty + ' 件商品 · 实付 <span class="of-total"><b>¥' + o.total + '</b></span></span>' +
            '<span class="of-btns">' + orderBtns(o) + '</span></div></div>';
    }
    function renderOrders() {
        var all = S.getOrders();
        var list = state.orderFilter === '全部' ? all : all.filter(function (o) { return o.status === state.orderFilter; });
        $('orderSummary').textContent = '共 ' + all.length + ' 笔订单';
        Array.prototype.forEach.call(document.querySelectorAll('#orderChips .of-chip'), function (c) {
            c.classList.toggle('active', c.dataset.status === state.orderFilter);
        });
        $('orderList').innerHTML = list.length ? list.map(orderCardHtml).join('') :
            '<div class="um-empty"><div class="em-ico">📭</div><p>暂无「' + state.orderFilter + '」订单</p><a class="obtn primary" href="list.html">去逛逛</a></div>';
    }

    /* ---------- 历史浏览 ---------- */
    function relTime(ts) {
        var d = new Date(ts), now = new Date();
        var hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
        if (d.toDateString() === now.toDateString()) return '今天 ' + hm;
        var y = new Date(now.getTime() - 86400000);
        if (d.toDateString() === y.toDateString()) return '昨天 ' + hm;
        return (d.getMonth() + 1) + '月' + d.getDate() + '日 ' + hm;
    }
    function renderHistory() {
        var hist = S.getHistory().map(function (h) { return { p: S.find(h.id), t: h.t }; })
            .filter(function (x) { return !!x.p; });
        $('histSummary').textContent = '共 ' + hist.length + ' 条足迹';
        $('setHistDesc').textContent = '当前共有 ' + hist.length + ' 条浏览足迹';
        $('clearHistoryBtn').disabled = !hist.length;
        $('setClearHistBtn').disabled = !hist.length;
        if (!hist.length) {
            $('historyList').innerHTML = '<div class="um-empty"><div class="em-ico">👣</div><p>还没有浏览记录，去详情页看看吧～</p><a class="obtn primary" href="list.html">去逛逛</a></div>';
            return;
        }
        $('historyList').innerHTML = hist.map(function (x) {
            var p = x.p;
            return '<div class="hist-item">' +
                '<a href="detail.html?id=' + p.id + '"><img src="images/' + p.img + '" alt="' + esc(p.name) + '"></a>' +
                '<div class="hi-info"><a class="hi-name" href="detail.html?id=' + p.id + '">' + esc(p.name) + '</a>' +
                '<div class="hi-meta">' + esc(p.cat) + ' · ' + relTime(x.t) + ' 浏览</div></div>' +
                '<span class="hi-price">¥' + p.price + '</span>' +
                '<button class="obtn primary" type="button" data-hcart="' + p.id + '">加入购物车</button>' +
                '<button class="obtn" type="button" data-hdel="' + p.id + '">删除</button>' +
                '</div>';
        }).join('');
    }

    /* ---------- 优惠券 ---------- */
    function renderCoupons() {
        $('couponList').innerHTML = COUPONS.map(function (c) {
            return '<div class="mc-card' + (c.off ? ' off' : '') + '">' +
                '<div class="mc-amt"><small>' + (c.unit === '¥' ? '¥' : '') + '</small>' + c.amt + (c.unit === '¥' ? '' : '<small>' + c.unit + '</small>') + '<span>' + (c.off ? '已过期' : '可使用') + '</span></div>' +
                '<div class="mc-info"><b>' + c.name + '</b><small>' + c.desc + '<br>' + c.valid + '</small></div>' +
                (c.off ? '<button class="mc-use" type="button" disabled style="background:#c9c9cf">已过期</button>' : '<a class="mc-use" href="list.html">去使用</a>') +
                '</div>';
        }).join('');
    }

    /* ---------- 收货地址 ---------- */
    function renderAddress() {
        var def = getDefaultAddr();
        $('addrList').innerHTML = ADDRESSES.map(function (a, i) {
            var isDef = i === def;
            return '<div class="addr-card' + (isDef ? ' default' : '') + '">' +
                '<div class="ad-top"><span class="ad-name">' + a.name + '</span><span class="ad-phone">' + a.phone + '</span>' +
                '<span class="ad-tag' + (isDef ? '' : ' gray') + '">' + (isDef ? '默认地址' : a.tag) + '</span></div>' +
                '<div class="ad-text">' + a.text + '</div>' +
                '<div class="ad-ops">' +
                (isDef ? '' : '<button class="obtn" type="button" data-setdef="' + i + '">设为默认</button>') +
                '<button class="obtn" type="button" data-copyaddr="' + i + '">复制地址</button>' +
                '<button class="obtn" type="button" data-demo="编辑收货地址">编辑</button>' +
                '</div></div>';
        }).join('');
    }

    /* ---------- 设置 ---------- */
    function renderSettings() {
        var s = getSettings();
        $('swOrder').checked = s.notifyOrder;
        $('swPromo').checked = s.notifyPromo;
        $('swChat').checked = s.notifyChat;
    }

    /* ---------- 面板切换 ---------- */
    function switchPane(name) {
        if (!$('pane-' + name)) name = 'recent';
        state.pane = name;
        Array.prototype.forEach.call(document.querySelectorAll('#umSide .um-link'), function (b) {
            b.classList.toggle('active', b.dataset.pane === name);
        });
        Array.prototype.forEach.call(document.querySelectorAll('.um-panel'), function (p) {
            p.classList.toggle('active', p.id === 'pane-' + name);
        });
    }
    function jumpOrders(status) {
        state.orderFilter = status || '全部';
        renderOrders();
        switchPane('orders');
    }
    function renderAll() {
        renderHeader(); renderEntries(); renderRecent(); renderOrders();
        renderHistory(); renderCoupons(); renderAddress(); renderSettings();
    }

    document.addEventListener('DOMContentLoaded', function () {

        renderAll();
        /* 支持 user.html?tab=orders|recent|history|coupons|address|settings 直接定位面板 */
        switchPane(params.get('tab') || 'recent');

        /* 左侧菜单 */
        $('umSide').addEventListener('click', function (e) {
            var b = e.target.closest('.um-link');
            if (b) switchPane(b.dataset.pane);
        });
        /* 面板内“查看全部订单 / 去领券”等跳转 */
        document.addEventListener('click', function (e) {
            var sw = e.target.closest('.switch-pane');
            if (sw) { e.preventDefault(); switchPane(sw.dataset.to); }
            var oj = e.target.closest('.order-jump');
            if (oj) { e.preventDefault(); jumpOrders(oj.dataset.status); }
        });

        /* 订单状态快捷入口 */
        $('orderEntries').addEventListener('click', function (e) {
            var b = e.target.closest('.oe-item');
            if (b) jumpOrders(b.dataset.status);
        });
        $('orderChips').addEventListener('click', function (e) {
            var b = e.target.closest('.of-chip');
            if (b) { state.orderFilter = b.dataset.status; renderOrders(); }
        });

        /* 订单操作：付款 / 取消 / 提醒发货 / 退款 / 确认收货 / 评价 / 删除 */
        $('orderList').addEventListener('click', function (e) {
            var b = e.target.closest('[data-act]');
            if (!b) return;
            var list = S.getOrders();
            var o = list.filter(function (x) { return x.no === b.dataset.no; })[0];
            if (!o) return;
            var act = b.dataset.act, old = o.status;
            if (act === 'pay') {
                o.status = '待发货'; o.pay = '微信支付';
                o.trace = ['【杭州市】订单已支付成功，等待商家发货'];
                S.toast('支付成功！商家将尽快为您发货');
            } else if (act === 'cancel') {
                list = list.filter(function (x) { return x.no !== o.no; });
                S.toast('订单已取消');
            } else if (act === 'urge') {
                S.toast('已提醒商家尽快发货，客服将跟进处理');
                return;
            } else if (act === 'refund') {
                o.status = '售后中';
                o.refund = '买家申请退款（' + old + '阶段取消订单），等待商家审核';
                o.trace.unshift('【杭州市】退款申请已提交，商家将在 24 小时内处理');
                S.toast('退款申请已提交，退款将原路返回');
            } else if (act === 'confirm') {
                o.status = '待评价';
                o.trace.unshift('【杭州市】买家已确认收货，交易成功');
                S.toast('确认收货成功，快去评价晒单吧～');
            } else if (act === 'review') {
                o.status = '已完成';
                o.trace.unshift('【杭州市】买家已评价，感谢您的晒单');
                S.toast('评价成功，积分 +50，感谢您的晒单！');
            } else if (act === 'del') {
                list = list.filter(function (x) { return x.no !== o.no; });
                S.toast('订单已删除');
            } else if (act === 'rebuy') {
                o.items.forEach(function (it) { S.addToCart(it.id, it.qty); });
                S.toast('已加入购物车，共 ' + S.cartCount() + ' 件');
                return;
            } else if (act === 'trace') {
                S.toast('物流：' + (o.trace[0] || '暂无物流信息'));
                return;
            } else if (act === 'refundInfo') {
                S.toast('售后进度：' + (o.refund || '商家处理中'));
                return;
            }
            S.saveOrders(list);
            renderAll();
        });

        /* 最近购买：再买一单 */
        $('recentStrip').addEventListener('click', function (e) {
            var b = e.target.closest('[data-rebuy]');
            if (!b) return;
            S.addToCart(b.dataset.rebuy, 1);
            S.toast('已加入购物车');
        });

        /* 历史浏览：加入购物车 / 删除单条 / 清空 */
        $('historyList').addEventListener('click', function (e) {
            var add = e.target.closest('[data-hcart]');
            if (add) { S.addToCart(add.dataset.hcart, 1); S.toast('已加入购物车'); return; }
            var del = e.target.closest('[data-hdel]');
            if (del) {
                var rest = S.getHistory().filter(function (h) { return h.id !== del.dataset.hdel; });
                try { localStorage.setItem('yg_history', JSON.stringify(rest)); } catch (err) {}
                renderAll(); S.toast('已删除该条浏览记录');
            }
        });
        function clearHist() {
            if (!S.getHistory().length) { S.toast('暂无可清除的浏览记录'); return; }
            S.clearHistory(); renderAll(); S.toast('浏览记录已清空');
        }
        $('clearHistoryBtn').addEventListener('click', clearHist);
        $('setClearHistBtn').addEventListener('click', clearHist);

        /* 地址：设为默认 / 复制 / 新增 */
        $('addrList').addEventListener('click', function (e) {
            var sd = e.target.closest('[data-setdef]');
            if (sd) {
                try { localStorage.setItem(ADDR_KEY, sd.dataset.setdef); } catch (err) {}
                renderAddress(); S.toast('默认地址已更新'); return;
            }
            var cp = e.target.closest('[data-copyaddr]');
            if (cp) {
                var a = ADDRESSES[+cp.dataset.copyaddr];
                var txt = a.name + ' ' + a.phone + ' ' + a.text;
                if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(function () {});
                S.toast('地址已复制：' + a.name + ' ' + a.phone);
                return;
            }
            var d = e.target.closest('[data-demo]');
            if (d) S.toast('演示环境：' + d.dataset.demo + '仅作展示');
        });
        $('addAddrBtn').addEventListener('click', function () { S.toast('演示环境暂不支持新增地址～'); });

        /* 设置：昵称保存 */
        function saveNick() {
            var u = S.getUser();
            if (!u) { S.toast('请先登录后再修改昵称'); return; }
            var v = $('nickInput').value.trim();
            if (!v) { S.toast('昵称不能为空哦'); return; }
            u.nick = v; S.setUser(u); renderHeader();
            S.toast('昵称已更新为「' + v + '」');
        }
        $('saveNickBtn').addEventListener('click', saveNick);
        $('nickInput').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); saveNick(); } });

        /* 设置：通知开关 */
        Array.prototype.forEach.call(document.querySelectorAll('[data-setting]'), function (sw) {
            sw.addEventListener('change', function () {
                var s = getSettings(); s[sw.dataset.setting] = sw.checked; saveSettings(s);
                S.toast((sw.checked ? '已开启：' : '已关闭：') + sw.closest('.set-row').querySelector('.sr-title').textContent);
            });
        });

        /* 设置：重置演示数据 */
        $('resetDemoBtn').addEventListener('click', function () {
            S.resetDemo();
            S.toast('演示数据已重置，正在刷新…');
            if (!test) setTimeout(function () { location.reload(); }, 600);
        });

        /* 账号：退出登录 / 去登录 */
        $('logoutBtn').addEventListener('click', function () {
            if (S.getUser()) {
                S.logout(); renderAll(); switchPane('settings');
                S.toast('已退出登录');
            } else {
                location.href = 'login.html?redirect=' + encodeURIComponent('user.html');
            }
        });
        $('uhLoginBtn').addEventListener('click', function () {
            if (S.getUser()) { switchPane('settings'); return; }
            location.href = 'login.html?redirect=' + encodeURIComponent('user.html');
        });

        /* 通用演示按钮 */
        document.addEventListener('click', function (e) {
            var d = e.target.closest('[data-demo]');
            if (d && d.closest('#pane-settings')) S.toast('演示环境：' + d.dataset.demo + '仅作展示');
        });

        /* 悬浮工具 */
        var topBtn = $('topBtn');
        if (topBtn) topBtn.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: 'smooth' }); });

        /* ================= ?test=1 自检 ================= */
        if (!test) return;
        setTimeout(function () {
            var orders = S.getOrders();
            var snapshotOrders = JSON.stringify(orders), snapshotCart = JSON.stringify(S.getCart());
            var checks = [
                ['个人资料头部已渲染', !!$('uhName') && !!$('uhAvatar') && $('uhAvatar').textContent.length > 0],
                ['订单状态入口 5 个（付款/发货/收货/评价/售后）', document.querySelectorAll('#orderEntries .oe-item').length === 5],
                ['演示订单 6 笔已加载', orders.length >= 6],
                ['待发货/待收货/售后角标数量正确', $('cntShip').textContent === '1' && $('cntRecv').textContent === '1' && $('cntAfter').textContent === '1'],
                ['最近购买卡片已渲染', document.querySelectorAll('#recentStrip .recent-card').length >= 4],
                ['订单卡片已渲染 6 张且含操作按钮', document.querySelectorAll('#orderList .order-card').length === orders.length && document.querySelectorAll('#orderList .obtn').length >= 10],
                ['左侧菜单 6 项', document.querySelectorAll('#umSide .um-link').length === 6],
                ['优惠券 4 张（3 张可用）', document.querySelectorAll('#couponList .mc-card').length === 4 && document.querySelectorAll('#couponList .mc-card:not(.off)').length === 3],
                ['收货地址 3 条且含默认地址', document.querySelectorAll('#addrList .addr-card').length === 3 && !!document.querySelector('#addrList .addr-card.default')],
                ['设置通知开关 3 个', document.querySelectorAll('#pane-settings [data-setting]').length === 3],
                ['图片全部加载', Array.prototype.every.call(document.querySelectorAll('img'), function (im) { return im.complete && im.naturalWidth > 0; })]
            ];

            /* 交互 1：点击“待发货”入口 → 自动切到订单面板并只显示待发货订单 */
            document.querySelector('.oe-item[data-status="待发货"]').click();
            checks.push(['点击待发货入口联动筛选订单', $('pane-orders').classList.contains('active') && document.querySelectorAll('#orderList .order-card').length === 1 && $('orderList').textContent.indexOf('待发货') >= 0]);

            /* 交互 2：待收货订单点击“确认收货” → 状态变为待评价 */
            jumpOrders('待收货');
            var recvNo = document.querySelector('#orderList .order-card').dataset.no;
            document.querySelector('#orderList [data-act="confirm"]').click();
            var after = S.getOrders().filter(function (o) { return o.no === recvNo; })[0];
            checks.push(['确认收货后状态变为待评价', after && after.status === '待评价']);

            /* 交互 3：待付款订单点击“立即付款” → 状态变为待发货 */
            jumpOrders('待付款');
            var payNo = document.querySelector('#orderList .order-card').dataset.no;
            document.querySelector('#orderList [data-act="pay"]').click();
            var afterPay = S.getOrders().filter(function (o) { return o.no === payNo; })[0];
            checks.push(['立即付款后状态变为待发货', afterPay && afterPay.status === '待发货']);

            /* 交互 4：设置面板切换 */
            jumpOrders('全部');
            document.querySelector('#umSide [data-pane="settings"]').click();
            checks.push(['左侧菜单可切换面板（设置）', $('pane-settings').classList.contains('active') && !$('pane-recent').classList.contains('active')]);

            /* 交互 5：通知开关持久化 */
            var sw = $('swPromo'); sw.checked = true; sw.dispatchEvent(new Event('change', { bubbles: true }));
            checks.push(['通知设置写入 localStorage', getSettings().notifyPromo === true]);

            /* 交互 6：历史浏览加入购物车 */
            document.querySelector('#umSide [data-pane="history"]').click();
            var hadHist = document.querySelectorAll('#historyList .hist-item').length;
            if (hadHist) {
                var before = S.cartCount();
                document.querySelector('#historyList [data-hcart]').click();
                checks.push(['历史浏览可一键加入购物车', S.cartCount() === before + 1]);
            } else {
                checks.push(['历史浏览为空时显示空状态', $('historyList').textContent.indexOf('还没有浏览记录') >= 0]);
            }

            /* 测试结束还原：订单、购物车与面板状态恢复原样，避免影响演示 */
            S.saveOrders(JSON.parse(snapshotOrders)); S.saveCart(JSON.parse(snapshotCart)); S.updateCartCount();
            state.orderFilter = '全部'; switchPane('recent'); renderAll();
            S.renderTest('个人中心自检', checks);
        }, 350);
    });
})(window);
