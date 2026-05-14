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

    // 4. Leaderboard System
    const initLeaderboard = () => {
        let leaderboard = JSON.parse(localStorage.getItem('leaderboard'));
        
        // Force re-init if old structure or empty
        if (!leaderboard || !leaderboard.some(p => p.id === 'bot1')) {
            leaderboard = [
                { id: 'bot1', name: 'Li Wei', xp: 48200, avatar: 'https://ui-avatars.com/api/?name=Li+Wei&background=random' },
                { id: 'bot2', name: 'Sarah J.', xp: 14500, avatar: 'https://ui-avatars.com/api/?name=Sarah+J&background=random' },
                { id: 'bot3', name: 'Chen H.', xp: 9800, avatar: 'https://ui-avatars.com/api/?name=Chen+H&background=random' },
                { id: 'bot4', name: 'Emma W.', xp: 7200, avatar: 'https://ui-avatars.com/api/?name=Emma+W&background=random' },
                { id: 'bot5', name: 'Takumi F.', xp: 5400, avatar: 'https://ui-avatars.com/api/?name=Takumi+F&background=random' },
                { id: 'bot6', name: 'Sofia M.', xp: 3200, avatar: 'https://ui-avatars.com/api/?name=Sofia+M&background=random' },
                { id: 'bot7', name: 'Wang Long', xp: 2800, avatar: 'https://ui-avatars.com/api/?name=Wang+Long&background=random' }
            ];
            localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
        }
    };

    const updateLeaderboardUser = () => {
        const xp = parseInt(localStorage.getItem('userXP') || '0');
        const level = parseInt(localStorage.getItem('userLevel') || '1');
        const totalXP = (level - 1) * 1000 + xp;
        const userName = localStorage.getItem('userName') || 'Александр';
        const userAvatar = localStorage.getItem('userAvatar') || './img/man.png';

        let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
        let userEntry = leaderboard.find(entry => entry.id === 'currentUser');

        if (userEntry) {
            userEntry.xp = totalXP;
            userEntry.name = `Вы (${userName})`;
            userEntry.avatar = userAvatar;
        } else {
            leaderboard.push({
                id: 'currentUser',
                name: `Вы (${userName})`,
                xp: totalXP,
                avatar: userAvatar
            });
        }

        localStorage.setItem('leaderboard', JSON.stringify(leaderboard));

        // Refresh leaderboard if we are on profile page
        if (typeof renderLeaderboard === 'function') {
            renderLeaderboard('leaderboardList');
        }
    };

    window.updateLeaderboardUser = updateLeaderboardUser;

    window.renderLeaderboard = (containerId) => {
        const container = document.getElementById(containerId);
        if (!container) return;

        let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
        leaderboard.sort((a, b) => b.xp - a.xp);

        container.innerHTML = '';
        leaderboard.forEach((player, index) => {
            const isUser = player.id === 'currentUser';
            const row = document.createElement('div');
            row.className = `leaderboard-row ${isUser ? 'bg-accent/5 border border-accent/10' : ''}`;

            row.innerHTML = `
                <span class="font-black ${index < 3 ? 'text-accent' : 'text-secondary'} w-6">${index + 1}</span>
                <img src="${player.avatar}" class="w-10 h-10 rounded-xl ${isUser ? 'border-2 border-accent' : ''}">
                <div class="flex-1">
                    <p class="font-bold text-sm">${player.name}</p>
                    <p class="text-[10px] font-bold text-secondary">${player.xp.toLocaleString()} XP</p>
                </div>
                ${index === 0 ? '<i class="fas fa-crown text-yellow-500"></i>' : ''}
            `;
            container.appendChild(row);
        });
    };

    const simulateOtherPlayers = () => {
        let leaderboard = JSON.parse(localStorage.getItem('leaderboard') || '[]');
        leaderboard.forEach(player => {
            if (player.id !== 'currentUser') {
                // Bots gain between 10 and 50 XP
                player.xp += Math.floor(Math.random() * 40) + 10;
            }
        });
        localStorage.setItem('leaderboard', JSON.stringify(leaderboard));
        if (typeof renderLeaderboard === 'function') {
            renderLeaderboard('leaderboardList');
        }
    };

    initLeaderboard();
    updateLeaderboardUser();
    setInterval(simulateOtherPlayers, 60000); // Update bots every minute

    // 5. Toast Notification System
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
            timerEl.textContent = `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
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
        updateLeaderboardUser();
        logActivity();

        // Panda reacts to XP
        if (window.showPandaMessage) {
            const reacts = ["Ого! +${amount} XP!", "Так держать!", "Ты растешь на глазах!", "Великолепно!", "Вперед к знаниям!"];
            const msg = reacts[Math.floor(Math.random() * reacts.length)].replace('${amount}', amount);
            window.showPandaMessage(msg);
        }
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
    // 11. Panda Companion System
    const initPanda = () => {
        if (document.getElementById('pandaContainer')) return;

        const container = document.createElement('div');
        container.id = 'pandaContainer';
        container.className = 'fixed -bottom-4 left-[300px] z-[100] w-32 flex flex-col items-center pointer-events-none group';
        container.style.transition = 'all 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';

        const bubble = document.createElement('div');
        bubble.id = 'pandaBubble';
        bubble.className = 'absolute bottom-full left-1/2 -translate-x-1/2 mb-4 bg-white text-primary px-6 py-3 rounded-[24px] shadow-2xl border border-border opacity-0 scale-90 transition-all duration-500 font-bold text-sm pointer-events-auto whitespace-nowrap text-center';
        bubble.innerHTML = 'Привет! Давай учиться! 🐼<div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r border-b border-border rotate-45"></div>';

        const img = document.createElement('img');
        img.src = 'img/panda.png'; // Path to copied image
        img.className = 'w-32 h-32 object-contain pointer-events-auto cursor-pointer panda-float';
        img.onclick = () => speakRandom();

        container.appendChild(bubble);
        container.appendChild(img);
        document.body.appendChild(container);

        // Add Panda specific styles
        const style = document.createElement('style');
        style.textContent = `
            .panda-float {
                animation: pandaFloat 4s ease-in-out infinite;
            }
            @keyframes pandaFloat {
                0%, 100% { transform: translateY(0) rotate(0); }
                50% { transform: translateY(-10px) rotate(2deg); }
            }
            }
        `;
        document.head.appendChild(style);

        const phrases = [
            "Нихао! Как успехи?",
            "Сегодня отличный день для учебы!",
            "У тебя отлично получается!",
            "Давай повторим еще пару слов?",
            "Битва иероглифов ждет тебя!",
            "Ты — будущий мастер китайского!",
            "Не забывай про ударный режим! 🔥"
        ];

        const speakRandom = () => {
            const msg = phrases[Math.floor(Math.random() * phrases.length)];
            showPandaMessage(msg);
        };

        window.showPandaMessage = (msg) => {
            bubble.innerHTML = `${msg}<div class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white border-r border-b border-border rotate-45"></div>`;
            bubble.style.opacity = '1';
            bubble.style.transform = 'translateX(-50%) scale(1)';
            setTimeout(() => {
                bubble.style.opacity = '0';
                bubble.style.transform = 'translateX(-50%) scale(0.9)';
            }, 4000);
        };

        window.setPandaEmotion = (emotion) => {
            const baseClass = 'object-contain pointer-events-auto cursor-pointer panda-float transition-all duration-500';
            if (emotion === 'angry') {
                img.src = 'img/angrypanda.png';
                img.className = `w-32 h-32 ${baseClass}`;
            } else if (emotion === 'sad') {
                img.src = 'img/sadpanda.png';
                img.className = `w-32 h-32 ${baseClass}`;
            } else if (emotion === 'happy') {
                img.src = 'img/happypanda.png';
                img.className = `w-40 h-40 ${baseClass}`;
            } else {
                img.src = 'img/panda.png';
                img.className = `w-32 h-32 ${baseClass}`;
            }
        };
    };

    const unprotected = ['index.html', 'main.html', ''];
    if (!unprotected.includes(currentPath) && localStorage.getItem('isLoggedIn') !== 'true') {
        window.location.href = 'index.html';
    } else if (localStorage.getItem('isLoggedIn') === 'true') {
        initPanda();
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
