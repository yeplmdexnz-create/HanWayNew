document.addEventListener('DOMContentLoaded', () => {

    // 1. Theme Management
    const initTheme = () => {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.documentElement.setAttribute('data-theme', savedTheme);
        updateThemeIcon(savedTheme);
    };

    const toggleTheme = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'light' ? 'dark' : 'light';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
        updateThemeIcon(newTheme);
    };

    const updateThemeIcon = (theme) => {
        const icon = document.querySelector('.theme-toggle i');
        if (icon) {
            icon.className = theme === 'light' ? 'fas fa-moon' : 'fas fa-sun';
        }
    };

    if (!document.querySelector('.theme-toggle')) {
        const btn = document.createElement('button');
        btn.className = 'theme-toggle';
        btn.innerHTML = '<i></i>';
        btn.onclick = toggleTheme;
        document.body.appendChild(btn);
        updateThemeIcon(localStorage.getItem('theme') || 'light');
    }

    initTheme();

    // 2. Navigation Active State
    const currentPath = window.location.pathname.split('/').pop() || 'main.html';
    document.querySelectorAll('.sidebar-link').forEach(link => {
        const href = link.getAttribute('href');
        if (href === currentPath || (currentPath === '' && href === 'main.html')) {
            link.classList.add('active');
        }
    });

    // 3. XP & Level System
    if (!localStorage.getItem('userXP')) localStorage.setItem('userXP', '0');
    if (!localStorage.getItem('userLevel')) localStorage.setItem('userLevel', '1');

    // 4. Toast Notification System
    window.showToast = (message, type = 'success') => {
        const toast = document.createElement('div');
        const iconColor = type === 'success' ? 'text-green-400' : 'text-blue-400';
        const icon = type === 'success' ? 'fa-check-circle' : 'fa-info-circle';
        toast.className = `fixed bottom-10 left-1/2 z-[9999] px-8 py-4 rounded-2xl glass border border-border shadow-2xl flex items-center gap-3 fade-in`;
        toast.style.transform = 'translateX(-50%)';
        toast.innerHTML = `<i class="fas ${icon} ${iconColor}"></i> <span class="font-bold text-sm">${message}</span>`;
        document.body.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transition = 'opacity 0.4s ease';
            setTimeout(() => toast.remove(), 400);
        }, 3000);
    };

    // 5. Log Activity (date + minutes spent)
    const logActivity = () => {
        const today = new Date().toISOString().split('T')[0];
        let activity = JSON.parse(localStorage.getItem('userActivity') || '{}');
        activity[today] = (activity[today] || 0) + 1;
        localStorage.setItem('userActivity', JSON.stringify(activity));
    };

    // 6. Session Timer — logs 1 activity point every 60 seconds of app use
    let sessionSeconds = parseInt(localStorage.getItem('totalSeconds') || '0');

    const sessionTick = setInterval(() => {
        sessionSeconds++;
        localStorage.setItem('totalSeconds', sessionSeconds);

        // Log activity every 60 seconds
        if (sessionSeconds % 60 === 0) {
            logActivity();
        }

        // Update live timer display if element exists
        const timerEl = document.getElementById('sessionTimer');
        if (timerEl) {
            const total = sessionSeconds;
            const h = Math.floor(total / 3600);
            const m = Math.floor((total % 3600) / 60);
            const s = total % 60;
            timerEl.textContent = `${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`;
        }
    }, 1000);

    // 7. XP System
    const updateSidebarUI = () => {
        const xp = parseInt(localStorage.getItem('userXP') || '0');
        const level = parseInt(localStorage.getItem('userLevel') || '1');
        const nextLevelXP = level * 1000;
        const percent = (xp / nextLevelXP) * 100;

        const sideLevel = document.getElementById('sideLevel');
        const sideXPBar = document.getElementById('sideXPBar');
        const sideXPText = document.getElementById('sideXPText');

        if (sideLevel) sideLevel.textContent = `Lvl ${level}`;
        if (sideXPBar) sideXPBar.style.width = `${percent}%`;
        if (sideXPText) sideXPText.textContent = `${xp} / ${nextLevelXP} XP`;
    };

    window.addXP = (amount) => {
        let xp = parseInt(localStorage.getItem('userXP') || '0');
        let level = parseInt(localStorage.getItem('userLevel') || '1');

        xp += amount;
        let nextLevelXP = level * 1000;

        if (xp >= nextLevelXP) {
            xp -= nextLevelXP;
            level++;
            localStorage.setItem('userLevel', level);
            window.showToast(`🎉 УРОВЕНЬ ПОВЫШЕН! Теперь вы ${level} уровня!`, 'success');
        }

        localStorage.setItem('userXP', xp);
        window.showToast(`+${amount} XP получено`, 'info');
        
        updateSidebarUI();
        logActivity();
    };

    updateSidebarUI();

    // 8. Logout Handler
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            clearInterval(sessionTick);
            localStorage.removeItem('isLoggedIn');
            window.location.href = 'index.html';
        });
    }

    // 9. Auth protection (skip for index and main)
    const unprotected = ['index.html', 'main.html', ''];
    if (!unprotected.includes(currentPath) && localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
    }

    // 10. Auth Check for Login Page (Redirect to main if logged in)
    if (window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/')) {
        if (localStorage.getItem('isLoggedIn') === 'true') {
            window.location.href = 'main.html';
        }
    }
});

window.addEventListener('beforeunload', () => {
    document.body.style.opacity = '0';
    document.body.style.transition = 'opacity 0.3s ease';
});
