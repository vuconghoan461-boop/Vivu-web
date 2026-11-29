/* ===== Trang cá nhân & Bài viết của tôi (js/account.js) – dùng js/userlogic.js ===== */
const $ = id => document.getElementById(id);

function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    document.body.appendChild(t);
    void t.offsetWidth;
    t.classList.add('show');
    setTimeout(() => { t.classList.remove('show'); setTimeout(() => t.remove(), 300); }, 2400);
}

function escapeHtml(str) {
    return String(str || '').replace(/[&<>"']/g, s => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[s]));
}

function formatDateVN(iso) {
    if (!iso || !iso.includes('-')) return 'Chưa cập nhật';
    const [y, m, d] = iso.split('-');
    return `${d}/${m}/${y}`;
}

function toLogin() {
    const loginUrl = new URL('login.html', location.href).href;
    let next = '';
    try { next = '?next=' + encodeURIComponent(window.top.location.origin + window.top.location.pathname + '?page=account'); } catch {}
    window.top.location.replace(loginUrl + next);
}

function getAvatarHtml(u) {
    const first = (u.name || 'U').trim().split(/\s+/).pop();
    return u.avatar
        ? `<img src="${u.avatar}" alt="${escapeHtml(u.name)}">`
        : escapeHtml(first[0].toUpperCase());
}

function getPostImages(post) {
    if (Array.isArray(post.images)) return post.images;
    return post.image ? [post.image] : [];
}

/* 1. KIỂM TRA ĐĂNG NHẬP */
let user = VivuUser.getCurrentUser();
if (!user) {
    toLogin();
} else {
    renderAll();
    $('profile').hidden = false;
}

/* 2. RENDER TOÀN BỘ GIAO DIỆN */
function renderAll() {
    const first = (user.name || 'U').trim().split(/\s+/).pop();
    const trips = user.trips || [];
    const styles = user.styles || [];
    const posts = user.posts || [];

    if (user.avatar) {
        $('avatarImg').src = user.avatar;
        $('avatarImg').hidden = false;
        $('avatarLetter').hidden = true;
    } else {
        $('avatarLetter').textContent = first[0].toUpperCase();
        $('avatarLetter').hidden = false;
        $('avatarImg').hidden = true;
    }

    $('coverBox').style.backgroundImage = user.cover
        ? `linear-gradient(135deg, rgba(11,61,99,.25), rgba(1,125,229,.18)), url("${user.cover}")`
        : '';

    const miniHtml = getAvatarHtml(user);
    $('composerAva').innerHTML = miniHtml;
    $('modalPostAva').innerHTML = miniHtml;
    $('modalPostAuthor').textContent = user.name;

    $('pName').textContent = user.name;

    $('tabPostCount').textContent = posts.length;
    $('sideBio').textContent = user.bio || 'Chưa có lời giới thiệu. Bấm "Sửa" để thêm mô tả ngắn về bạn.';
    $('sideCity').textContent = user.city || 'Chưa cập nhật';
    $('sideTrips').textContent = `${trips.length} chuyến đi`;
    $('sideStyles').textContent = styles.length ? `${styles.length} sở thích` : 'Chưa chọn';
    $('sideJoined').textContent = user.joined || 'Mới tham gia';

    if (trips.length > 0) {
        const recent = trips[0];
        const datesText = `${formatDateVN(recent.startDate)} – ${formatDateVN(recent.endDate)}`;
        $('recentTripCard').hidden = false;
        $('recentName').textContent = recent.name;
        $('recentPlace').textContent = recent.place;
        $('recentDates').textContent = datesText;
        $('recentStatus').textContent = recent.status || 'Sắp khởi hành';

        $('sideRecentBox').hidden = false;
        $('sideRecentName').textContent = recent.name;
        $('sideRecentMeta').textContent = `${datesText} · ${recent.place}`;
    } else {
        $('recentTripCard').hidden = true;
        $('sideRecentBox').hidden = true;
    }

    $('iName').textContent = user.name;
    $('iEmail').textContent = user.email;
    $('iPhone').textContent = user.phone || 'Chưa cập nhật';
    $('iDob').textContent = formatDateVN(user.dob);
    $('iGender').textContent = user.gender || 'Chưa cập nhật';
    $('iCity').textContent = user.city || 'Chưa cập nhật';
    $('iIdCard').textContent = user.idCard || 'Chưa cập nhật';
    $('iJoined').textContent = user.joined || 'Mới tham gia';

    $('eName').value = user.name || '';
    $('ePhone').value = user.phone || '';
    $('eDob').value = user.dob || '';
    $('eGender').value = user.gender || '';
    $('eCity').value = user.city || '';
    $('eIdCard').value = user.idCard || '';
    $('eBio').value = user.bio || '';

    document.querySelectorAll('#styleChips .chip').forEach(btn => {
        btn.classList.toggle('active', styles.includes(btn.dataset.style));
    });

    renderPosts();
}

/* 3. DANH SÁCH BÀI VIẾT: BỎ THÍCH, MENU 3 CHẤM (SỬA / XÓA), LƯỚI NHIỀU ẢNH */
document.addEventListener('click', () => {
    document.querySelectorAll('.post-dropdown.show').forEach(m => m.classList.remove('show'));
});

function renderPosts() {
    const listEl = $('postsList');
    const posts = user.posts || [];

    if (!posts.length) {
        listEl.innerHTML = `
            <div class="panel empty-posts">
                <i class="fa-regular fa-images"></i>
                <h4>Chưa có bài viết nào</h4>
                <p>Hãy chia sẻ chuyến đi, món ăn ngon hoặc khoảnh khắc đáng nhớ đầu tiên của bạn!</p>
                <button type="button" class="btn-edit" id="emptyCreatePostBtn">
                    <i class="fa-solid fa-plus"></i> Thêm bài viết đầu tiên
                </button>
            </div>
        `;
        $('emptyCreatePostBtn').onclick = () => openPostModal('article');
        return;
    }

    const avaHtml = getAvatarHtml(user);
    listEl.innerHTML = posts.map(p => {
        const imgs = getPostImages(p);
        const galClass = imgs.length === 1 ? 'count-1'
            : (imgs.length === 2 ? 'count-2'
            : (imgs.length === 3 ? 'count-3' : 'count-multi'));

        const galleryHtml = imgs.length
            ? `<div class="post-gallery ${galClass}">${imgs.map(src => `<img src="${src}" alt="${escapeHtml(p.title || 'Ảnh bài viết')}">`).join('')}</div>`
            : '';

        return `
            <article class="panel post-card" data-post-id="${escapeHtml(p.id)}">
                <div class="post-head">
                    <div class="mini-ava">${avaHtml}</div>
                    <div class="post-author">
                        <b>${escapeHtml(user.name)}</b>
                        <small>${escapeHtml(p.createdAt)} · <i class="fa-solid fa-earth-asia"></i></small>
                    </div>
                    <div class="post-menu-wrap">
                        <button type="button" class="btn-post-more" data-action="menu" title="Tùy chọn bài viết">
                            <i class="fa-solid fa-ellipsis-vertical"></i>
                        </button>
                        <div class="post-dropdown">
                            <button type="button" data-action="edit">
                                <i class="fa-regular fa-pen-to-square"></i> Chỉnh sửa
                            </button>
                            <button type="button" class="danger" data-action="delete">
                                <i class="fa-regular fa-trash-can"></i> Xóa bài viết
                            </button>
                        </div>
                    </div>
                </div>
                ${p.title ? `<h4 class="post-title">${escapeHtml(p.title)}</h4>` : ''}
                ${p.content ? `<p class="post-content">${escapeHtml(p.content)}</p>` : ''}
                ${galleryHtml}
            </article>
        `;
    }).join('');

    listEl.querySelectorAll('.post-card').forEach(card => {
        const id = card.dataset.postId;
        const post = posts.find(x => x.id === id);
        const dropdown = card.querySelector('.post-dropdown');

        card.querySelector('[data-action="menu"]').onclick = e => {
            e.stopPropagation();
            const isOpen = dropdown.classList.contains('show');
            document.querySelectorAll('.post-dropdown.show').forEach(m => m.classList.remove('show'));
            if (!isOpen) dropdown.classList.add('show');
        };

        card.querySelector('[data-action="edit"]').onclick = () => {
            dropdown.classList.remove('show');
            if (post) openPostModal('edit', post);
        };

        card.querySelector('[data-action="delete"]').onclick = () => {
            dropdown.classList.remove('show');
            if (!confirm('Bạn có chắc muốn xóa bài viết này không?')) return;
            const res = VivuUser.deletePost(user, id);
            if (res.ok) { user = res.user; renderAll(); toast('Đã xóa bài viết.'); }
        };
    });
}

/* 4. MODAL TẠO / SỬA BÀI VIẾT (NHIỀU ẢNH + PHÂN BIỆT CHẾ ĐỘ ĐĂNG ẢNH VS ĐĂNG BÀI VIẾT) */
const postModal = $('postModal');
let draftPostImages = [];
let editingPostId = null;
let postMode = 'article'; // 'photo' | 'article' | 'edit'

function renderDraftImages() {
    const grid = $('postImgPreviewGrid');
    if (!draftPostImages.length) {
        grid.hidden = true;
        grid.replaceChildren();
        return;
    }
    grid.hidden = false;
    grid.innerHTML = draftPostImages.map((src, idx) => `
        <div class="preview-item">
            <img src="${src}" alt="Ảnh ${idx + 1}">
            <button type="button" data-idx="${idx}" title="Gỡ ảnh">&times;</button>
        </div>
    `).join('');

    grid.querySelectorAll('button').forEach(btn => {
        btn.onclick = () => {
            draftPostImages.splice(Number(btn.dataset.idx), 1);
            renderDraftImages();
        };
    });
}

function openPostModal(mode = 'article', existingPost = null) {
    postMode = mode;
    $('postForm').reset();
    $('postErr').textContent = '';

    if (mode === 'edit' && existingPost) {
        editingPostId = existingPost.id;
        $('postModalTitle').textContent = 'Chỉnh sửa bài viết';
        $('postTitleLabel').textContent = 'Tiêu đề bài viết';
        $('postContentLabel').textContent = 'Nội dung';
        $('postSubmitBtn').innerHTML = '<i class="fa-solid fa-check"></i> Lưu thay đổi';
        $('postTitle').value = existingPost.title || '';
        $('postContent').value = existingPost.content || '';
        draftPostImages = [...getPostImages(existingPost)];
    } else if (mode === 'photo') {
        editingPostId = null;
        $('postModalTitle').textContent = 'Đăng hình ảnh';
        $('postTitleLabel').textContent = 'Tiêu đề bài viết (không bắt buộc)';
        $('postContentLabel').textContent = 'Nội dung (không bắt buộc)';
        $('postSubmitBtn').innerHTML = '<i class="fa-solid fa-paper-plane"></i> Đăng ảnh';
        draftPostImages = [];
    } else {
        editingPostId = null;
        $('postModalTitle').textContent = 'Tạo bài viết mới';
        $('postTitleLabel').textContent = 'Tiêu đề bài viết';
        $('postContentLabel').textContent = 'Nội dung';
        $('postSubmitBtn').innerHTML = '<i class="fa-solid fa-paper-plane"></i> Đăng bài';
        draftPostImages = [];
    }

    renderDraftImages();
    postModal.hidden = false;
    if (mode === 'photo') $('postImageInput').click();
    else $('postTitle').focus();
}

function closePostModal() { postModal.hidden = true; }

$('composerTrigger').onclick = () => openPostModal('article');
$('composerAddBtn').onclick = () => openPostModal('article');
$('composerPhotoBtn').onclick = () => openPostModal('photo');
$('closePostModal').onclick = closePostModal;
$('cancelPostModal').onclick = closePostModal;
postModal.onclick = e => { if (e.target === postModal) closePostModal(); };

$('pickPostImgBtn').onclick = () => $('postImageInput').click();

$('postImageInput').onchange = async e => {
    const files = Array.from(e.target.files || []).filter(f => f.type.startsWith('image/'));
    e.target.value = '';
    if (!files.length) return;

    for (const file of files) {
        try {
            const compressed = await VivuUser.compressImage(file, 860, 720, 0.72);
            draftPostImages.push(compressed);
        } catch {}
    }
    $('postErr').textContent = '';
    renderDraftImages();
};

$('postForm').onsubmit = e => {
    e.preventDefault();
    const title = $('postTitle').value.trim();
    const content = $('postContent').value.trim();

    if (postMode === 'photo') {
        // Chế độ Thêm hình ảnh: chỉ cần chọn ít nhất 1 ảnh, không bắt buộc tiêu đề & nội dung
        if (!draftPostImages.length) {
            $('postErr').textContent = 'Vui lòng chọn ít nhất 1 hình ảnh để đăng.';
            return;
        }
    } else if (postMode === 'article') {
        // Chế độ Thêm bài viết: giữ kiểm tra tiêu đề & nội dung, kèm chọn nhiều ảnh tùy ý
        if (!title) { $('postErr').textContent = 'Vui lòng nhập tiêu đề bài viết.'; return; }
        if (!content) { $('postErr').textContent = 'Vui lòng nhập nội dung bài viết.'; return; }
    } else if (postMode === 'edit') {
        // Chế độ Chỉnh sửa: nếu không có ảnh thì bắt buộc giữ tiêu đề hoặc nội dung
        if (!draftPostImages.length && !title && !content) {
            $('postErr').textContent = 'Bài viết cần có ít nhất nội dung hoặc hình ảnh.';
            return;
        }
    }

    const res = editingPostId
        ? VivuUser.updatePost(user, editingPostId, { title, content, images: draftPostImages })
        : VivuUser.addPost(user, { title, content, images: draftPostImages });

    if (!res.ok) { $('postErr').textContent = res.error; return; }

    user = res.user;
    closePostModal();
    showTab('posts');
    renderAll();
    toast(editingPostId ? 'Đã cập nhật bài viết!' : 'Đã đăng bài viết mới thành công!');
};

/* 5. TẢI ẢNH ĐẠI DIỆN & ẢNH BÌA */
$('uploadAvatarBtn').onclick = () => $('avatarInput').click();
$('avatarInput').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return toast('Vui lòng chọn đúng định dạng tệp ảnh.');
    try {
        const dataUrl = await VivuUser.compressImage(file, 320, 320, 0.84);
        const updated = { ...user, avatar: dataUrl };
        const res = VivuUser.updateCurrentUser(updated);
        if (!res.ok) return toast(res.error);
        user = updated;
        renderAll();
        toast('Đã cập nhật ảnh đại diện!');
    } catch { toast('Không thể đọc ảnh này.'); }
};

$('uploadCoverBtn').onclick = () => $('coverInput').click();
$('coverInput').onchange = async e => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return toast('Vui lòng chọn đúng định dạng tệp ảnh.');
    try {
        const dataUrl = await VivuUser.compressImage(file, 1280, 420, 0.8);
        const updated = { ...user, cover: dataUrl };
        const res = VivuUser.updateCurrentUser(updated);
        if (!res.ok) return toast(res.error);
        user = updated;
        renderAll();
        toast('Đã cập nhật ảnh bìa!');
    } catch { toast('Không thể đọc ảnh này.'); }
};

/* 6. CHUYỂN TAB */
const cal = $('calFrame');
function showTab(name) {
    document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t.dataset.tab === name));
    $('panel-posts').hidden = name !== 'posts';
    $('panel-info').hidden = name !== 'info';
    $('panel-calendar').hidden = name !== 'calendar';
    if (name === 'calendar' && !cal.getAttribute('src')) cal.src = cal.dataset.src + '?embed=1';
}

document.querySelectorAll('.tab').forEach(t => t.onclick = () => showTab(t.dataset.tab));
$('goCalendarBtn').onclick = () => showTab('calendar');
$('sideGoCalBtn').onclick = () => showTab('calendar');
if (location.hash === '#calendar') showTab('calendar');
window.addEventListener('hashchange', () => {
    if (location.hash === '#calendar') showTab('calendar');
});

cal.addEventListener('load', () => {
    try {
        const st = cal.contentDocument.createElement('style');
        st.textContent = '.site-header, .navbar, .topbar, .main-header, header.header, .footer { display: none !important; }';
        cal.contentDocument.head.appendChild(st);
    } catch {}
});

/* 7. CHỈNH SỬA HỒ SƠ (KHÔNG SỬA EMAIL) & PHONG CÁCH YÊU THÍCH */
function toggleEdit(open) {
    if (open) showTab('info');
    $('infoView').hidden = open;
    $('infoForm').hidden = !open;
    $('inlineEditBtn').hidden = open;
    if (open) $('eName').focus();
}
$('sideEditBtn').onclick = () => toggleEdit(true);
$('inlineEditBtn').onclick = () => toggleEdit(true);
$('cancelEditBtn').onclick = () => { renderAll(); toggleEdit(false); };

$('infoForm').onsubmit = e => {
    e.preventDefault();
    const newName = $('eName').value.trim();
    if (newName.length < 2) return toast('Họ và tên phải có ít nhất 2 ký tự.');

    const updated = {
        ...user,
        name: newName,
        phone: $('ePhone').value.trim(),
        dob: $('eDob').value,
        gender: $('eGender').value,
        city: $('eCity').value.trim(),
        idCard: $('eIdCard').value.trim(),
        bio: $('eBio').value.trim()
    };
    const res = VivuUser.updateCurrentUser(updated);
    if (!res.ok) return toast(res.error);
    user = updated;
    renderAll();
    toggleEdit(false);
    toast('Đã lưu thông tin cá nhân!');
};

document.querySelectorAll('#styleChips .chip').forEach(btn => {
    btn.onclick = () => {
        const val = btn.dataset.style;
        const set = new Set(user.styles || []);
        if (set.has(val)) set.delete(val); else set.add(val);
        const updated = { ...user, styles: [...set] };
        const res = VivuUser.updateCurrentUser(updated);
        if (res.ok) { user = updated; renderAll(); toast('Đã cập nhật sở thích!'); }
    };
});

/* 8. ĐỔI MẬT KHẨU TRỰC TIẾP TRÊN CỘT PHẢI */
$('resetPassBtn').onclick = () => {
    $('passForm').reset();
    $('passErr').textContent = '';
    $('passErr').classList.remove('ok');
};

$('passForm').onsubmit = e => {
    e.preventDefault();
    const msgEl = $('passErr');
    const oldP = $('oldPass').value;
    const newP = $('newPass').value;
    const newP2 = $('newPass2').value;

    msgEl.classList.remove('ok');
    if (user.pass && oldP !== user.pass) return (msgEl.textContent = 'Mật khẩu hiện tại chưa chính xác.');
    if (newP.length < 8) return (msgEl.textContent = 'Mật khẩu mới phải có tối thiểu 8 ký tự.');
    if (newP !== newP2) return (msgEl.textContent = 'Xác nhận mật khẩu mới không khớp.');

    const updated = { ...user, pass: newP };
    const res = VivuUser.updateCurrentUser(updated);
    if (!res.ok) return (msgEl.textContent = res.error);

    user = updated;
    $('passForm').reset();
    msgEl.classList.add('ok');
    msgEl.textContent = 'Cập nhật mật khẩu thành công!';
};