/* ===== Điều khiển Tài khoản trên Header (js/headeraccount.js) ===== */
(function () {
    const KEY = 'vg_user';
    const guest = document.querySelector('.account-actions');
    if (!guest) return;

    const frame = document.getElementById('module');
    const PATHS = {
        login: './pages/account/login.html',
        register: './pages/account/register.html',
        account: './pages/account/account.html',
        explore: './pages/explore.html'
    };

    const getUser = () => {
        try { return JSON.parse(localStorage.getItem(KEY) || sessionStorage.getItem(KEY) || 'null'); }
        catch { return null; }
    };

    /* 1. Ẩn mục "Tài khoản" trên menu ngang & ẩn biểu tượng thông báo (chấm cam số 1) */
    document.querySelectorAll('.main-nav [data-page="account"]').forEach(el => {
        el.style.display = 'none';
    });
    document.querySelectorAll('.header-actions .btn-icon').forEach(el => {
        el.style.display = 'none';
    });

    /* 2. Ép iframe bung 100% + CSS nút tròn Avatar & menu 2 mục kiểu Facebook */
    const style = document.createElement('style');
    style.textContent = `
        main.workspace { width: 100% !important; max-width: none !important; display: block !important; }
        #module, main.workspace > iframe {
            width: 100% !important;
            min-height: calc(100vh - 76px);
            border: 0;
            display: block;
        }
        .vg-fb-auth { position: relative; display: inline-flex; align-items: center; margin-left: 6px; font-family: 'Be Vietnam Pro', sans-serif; }
        .vg-fb-circle {
            position: relative; width: 42px; height: 42px; border-radius: 50%;
            border: 2px solid #017DE5; padding: 0; cursor: pointer;
            background: linear-gradient(135deg, #017DE5, #38BDF8);
            color: #fff; font-size: 17px; font-weight: 700;
            display: grid; place-items: center;
            box-shadow: 0 3px 10px rgba(1,125,229,.22);
            transition: transform .18s ease, box-shadow .18s ease;
        }
        .vg-fb-circle img { width: 100%; height: 100%; border-radius: 50%; object-fit: cover; display: block; }
        .vg-fb-circle:hover { transform: scale(1.06); box-shadow: 0 5px 14px rgba(1,125,229,.35); }
        .vg-fb-circle::after {
            content: ''; position: absolute; right: 0; bottom: 0;
            width: 11px; height: 11px; border-radius: 50%;
            background: #22C55E; border: 2px solid #fff;
        }
        .vg-fb-menu {
            display: none; position: absolute; right: 0; top: calc(100% + 10px);
            width: 205px; background: #fff; border-radius: 12px;
            border: 1px solid #E5E7EB; box-shadow: 0 12px 28px rgba(0,0,0,.15);
            padding: 6px; z-index: 999;
        }
        .vg-fb-menu.show { display: block; }
        .vg-fb-item {
            width: 100%; display: flex; align-items: center; gap: 10px;
            padding: 10px 12px; border: 0; border-radius: 8px; background: transparent;
            font: 600 14px 'Be Vietnam Pro', sans-serif; color: #1F2937;
            cursor: pointer; text-align: left; transition: .15s;
        }
        .vg-fb-item:hover { background: #F0F7FF; color: #017DE5; }
        .vg-fb-item.logout { color: #DC2626; margin-top: 4px; border-top: 1px solid #F3F4F6; }
        .vg-fb-item.logout:hover { background: #FEF2F2; color: #DC2626; }
    `;
    document.head.appendChild(style);

    function openInFrame(url, activePage) {
        if (frame) frame.src = url;
        document.querySelectorAll('.main-nav .nav-link').forEach(btn => {
            btn.classList.toggle('active', !!activePage && btn.dataset.page === activePage);
        });
    }

    /* 3. Bấm Đăng nhập / Đăng ký -> mở trang riêng */
    document.addEventListener('click', e => {
        const btn = e.target.closest('[data-auth]');
        if (!btn) return;
        e.preventDefault();
        e.stopImmediatePropagation();

        const type = btn.dataset.auth === 'register' ? 'register' : 'login';
        const returnUrl = location.origin + location.pathname + '?page=account';
        location.href = PATHS[type] + '?next=' + encodeURIComponent(returnUrl);
    }, true);

    /* 4. Chỉ còn 1 nút tròn Avatar, bấm mở menu 2 mục (Trang cá nhân + Đăng xuất) */
    const slot = document.createElement('div');
    slot.className = 'vg-fb-auth';
    guest.after(slot);

    const closeMenu = () => {
        const menu = slot.querySelector('.vg-fb-menu');
        if (menu) menu.classList.remove('show');
    };
    document.addEventListener('click', closeMenu);
    window.addEventListener('blur', closeMenu);

    function doLogout() {
        localStorage.removeItem(KEY);
        sessionStorage.removeItem(KEY);
        render();
        openInFrame(PATHS.explore, 'explore');
        const homeBtn = document.querySelector('.main-nav [data-page="explore"]');
        if (homeBtn) homeBtn.click();
    }

    function render() {
        const u = getUser();
        if (!u) {
            guest.style.display = '';
            slot.style.display = 'none';
            slot.replaceChildren();
            return;
        }

        guest.style.display = 'none';
        slot.style.display = 'inline-flex';
        const firstName = (u.name || 'U').trim().split(/\s+/).pop();
        const initial = firstName[0].toUpperCase();
        const avatarContent = u.avatar ? `<img src="${u.avatar}" alt="${u.name}">` : initial;

        slot.innerHTML = `
            <button type="button" class="vg-fb-circle" id="vgAvatarBtn" title="${u.name}">
                ${avatarContent}
            </button>
            <div class="vg-fb-menu" id="vgAvatarMenu">
                <button type="button" class="vg-fb-item" data-act="profile">
                    <i class="fa-regular fa-user"></i> Trang cá nhân
                </button>
                <button type="button" class="vg-fb-item logout" data-act="logout">
                    <i class="fa-solid fa-right-from-bracket"></i> Đăng xuất
                </button>
            </div>
        `;

        const menu = slot.querySelector('#vgAvatarMenu');
        slot.querySelector('#vgAvatarBtn').onclick = e => {
            e.stopPropagation();
            menu.classList.toggle('show');
        };
        slot.querySelector('[data-act="profile"]').onclick = () => {
            closeMenu();
            openInFrame(PATHS.account, null);
        };
        slot.querySelector('[data-act="logout"]').onclick = () => {
            closeMenu();
            doLogout();
        };
    }

    window.addEventListener('message', e => {
        const m = e.data || {};
        if (m.type !== 'vivugo:auth') return;
        if (m.action === 'logout') doLogout();
        if (m.action === 'update') render();
    });

    render();

    const params = new URLSearchParams(location.search);
    if (params.get('page') === 'account' && getUser()) {
        const openProfile = () => openInFrame(PATHS.account, null);
        openProfile();
        window.addEventListener('load', () => setTimeout(openProfile, 60));
        history.replaceState({}, '', location.pathname);
    }
})();