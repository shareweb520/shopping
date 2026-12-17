/* 悦购优选 - 列表页逻辑：分类标签页、搜索、排序、自检 */
(function (w) {
    'use strict';
    var S = w.Shop;

    document.addEventListener('DOMContentLoaded', function () {
        var state = { cat: '全部', keyword: '', sort: 'default' };

        /* 读取 URL 中的 ?cat= 参数 */
        var params = new URLSearchParams(location.search);
        var catParam = params.get('cat');
        if (catParam) state.cat = catParam;
        var kwParam = params.get('kw');
        if (kwParam) {
            state.keyword = kwParam;
            var input = document.getElementById('searchInput');
            if (input) input.value = kwParam;
        }

        function apply() {
            var list = S.PRODUCTS.filter(function (p) {
                var catOk = state.cat === '全部' || p.cat === state.cat;
                var kw = state.keyword.trim().toLowerCase();
                var hay = (p.name + ' ' + p.cat + ' ' + p.subtitle + ' ' + p.brand + ' ' + p.desc).toLowerCase();
                var keyOk = !kw || hay.indexOf(kw) >= 0;
                return catOk && keyOk;
            });
            if (state.sort === 'priceAsc') list.sort(function (a, b) { return a.price - b.price; });
            if (state.sort === 'priceDesc') list.sort(function (a, b) { return b.price - a.price; });

            S.renderGrid('#listGrid', list, true);
            document.getElementById('resultCount').textContent = '共 ' + list.length + ' 件商品';
            /* 同步标签页高亮 */
            Array.prototype.forEach.call(document.querySelectorAll('#catTabs .nav-link'), function (b) {
                b.classList.toggle('active', b.dataset.cat === state.cat);
            });
        }

        document.getElementById('catTabs').addEventListener('click', function (e) {
            var btn = e.target.closest('.nav-link');
            if (!btn) return;
            state.cat = btn.dataset.cat;
            apply();
        });
        document.getElementById('searchInput').addEventListener('input', function (e) {
            state.keyword = e.target.value; apply();
        });
        document.getElementById('sortSelect').addEventListener('change', function (e) {
            state.sort = e.target.value; apply();
        });

        /* 悬浮工具（回到顶部；客服按钮由 chat.js 统一接管） */
        var topBtn = document.getElementById('topBtn');
        if (topBtn) topBtn.addEventListener('click', function () { w.scrollTo({ top: 0, behavior: 'smooth' }); });

        apply();

        /* 自检 */
        var mode = new URLSearchParams(location.search).get('test');
        if (!mode) return;
        setTimeout(function () {
            var checks = [
                ['Bootstrap 栅格生效', !!document.querySelector('.container .row')],
                ['标签页 7 个分类', document.querySelectorAll('#catTabs .nav-link').length === 7],
                ['商品列表已渲染（16 件）', document.querySelectorAll('#listGrid .product-card').length === 16],
                ['搜索输入框可用', !!document.getElementById('searchInput')],
                ['排序下拉可用', !!document.getElementById('sortSelect')],
                ['分类筛选生效', (state.cat = '数码电子', apply(), document.querySelectorAll('#listGrid .product-card').length === 4)],
                ['搜索筛选生效', (state.cat = '全部', state.keyword = '耳机', apply(), document.querySelectorAll('#listGrid .product-card').length === 1)],
                ['图片全部加载', Array.prototype.every.call(document.querySelectorAll('img'), function (im) { return im.complete && im.naturalWidth > 0; })]
            ];
            S.renderTest('结构自检', checks);
        }, 400);
    });
})(window);
