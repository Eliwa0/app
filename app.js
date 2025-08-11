document.addEventListener('DOMContentLoaded', () => {
    // جلب المستخدمين من localStorage أو إنشاء مستخدم أدمن افتراضي
    function getUsers() {
        let users = JSON.parse(localStorage.getItem('users') || '[]');
        if (users.length === 0) {
            users = [
                { username: 'Eliwa', password: '123456', role: 'admin' }
            ];
            localStorage.setItem('users', JSON.stringify(users));
        }
        return users;
    }

    // حفظ المستخدمين في localStorage
    function saveUsers(users) {
        localStorage.setItem('users', JSON.stringify(users));
    }

    // جلب سجل الأحداث من localStorage
    function getHistory() {
        return JSON.parse(localStorage.getItem('history') || '[]');
    }

    // حفظ سجل الأحداث في localStorage
    function saveHistory(history) {
        localStorage.setItem('history', JSON.stringify(history));
    }

    // إضافة حدث جديد لسجل الأحداث مع التاريخ والوقت
    function addHistoryEvent(event) {
        const history = getHistory();
        history.push({ ...event, timestamp: new Date().toISOString() });
        saveHistory(history);
    }

    // التعامل مع صفحة تسجيل الدخول (إن وجدت)
    const loginForm = document.querySelector('form');
    if (loginForm) {
        loginForm.addEventListener('submit', e => {
            e.preventDefault();
            const username = loginForm.username.value.trim();
            const password = loginForm.password.value.trim();

            const users = getUsers();
            const user = users.find(u => u.username === username && u.password === password);

            if (user) {
                localStorage.setItem('currentUser', JSON.stringify(user));
                addHistoryEvent({ user: username, action: 'Login' });
                window.location.href = 'dashboard.html';
            } else {
                alert('اسم المستخدم أو كلمة المرور غير صحيحة.');
            }
        });
        return; // نوقف تنفيذ باقي السكربت داخل صفحة تسجيل الدخول
    }

    // === كود الـ Dashboard والصلاحيات ===
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');

    // إذا لم يكن هناك مستخدم مسجل دخول، يعيد توجيهه لصفحة الدخول
    if (!currentUser.username) {
        window.location.href = 'index.html';
        return;
    }

    const root = document.documentElement;
    const langToggle = document.getElementById('langToggle');

    // وظيفة لتبديل اللغة (العربية - الإنجليزية) وتحديث النصوص
    function switchLanguage() {
        const isArabic = root.lang === 'ar';
        root.lang = isArabic ? 'en' : 'ar';
        root.dir = isArabic ? 'ltr' : 'rtl';

        // تحديث نصوص أزرار القوائم
        document.querySelectorAll('nav .menu button, nav .menu a').forEach(el => {
            el.textContent = el.getAttribute(isArabic ? 'data-en' : 'data-ar');
        });

        // تحديث نصوص الكروت (cards)
        document.querySelectorAll('.card').forEach(card => {
            card.querySelector('.tip').textContent = card.getAttribute(isArabic ? 'data-en' : 'data-ar');
        });

        // تحديث زر تبديل اللغة لعرض اللغة المقابلة التي سيتم التبديل إليها
        langToggle.textContent = isArabic ? 'عربي' : 'English';
    }

    // تهيئة زر اللغة وتفعيل التبديل
    if (langToggle) {
        langToggle.addEventListener('click', switchLanguage);
        root.lang = 'en';      // اللغة الافتراضية: إنجليزي
        root.dir = 'ltr';
        langToggle.textContent = 'عربي';
        switchLanguage();      // لتحديث النصوص حسب اللغة الافتراضية
    }

    // التحكم في ظهور أزرار الإضافة والتاريخ بناءً على دور المستخدم (admin فقط)
    const addUserBtn = document.getElementById('addUserBtn');
    const historyBtn = document.getElementById('historyBtn');

    if (addUserBtn) {
        if (currentUser.role === 'admin') {
            addUserBtn.style.display = 'inline-block';
            addUserBtn.addEventListener('click', () => {
                window.location.href = 'manage-users.html';
            });
        } else {
            addUserBtn.style.display = 'none';
        }
    }

    if (historyBtn) {
        if (currentUser.role === 'admin') {
            historyBtn.style.display = 'inline-block';
            historyBtn.addEventListener('click', () => {
                window.location.href = 'history.html';
            });
        } else {
            historyBtn.style.display = 'none';
        }
    }

    // زر تسجيل الخروج مع تسجيل الحدث وإعادة التوجيه لصفحة الدخول
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            addHistoryEvent({ user: currentUser.username, action: 'Logout' });
            localStorage.removeItem('currentUser');
            window.location.href = 'index.html';
        });
    }
});
