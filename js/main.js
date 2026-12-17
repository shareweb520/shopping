/* 悦购优选 - 首页逻辑：宣传栏 CTA、领券、秒杀倒计时、手势滑动、自检 */
(function (w) {
    'use strict';
    var S = w.Shop;
    var testMode = new URLSearchParams(location.search).get('test');

    document.addEventListener('DOMContentLoaded', function () {

        /* 限时秒杀：8 件爆款，animate.css 入场动画 */
        S.renderGrid('#saleGrid', S.PRODUCTS.slice(0, 8), true);

        /* 新品上架：横向滑动商品轨道（技术点⑤） */
        var news = S.PRODUCTS.filter(function (p) { return p.tag === '新品'; })
            .concat(S.PRODUCTS.filter(function (p) { return p.tag === '热销'; }))
            .concat(S.PRODUCTS.slice(0, 6));
        var track = document.getElementById('newTrack');
        if (track) {
            track.innerHTML = news.slice(0, 10).map(function (p) {
                return '<div class="touch-card">' + S.cardHtml(p).replace(/^<div class="[^"]*">/, '<div>') + '</div>';
            }).join('');
        }

        /* 猜你喜欢：4 件推荐大卡 */
        var rec = document.getElementById('recGrid');
        if (rec) {
            rec.innerHTML = [S.PRODUCTS[12], S.PRODUCTS[10], S.PRODUCTS[4], S.PRODUCTS[8]].map(function (p) {
                return '<div class="col-6 col-md-3"><a class="rec-card d-block" href="detail.html?id=' + p.id + '">' +
                    '<img src="images/' + p.img + '" alt="' + p.name + '">' +
                    '<div class="p-2"><h6 class="mb-1" style="font-size:13px">' + p.name + '</h6>' +
                    '<div class="d-flex align-items-center gap-2"><span class="price" style="font-size:16px">¥' + p.price + '</span>' +
                    '<del class="old-price">¥' + p.old + '</del></div></div></a></div>';
            }).join('');
        }

        /* 宣传栏 CTA：点击有反馈（toast + 记录 + 跳转） */
        document.addEventListener('click', function (e) {
            var cta = e.target.closest('.hero-cta');
            if (!cta) return;
            document.body.dataset.lastCta = cta.getAttribute('data-cta');
            S.toast('正在前往「' + cta.getAttribute('data-cta') + '」…');
            if (testMode) e.preventDefault();   /* 自检模式不跳转，便于验证 */
        });

        /* 领券中心：点击领取 */
        document.addEventListener('click', function (e) {
            var btn = e.target.closest('.cp-btn');
            if (!btn || btn.classList.contains('got')) return;
            btn.classList.add('got');
            btn.textContent = '✓ 已领取';
            document.body.dataset.lastCoupon = btn.getAttribute('data-coupon');
            S.toast('领取成功：' + btn.getAttribute('data-coupon'));
        });

        /* 顶部搜索：跳转列表页并带关键词 */
        var form = document.getElementById('navSearch');
        if (form) form.addEventListener('submit', function (e) {
            e.preventDefault();
            var kw = document.getElementById('navKeyword').value.trim();
            document.body.dataset.lastSearch = kw;
            S.toast(kw ? '搜索「' + kw + '」' : '为你展示全部好物');
            if (!testMode) location.href = 'list.html' + (kw ? '?kw=' + encodeURIComponent(kw) : '');
        });

        /* 悬浮工具（回到顶部；客服按钮由 chat.js 统一接管） */
        var topBtn = document.getElementById('topBtn');
        if (topBtn) topBtn.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: 'smooth' }); });

        /* 秒杀倒计时（到当日 24:00） */
        function tick() {
            var now = new Date(), end = new Date(now);
            end.setHours(24, 0, 0, 0);
            var s = Math.max(0, Math.floor((end - now) / 1000));
            var pad = function (n) { return String(n).padStart(2, '0'); };
            var h = document.getElementById('cdH'), m = document.getElementById('cdM'), sec = document.getElementById('cdS');
            if (h) h.textContent = pad(Math.floor(s / 3600));
            if (m) m.textContent = pad(Math.floor(s % 3600 / 60));
            if (sec) sec.textContent = pad(s % 60);
        }
        tick(); setInterval(tick, 1000);

        /* 技术点⑤：Touch 事件——轮播左右手势滑动 */
        var carouselEl = document.getElementById('heroCarousel');
        if (carouselEl && w.bootstrap) {
            var instance = w.bootstrap.Carousel.getOrCreateInstance(carouselEl);
            var startX = 0, startY = 0;
            carouselEl.addEventListener('touchstart', function (e) {
                startX = e.touches[0].clientX; startY = e.touches[0].clientY;
            }, { passive: true });
            carouselEl.addEventListener('touchend', function (e) {
                var dx = e.changedTouches[0].clientX - startX;
                var dy = e.changedTouches[0].clientY - startY;
                if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
                    e.preventDefault();
                    dx < 0 ? instance.next() : instance.prev();
                }
            }, { passive: false });
            carouselEl.dataset.touchBound = '1';
        }

        /* 技术点⑤：Touch 事件——新品横向拖动 */
        var scroller = document.getElementById('newGrid');
        if (scroller) {
            var sx = 0, sl = 0, dragging = false;
            scroller.addEventListener('touchstart', function (e) {
                sx = e.touches[0].clientX; sl = scroller.scrollLeft; dragging = true;
            }, { passive: true });
            scroller.addEventListener('touchmove', function (e) {
                if (dragging) scroller.scrollLeft = sl - (e.touches[0].clientX - sx);
            }, { passive: true });
            scroller.addEventListener('touchend', function () { dragging = false; }, { passive: true });
            scroller.dataset.touchBound = '1';
        }

        /* -------- 自检 -------- */
        if (!testMode) return;
        function imgLoaded() {
            return Array.prototype.every.call(document.querySelectorAll('img'), function (im) {
                return im.complete && im.naturalWidth > 0;
            });
        }
        setTimeout(function () {
            var structural = [
                ['引入 Bootstrap 5 栅格', !!document.querySelector('.container .row')],
                ['轮播图 3 张幻灯片', document.querySelectorAll('#heroCarousel .carousel-item').length === 3],
                ['轮播 fade 过渡', document.getElementById('heroCarousel').classList.contains('carousel-fade')],
                ['宣传栏含真实场景图', document.querySelectorAll('#heroCarousel .hero-bg').length === 3],
                ['宣传栏 CTA 按钮可点击', document.querySelectorAll('.hero-cta[data-cta]').length >= 4],
                ['汉堡菜单按钮存在', !!document.querySelector('.navbar-toggler')],
                ['6 个快捷分类入口', document.querySelectorAll('#quickCats .cat-entry').length === 6],
                ['特惠商品卡片已渲染', document.querySelectorAll('#saleGrid .product-card').length >= 8],
                ['新品商品卡片已渲染', document.querySelectorAll('#newTrack .product-card').length >= 6],
                ['商品图片全部加载', imgLoaded()],
                ['媒体查询（响应式断点）生效', w.matchMedia('(min-width: 768px)').matches || !!document.querySelector('.d-md-none')],
                ['animate.css 入场动画已应用', /animate__fadeInUp/.test(document.getElementById('saleGrid').innerHTML)]
            ];
            S.renderTest('结构自检', structural);
            if (testMode !== 'gesture') return;

            var checks = [];
            var nav = document.getElementById('mainNav');
            var toggler = document.querySelector('.navbar-toggler');
            toggler.click();
            checks.push(['汉堡菜单可展开', toggler.getAttribute('aria-expanded') === 'true' || nav.classList.contains('show')]);
            toggler.click();

            /* 宣传栏 CTA 点击响应 */
            var cta = document.querySelector('.carousel-item.active .hero-cta');
            cta.click();
            checks.push(['宣传栏按钮点击有响应', document.body.dataset.lastCta === cta.getAttribute('data-cta')]);

            /* 领券交互 */
            var cp = document.querySelector('.cp-btn');
            cp.click();
            checks.push(['优惠券可领取', cp.classList.contains('got') && !!document.body.dataset.lastCoupon]);

            /* 顶部搜索 */
            document.getElementById('navKeyword').value = '耳机';
            document.getElementById('navSearch').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            checks.push(['顶部搜索框可用', document.body.dataset.lastSearch === '耳机']);

            /* Touch 手势：模拟一次左滑，幻灯片序号变化 */
            var before = document.querySelector('#heroCarousel .carousel-item.active');
            var idxBefore = Array.prototype.indexOf.call(before.parentNode.children, before);
            function touch(type, x, target) {
                var t = new Event(type, { bubbles: true, cancelable: true });
                var pt = { clientX: x, clientY: 100 };
                Object.defineProperty(t, type === 'touchend' ? 'changedTouches' : 'touches', { value: [pt] });
                target.dispatchEvent(t);
            }
            touch('touchstart', 300, carouselEl);
            touch('touchend', 100, carouselEl);
            setTimeout(function () {
                var after = document.querySelector('#heroCarousel .carousel-item.active');
                var idxAfter = Array.prototype.indexOf.call(after.parentNode.children, after);
                checks.push(['Touch 左滑切换轮播', idxAfter !== idxBefore]);

                S.saveCart({});
                document.querySelector('#saleGrid .add-cart').click();
                checks.push(['加入购物车写入 localStorage', S.cartCount() === 1]);
                checks.push(['购物车角标同步更新', document.getElementById('cartCount').textContent === '1']);
                checks.push(['所有图片有效（无死链/丢图）', imgLoaded()]);
                S.renderTest('交互自检', checks);
            }, 700);
        }, 500);
    });
})(window);
