/* 悦购优选 - 全站购物车抽屉：点击购物车入口弹出，明细随加购/删改实时同步（无需刷新） */
(function (w) {
    'use strict';
    var S = w.Shop;
    var testMode = new URLSearchParams(location.search).get('test');
    var demoMode = new URLSearchParams(location.search).get('demo');
    var panel, list, numEl, totalEl;

    function el(tag, cls, html) {
        var n = document.createElement(tag);
        if (cls) n.className = cls;
        if (html != null) n.innerHTML = html;
        return n;
    }

    function ensureDom() {
        if (panel) return;
        panel = el('div', 'cart-panel');
        panel.id = 'cartPanel';
        panel.hidden = true;
        panel.setAttribute('role', 'dialog');
        panel.setAttribute('aria-label', '我的购物车');
        panel.innerHTML =
            '<div class="cp-head">' +
                '<div><b>🛒 我的购物车</b><span>商品与数量实时同步</span></div>' +
                '<button type="button" class="cp-close" id="cartPanelClose" aria-label="关闭购物车">✕</button>' +
            '</div>' +
            '<div class="cp-list" id="cartPanelList"></div>' +
            '<div class="cp-foot">' +
                '<div class="cp-total">共 <b id="cartPanelNum">0</b> 件商品　合计 <b id="cartPanelTotal">¥0</b></div>' +
                '<div class="cp-actions">' +
                    '<a class="cp-ghost" href="detail.html#cartSection" id="cartPanelFull">查看完整购物车</a>' +
                    '<button type="button" class="cp-checkout" id="cartPanelCheckout">去结算</button>' +
                '</div>' +
            '</div>';
        document.body.appendChild(panel);
        list = panel.querySelector('#cartPanelList');
        numEl = panel.querySelector('#cartPanelNum');
        totalEl = panel.querySelector('#cartPanelTotal');

        panel.querySelector('#cartPanelClose').addEventListener('click', close);
        list.addEventListener('click', function (e) {
            var b = e.target.closest('button[data-act]');
            if (!b) return;
            var act = b.getAttribute('data-act'), id = b.getAttribute('data-id');
            if (act === 'plus') change(id, 1);
            else if (act === 'minus') change(id, -1);
            else if (act === 'del') { change(id, 0); S.toast('已移出购物车'); }
        });
        panel.querySelector('#cartPanelCheckout').addEventListener('click', function () {
            if (!S.cartCount()) { S.toast('购物车还是空的哦～'); return; }
            S.toast('正在前往结算…');
            if (testMode !== 'cart') location.href = 'detail.html#cartSection';
        });
    }

    /* 明细重绘：由 yg:cartchange 事件驱动，本页/其它页面/其它标签的变更都会触发 */
    function render() {
        if (!panel) return;
        var cart = S.getCart(), rows = '', n = 0, total = 0;
        Object.keys(cart).forEach(function (pid) {
            var p = S.find(pid), qty = cart[pid];
            if (!p || qty < 1) return;
            n += qty; total += p.price * qty;
            rows += '<div class="cp-item" data-pid="' + p.id + '">' +
                '<a href="detail.html?id=' + p.id + '"><img src="images/' + p.img + '" alt="' + p.name + '"></a>' +
                '<div class="cp-info">' +
                    '<a href="detail.html?id=' + p.id + '" class="cp-name">' + p.name + '</a>' +
                    '<div class="cp-price">¥' + p.price + '</div>' +
                    '<div class="cp-qty">' +
                        '<button type="button" data-act="minus" data-id="' + p.id + '" aria-label="减少">−</button>' +
                        '<span>' + qty + '</span>' +
                        '<button type="button" data-act="plus" data-id="' + p.id + '" aria-label="增加">+</button>' +
                        '<button type="button" class="cp-del" data-act="del" data-id="' + p.id + '">删除</button>' +
                    '</div></div></div>';
        });
        list.innerHTML = rows || '<div class="cp-empty">🛍️<br>购物车还是空的<br><small>去挑几件心仪好物吧～</small></div>';
        numEl.textContent = n;
        totalEl.textContent = '¥' + total;
        document.body.dataset.cartPanelItems = n;
        document.body.dataset.cartPanelTotal = total;
    }

    /* 数量增减/删除统一走 saveCart，触发全局广播 → 角标、抽屉、详情页表格同时更新 */
    function change(id, delta) {
        var cart = S.getCart();
        if (delta === 0) delete cart[id];
        else cart[id] = (cart[id] || 0) + delta;
        if (cart[id] <= 0) delete cart[id];
        S.saveCart(cart);
    }

    function open() {
        ensureDom();
        if (w.ShopChat && w.ShopChat.isOpen()) w.ShopChat.close();
        panel.hidden = false;
        document.body.classList.add('cart-panel-open');
        render();
    }
    function close() {
        if (!panel) return;
        panel.hidden = true;
        document.body.classList.remove('cart-panel-open');
    }
    function isOpen() { return !!panel && !panel.hidden; }
    function toggle() { isOpen() ? close() : open(); }

    function bindEntries() {
        Array.prototype.forEach.call(document.querySelectorAll('.cart-pill, [data-cart-open]'), function (b) {
            if (b._cartBound) return;
            b._cartBound = true;
            b.addEventListener('click', function (e) { e.preventDefault(); toggle(); });
        });
    }
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });

    w.ShopCartPanel = { open: open, close: close, toggle: toggle, isOpen: isOpen, render: render };

    document.addEventListener('DOMContentLoaded', function () {
        ensureDom();
        bindEntries();
        S.onCartChange(render);
        render();

        /* ?demo=cart：预置几件商品并打开抽屉，便于演示与截图 */
        if (demoMode === 'cart') { S.saveCart({ p01: 1, p05: 2, p13: 1 }); open(); }

        /* -------- ?test=cart：购物车实时同步自检 -------- */
        if (testMode !== 'cart') return;
        setTimeout(function () {
            var checks = [];
            var badge = document.getElementById('cartCount');
            S.saveCart({});
            open();
            checks.push(['购物车入口可打开抽屉', isOpen()]);
            checks.push(['空购物车显示提示', list.textContent.indexOf('购物车还是空的') >= 0]);

            /* 模拟在任意商品卡片点击「加入购物车」：不刷新页面验证抽屉与角标 */
            var add = document.querySelector('.add-cart');
            var pid = add ? add.getAttribute('data-id') : 'p01';
            S.addToCart(pid, 2);
            var p = S.find(pid);
            checks.push(['加购后抽屉明细即时出现（无需刷新）', !!list.querySelector('[data-pid="' + pid + '"]')]);
            checks.push(['加购后角标即时同步', badge && badge.textContent === '2']);
            checks.push(['抽屉合计金额即时更新', document.body.dataset.cartPanelTotal === String(p.price * 2)]);

            list.querySelector('[data-act="plus"]').click();
            checks.push(['抽屉内数量加一', S.getCart()[pid] === 3 && badge.textContent === '3']);
            list.querySelector('[data-act="minus"]').click();
            checks.push(['抽屉内数量减一', S.getCart()[pid] === 2]);

            /* 模拟另一个标签页修改 localStorage（storage 事件）→ 本页抽屉自动同步 */
            var c = S.getCart(); c['p09'] = 1;
            localStorage.setItem('yg_cart', JSON.stringify(c));
            w.dispatchEvent(new StorageEvent('storage', { key: 'yg_cart' }));
            checks.push(['其它标签页加购可跨页同步', !!list.querySelector('[data-pid="p09"]') && badge.textContent === '3']);

            list.querySelector('[data-pid="p09"] [data-act="del"]').click();
            checks.push(['删除后抽屉与角标同步', !list.querySelector('[data-pid="p09"]') && badge.textContent === '2']);
            close();
            checks.push(['抽屉可关闭', !isOpen()]);
            S.saveCart({});
            S.renderTest('购物车同步自检', checks);
        }, 1200);
    });
})(window);
