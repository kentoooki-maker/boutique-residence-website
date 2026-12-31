// 問い合わせフォームの控え：Netlifyの受付と並行して、同じ内容を会社のスプレッドシートにも残す。
// 失敗してもお客様の画面とNetlifyの受付には影響しない。
(function () {
    var ENDPOINT = 'https://script.google.com/macros/s/AKfycbzAxLCuzyIMtw27kHC8zbuoYQ2eIyOP0LC8ZlHkTjUV-DQnbIdP1U-mjhZmsGoxYfX4yQ/exec';

    function newRef() {
        try { return crypto.randomUUID(); } catch (e) { return Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 12); }
    }

    // フォームに受付IDを入れる。送り直しても同じIDなので、重複を見分けられる
    window.brcoFormRef = function (form) {
        var el = form.querySelector('input[name="ref"]');
        if (el && !el.value) el.value = newRef();
    };

    window.brcoFormCopy = function (data) {
        try {
            var get = function (k, max) { return String(data.get(k) || '').slice(0, max); };
            fetch(ENDPOINT, {
                method: 'POST',
                mode: 'no-cors',
                credentials: 'omit',
                keepalive: true, // 画面を閉じても送り終える
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({
                    form: get('form-name', 40), bot: get('bot-field', 100), ref: get('ref', 40),
                    name: get('name', 300), email: get('email', 300), enquiry_type: get('enquiry_type', 100),
                    english_support: get('english_support', 20), timezone: get('timezone', 100), message: get('message', 5001)
                })
            }).catch(function () {});
        } catch (e) { /* 控えの失敗は受付に影響させない */ }
    };
})();
