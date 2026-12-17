/* 悦购优选 - 登录页逻辑：任意输入（或留空）即可登录，写入登录态后跳回来源页 */
(function (w) {
    'use strict';
    var S = w.Shop;

    document.addEventListener('DOMContentLoaded', function () {
        var params = new URLSearchParams(location.search);
        var test = params.get('test');
        var account = document.getElementById('loginAccount');
        var pwd = document.getElementById('loginPwd');
        var form = document.getElementById('loginForm');

        /* 只允许跳回站内相对页面，防止被构造外链 */
        function safeRedirect(r) {
            if (!r) return 'index.html';
            try { r = decodeURIComponent(r); } catch (e) {}
            return /^[a-z0-9_\-]+\.html(\?[a-z0-9_=&%\-]*)?$/i.test(r) ? r : 'index.html';
        }
        var redirect = safeRedirect(params.get('redirect'));

        /* 手机号自动打码作为昵称，其余输入原样作为昵称，留空则为“悦购会员” */
        function nickOf(acc) {
            if (!acc) return '悦购会员';
            return /^1\d{10}$/.test(acc) ? acc.slice(0, 3) + '****' + acc.slice(7) : acc;
        }

        function doLogin(rawAccount, source) {
            var acc = String(rawAccount || '').trim();
            var nick = nickOf(acc);
            S.setUser({ nick: nick, account: acc, source: source || '账号密码', loginAt: Date.now() });
            document.body.dataset.logged = '1';
            document.body.dataset.redirect = redirect;
            S.toast('登录成功，欢迎回来，' + nick + '！');
            if (!test) {
                setTimeout(function () { location.href = redirect; }, 550);
            }
        }

        /* 已登录用户回访：回填账号并提示 */
        var old = S.getUser();
        if (old && account && old.account) {
            account.value = old.account;
            var sub = document.getElementById('loginSub');
            if (sub) sub.textContent = '当前已登录为「' + (old.nick || '悦购会员') + '」，重新登录将切换账号';
        }

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            doLogin(account.value, '账号密码');
        });

        Array.prototype.forEach.call(document.querySelectorAll('[data-oauth]'), function (b) {
            b.addEventListener('click', function () {
                var name = b.getAttribute('data-oauth');
                doLogin(account.value.trim() || (name + '用户'), name + '一键登录');
            });
        });

        document.getElementById('registerLink').addEventListener('click', function (e) {
            e.preventDefault();
            doLogin(account.value, '注册并登录');
        });
        document.getElementById('forgotLink').addEventListener('click', function (e) {
            e.preventDefault();
            S.toast('演示环境无需找回密码，随便输入即可登录～');
        });
        Array.prototype.forEach.call(document.querySelectorAll('[data-agree]'), function (a) {
            a.addEventListener('click', function (e) {
                e.preventDefault();
                S.toast('演示页面：' + a.getAttribute('data-agree') + '仅作展示');
            });
        });

        /* -------- ?test=1：登录页自检（不跳转） -------- */
        if (!test) return;
        setTimeout(function () {
            var checks = [
                ['登录表单与输入框存在', !!form && !!account && !!pwd],
                ['品牌展示区已渲染', !!document.querySelector('.login-side .ls-title')],
                ['第三方登录入口 3 个', document.querySelectorAll('[data-oauth]').length === 3],
                ['站外 redirect 被拦截为 index.html', safeRedirect('https://evil.example.com') === 'index.html'],
                ['站内 redirect 正常保留', safeRedirect('user.html%3Ftab%3Dorders') === 'user.html?tab=orders']
            ];
            /* 留空直接提交：应能登录成功并写入 localStorage */
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            var u0 = S.getUser();
            checks.push(['留空也能登录并写入登录态', !!u0 && u0.nick === '悦购会员' && document.body.dataset.logged === '1']);
            checks.push(['默认跳回首页', document.body.dataset.redirect === 'index.html']);

            /* 再以手机号登录：昵称自动打码 */
            account.value = '13800006027'; pwd.value = '123456';
            form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
            var u1 = S.getUser();
            checks.push(['任意输入即可登录（手机号打码昵称）', !!u1 && u1.nick === '138****6027' && u1.account === '13800006027']);

            /* 第三方一键登录 */
            document.querySelector('[data-oauth="微信"]').click();
            var u2 = S.getUser();
            checks.push(['第三方一键登录可用', !!u2 && u2.nick === '138****6027' && u2.source === '微信一键登录']);

            S.logout();
            S.renderTest('登录页自检', checks);
        }, 250);
    });
})(window);
