/* 悦购优选 - 详情页逻辑：图文详情、规格、评价、图集、推荐、购物车与自检 */
(function (w) {
    'use strict';
    var S = w.Shop;

    document.addEventListener('DOMContentLoaded', function () {
        var params = new URLSearchParams(location.search);
        var product = S.find(params.get('id')) || S.PRODUCTS[0];
        var reviews = S.reviewsOf(product.id);

        /* 记录浏览足迹（写入 localStorage，供个人中心「历史浏览」展示） */
        S.pushHistory(product.id);

        /* ---------- 基础信息 ---------- */
        var $ = function (id) { return document.getElementById(id); };
        $('detailImg').src = 'images/' + product.img;
        $('detailImg').alt = product.name;
        $('detailName').textContent = product.name;
        $('detailCat').textContent = product.cat;
        $('specCat').textContent = '官方授权';
        $('detailSub').textContent = product.subtitle;
        $('detailPrice').innerHTML = '<small>¥</small>' + product.price;
        $('detailOld').textContent = '¥' + product.old;
        $('detailOff').textContent = (Math.round(product.price / product.old * 10)) + ' 折 · 限时优惠';
        $('detailSold').textContent = product.sold > 9999 ? (product.sold / 10000).toFixed(1) + '万+' : product.sold + '+';
        $('detailRating').textContent = product.rating;
        $('detailReviewCount').textContent = 128 + (parseInt(product.id.slice(1), 10) * 17);
        $('detailBrand').textContent = product.brand;
        $('detailDesc').textContent = product.desc;
        $('crumbName').textContent = product.name;
        document.title = product.name + ' - 悦购优选';
        $('addCartBtn').dataset.id = product.id;

        $('detailTags').innerHTML = ['满 199 减 50', '全国包邮', '正品保障', '七天无理由退换', '晒单返积分']
            .map(function (t) { return '<span>' + t + '</span>'; }).join('');

        /* ---------- 图集缩略图 ---------- */
        var thumbs = $('galleryThumbs');
        thumbs.innerHTML = product.gallery.map(function (g, i) {
            return '<img src="images/' + g + '" class="' + (i === 0 ? 'active' : '') + '" alt="商品图' + (i + 1) + '">';
        }).join('');
        thumbs.addEventListener('click', function (e) {
            if (e.target.tagName !== 'IMG') return;
            $('detailImg').src = e.target.src;
            Array.prototype.forEach.call(thumbs.querySelectorAll('img'), function (im) { im.classList.remove('active'); });
            e.target.classList.add('active');
        });

        /* ---------- 商品详情：卖点 + 图文介绍 ---------- */
        $('detailHighlights').innerHTML = product.highlights.map(function (h) {
            return '<div class="selling-point"><div class="sp-icon">' + h[0] + '</div><b>' + h[1] + '</b><small>' + h[2] + '</small></div>';
        }).join('');
        $('detailStory').innerHTML =
            '<p>' + product.detail[0] + '</p>' +
            '<img src="images/' + product.gallery[2] + '" class="w-100" alt="商品场景展示" style="max-height:340px;object-fit:cover">' +
            '<p>' + product.detail[1] + '</p>' +
            '<img src="images/' + product.gallery[1] + '" class="w-50" alt="商品细节展示">' +
            '<p class="text-muted small">温馨提示：商品图片为实拍或场景示意图，因显示器色彩差异，实物颜色可能与图片略有不同，请以收到的实物为准。如有疑问欢迎随时咨询在线客服。</p>';

        /* ---------- 规格参数表 ---------- */
        $('specBody').innerHTML = product.specs.map(function (s) {
            return '<tr><th>' + s[0] + '</th><td>' + s[1] + '</td></tr>';
        }).join('');

        /* ---------- 用户评价 ---------- */
        $('reviewScore').innerHTML = product.rating + '<small> / 5.0</small>';
        $('reviewTotal').textContent = 128 + (parseInt(product.id.slice(1), 10) * 17);
        $('reviewGood').textContent = (96 + Math.round(product.rating)) + '%';
        $('reviewList').innerHTML = reviews.map(function (r) {
            return '<div class="review-item">' +
                '<div class="review-head"><div class="avatar">' + r.user.charAt(0) + '</div>' +
                '<div><div class="review-user">' + r.user + '</div><div class="stars">' +
                '★'.repeat(r.star) + '☆'.repeat(5 - r.star) + ' <span class="review-date">' + r.date + '</span></div></div></div>' +
                '<p class="review-text">' + r.text + '</p>' +
                (r.append ? '<div class="review-append">' + r.append + '</div>' : '') +
                (r.imgs.length ? '<div class="review-imgs mb-2">' + r.imgs.map(function (im) {
                    return '<img src="images/' + im + '" alt="买家秀">';
                }).join('') + '</div>' : '') +
                '<div class="review-tags-line">' + r.tags.map(function (t) { return '<span>' + t + '</span>'; }).join('') + '</div>' +
                '</div>';
        }).join('');

        /* ---------- 看了又看：同分类优先 ---------- */
        var related = S.PRODUCTS.filter(function (p) { return p.cat === product.cat && p.id !== product.id; })
            .concat(S.PRODUCTS.filter(function (p) { return p.cat !== product.cat; })).slice(0, 4);
        $('relatedGrid').innerHTML = related.map(function (p) { return S.cardHtml(p); }).join('');

        /* ---------- 数量加减（1~99） ---------- */
        var qtyInput = $('qtyInput');
        $('qtyMinus').addEventListener('click', function () {
            qtyInput.value = Math.max(1, parseInt(qtyInput.value, 10) - 1);
        });
        $('qtyPlus').addEventListener('click', function () {
            qtyInput.value = Math.min(99, parseInt(qtyInput.value, 10) + 1);
        });
        qtyInput.addEventListener('input', function () {
            var v = parseInt(qtyInput.value, 10) || 1;
            qtyInput.value = Math.max(1, Math.min(99, v));
        });

        /* ---------- 加入购物车 / 立即购买 ---------- */
        $('addCartBtn').addEventListener('click', function () {
            S.addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
            var btn = this, old = btn.innerHTML;
            btn.textContent = '✓ 加入成功';
            S.toast('已加入购物车，共 ' + S.cartCount() + ' 件');
            setTimeout(function () { btn.innerHTML = old; }, 1200);
        });
        $('buyNowBtn').addEventListener('click', function () {
            S.addToCart(product.id, parseInt(qtyInput.value, 10) || 1);
            S.toast('已为您加入购物车，请核对订单');
            document.getElementById('cartSection').scrollIntoView({ behavior: 'smooth' });
        });

        /* ---------- 购物车与合计 ---------- */
        function renderCart() {
            var cart = S.getCart(), body = $('cartBody'), rows = '', total = 0;
            Object.keys(cart).forEach(function (pid) {
                var p = S.find(pid), qty = cart[pid];
                if (!p) return;
                var sub = p.price * qty; total += sub;
                rows += '<tr><td><img src="images/' + p.img + '" class="me-2">' +
                    '<a href="detail.html?id=' + p.id + '" class="text-decoration-none">' + p.name + '</a></td>' +
                    '<td>¥' + p.price + '</td><td>' + qty + '</td><td class="text-danger fw-bold">¥' + sub + '</td>' +
                    '<td><button class="btn btn-sm btn-outline-danger remove-item" data-id="' + pid + '">删除</button></td></tr>';
            });
            body.innerHTML = rows || '<tr><td colspan="5" class="text-center text-muted py-4">购物车是空的，快去挑选心仪商品吧～</td></tr>';
            $('cartTotal').textContent = '¥' + total;
        }
        $('cartBody').addEventListener('click', function (e) {
            var btn = e.target.closest('.remove-item');
            if (!btn) return;
            var cart = S.getCart(); delete cart[btn.dataset.id]; S.saveCart(cart);
            S.toast('已移出购物车');
        });
        /* 去结算：生成订单写入 yg_orders（状态“待发货”），清空购物车并跳转个人中心订单页 */
        $('checkoutBtn').addEventListener('click', function () {
            var cart = S.getCart();
            if (!S.cartCount()) { S.toast('购物车还是空的哦～'); return; }
            var items = [], total = 0;
            Object.keys(cart).forEach(function (pid) {
                var p = S.find(pid);
                if (!p) return;
                items.push({ id: p.id, name: p.name, img: p.img, price: p.price, qty: cart[pid], spec: p.subtitle });
                total += p.price * cart[pid];
            });
            if (!items.length) { S.toast('购物车还是空的哦～'); return; }
            var order = S.pushOrder({ status: '待发货', items: items, total: total, pay: '微信支付' });
            S.saveCart({});
            document.body.dataset.lastOrder = order.no;
            S.toast('下单成功！订单 ' + order.no + ' 已进入「待发货」');
            if (!params.get('test')) {
                setTimeout(function () { location.href = 'user.html?tab=orders'; }, 700);
            }
        });

        /* 悬浮工具（回到顶部；客服按钮由 chat.js 统一接管） */
        var topBtn = $('topBtn');
        if (topBtn) topBtn.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: 'smooth' }); });

        /* 购物车表格订阅全局变更：本页或其它页面加购/删除/结算，无需刷新即时重绘 */
        S.onCartChange(renderCart);
        renderCart();

        /* -------- 自检 -------- */
        var mode = params.get('test');
        if (!mode) return;
        setTimeout(function () {
            var checks = [
                ['商品详情数据已加载', $('detailName').textContent.length > 0],
                ['商品图片有效', (function () { var im = $('detailImg'); return im.complete && im.naturalWidth > 0; })()],
                ['标签页 3 个（详情/规格/评价）', document.querySelectorAll('#detailTabs .nav-link').length === 3],
                ['数量加减控件存在', !!$('qtyPlus') && !!$('qtyMinus')],
                ['购物车表格存在', !!$('cartBody')],
                ['商品图集 4 张缩略图', document.querySelectorAll('#galleryThumbs img').length === 4],
                ['核心卖点 3 条', document.querySelectorAll('#detailHighlights .selling-point').length === 3],
                ['图文详情含 2 段正文与配图', document.querySelectorAll('#detailStory p').length >= 3 && document.querySelectorAll('#detailStory img').length === 2],
                ['规格参数不少于 8 项', document.querySelectorAll('#specBody tr').length >= 8],
                ['用户评价不少于 6 条', document.querySelectorAll('#reviewList .review-item').length >= 6],
                ['评价含追评与买家秀', !!document.querySelector('.review-append') && !!document.querySelector('.review-imgs img')],
                ['相关推荐 4 件商品', document.querySelectorAll('#relatedGrid .product-card').length === 4]
            ];
            S.renderTest('结构自检', checks);
            if (mode !== 'gesture') return;

            var g = [];
            var ordersSnapshot = JSON.stringify(S.getOrders()), orderCountBefore = S.getOrders().length;
            $('qtyPlus').click();
            g.push(['数量加一', qtyInput.value === '2']);
            $('qtyMinus').click();
            g.push(['数量减一', qtyInput.value === '1']);
            qtyInput.value = '1'; $('qtyMinus').click();
            g.push(['数量下限保护为1', qtyInput.value === '1']);

            S.saveCart({}); qtyInput.value = '2';
            $('addCartBtn').click();
            g.push(['加入购物车', S.cartCount() === 2]);
            g.push(['合计金额联动', $('cartTotal').textContent === '¥' + (product.price * 2)]);

            var specTab = document.querySelector('[data-bs-target="#tabSpec"]');
            specTab.click();
            g.push(['标签页切换（规格参数）', specTab.classList.contains('active')]);
            var reviewTab = document.querySelector('[data-bs-target="#tabReview"]');
            reviewTab.click();
            g.push(['标签页切换（用户评价）', reviewTab.classList.contains('active')]);

            /* 图集切换 */
            var t2 = document.querySelectorAll('#galleryThumbs img')[1];
            t2.click();
            g.push(['商品图集可切换', $('detailImg').src.indexOf(t2.getAttribute('src')) >= 0 || t2.classList.contains('active')]);

            var rm = document.querySelector('.remove-item');
            if (rm) rm.click();
            g.push(['删除购物车商品', S.cartCount() === 0]);

            /* 去结算：生成“待发货”订单、清空购物车（测试后台还原订单数据） */
            S.saveCart({}); qtyInput.value = '1';
            $('addCartBtn').click();
            $('checkoutBtn').click();
            var myOrders = S.getOrders();
            g.push(['去结算生成「待发货」订单', myOrders.length === orderCountBefore + 1 && myOrders[0].status === '待发货' && myOrders[0].total === product.price && S.cartCount() === 0]);
            g.push(['结算后购物车表格清空', $('cartBody').textContent.indexOf('购物车是空的') >= 0]);
            S.saveOrders(JSON.parse(ordersSnapshot)); S.saveCart({}); S.updateCartCount(); renderCart();
            S.renderTest('交互自检', g);
        }, 500);
    });
})(window);
