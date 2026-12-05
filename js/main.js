const pages = {
  explore: {
    title: 'Khám phá điểm đến',
    kicker: 'CẨM NANG DU LỊCH',
    src: 'pages/explore.html'
  },

  services: {
    title: 'Dịch vụ du lịch',
    kicker: 'TOUR · KHÁCH SẠN · THUÊ XE',
    src: 'pages/service/servicepage.html'
  },

  ai: {
    title: 'Trợ lý AI',
    kicker: 'AI TRIP DESIGNER',
    src: 'pages/AI planner/AI.html'
  },

  calendar: {
    title: 'Lịch của tôi',
    kicker: 'QUẢN LÝ HÀNH TRÌNH',
    src: 'pages/account/mycalendar/mycalendar.html'
  },

  account: {
    title: 'Tài khoản',
    kicker: 'HỒ SƠ · ĐẶT CHỖ · HỖ TRỢ',
    src: 'pages/account/login.html'
  },

  guide: {
    title: 'Hướng dẫn đặt vé',
    kicker: 'HƯỚNG DẪN SỬ DỤNG DỊCH VỤ',
    src: 'pages/booking-guide.html'
  },

  cancellation: {
    title: 'Quy định hoàn/hủy',
    kicker: 'ĐIỀU KIỆN ĐỔI, HỦY & HOÀN TIỀN',
    src: 'pages/cancellation-policy.html'
  },

  faq: {
    title: 'Câu hỏi thường gặp',
    kicker: 'GIẢI ĐÁP VỀ DỊCH VỤ VIVUGO',
    src: 'pages/faq.html'
  },

  privacy: {
    title: 'Chính sách bảo mật',
    kicker: 'QUYỀN RIÊNG TƯ & DỮ LIỆU CÁ NHÂN',
    src: 'pages/privacy-policy.html'
  }
};

const frame = document.querySelector('#module');
const nav = document.querySelector('#nav');
const menu = document.querySelector('#menu');
const buttons = [...document.querySelectorAll('[data-page]')];

if (!frame) {
  throw new Error('Không tìm thấy iframe #module');
}

// Cập nhật tiêu đề nếu HTML có khai báo hai ID này
function updateModuleInfo(page) {
  const title = document.querySelector('#module-title');
  const kicker = document.querySelector('#module-kicker');

  if (title) title.textContent = page.title;
  if (kicker) kicker.textContent = page.kicker;
}

// Đánh dấu menu đang hoạt động
function updateActiveMenu(name) {
  buttons.forEach(button => {
    const isActive =
      button.dataset.page === name &&
      button.classList.contains('nav-link');

    button.classList.toggle('active', isActive);
  });
}

// Đóng menu mobile
function closeMobileMenu() {
  nav?.classList.remove('open');
  menu?.setAttribute('aria-expanded', 'false');
  if (menu) {
    menu.setAttribute('aria-label', 'Mở menu');
    menu.textContent = '☰';
  }
}

// Để trang ngoài là nơi cuộn duy nhất, iframe tự cao theo nội dung module.
function autoResizeIframe() {
  let resizeObserver;
  let popupObserver;
  let popupWasOpen = false;
  const shellHeader = document.querySelector('.site-header');
  const shellFooter = document.querySelector('.footer');
  const headerDisplay = shellHeader?.style.display ?? '';
  const footerDisplay = shellFooter?.style.display ?? '';

  const updateVisibleModalArea = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc?.documentElement) return;

      const rect = frame.getBoundingClientRect();
      const visibleTop = Math.max(0, -rect.top);
      const visibleBottom = Math.min(rect.height, window.innerHeight - rect.top);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);

      doc.documentElement.style.setProperty('--outer-visible-top', `${visibleTop}px`);
      doc.documentElement.style.setProperty('--outer-visible-height', `${visibleHeight}px`);
    } catch (error) {
      console.warn('Không thể cập nhật vị trí hộp thoại:', error);
    }
  };

  const update = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc?.body || !doc.documentElement) return;

      const body = doc.body;
      const root = doc.documentElement;
      // root.scrollHeight luôn >= chiều cao hiện tại của iframe nên không bao giờ co lại được.
      // Vì vậy chỉ đo theo nội dung thật; riêng lúc đang mở hộp thoại (nằm absolute) mới tính thêm scrollHeight.
      const popupOpen = Boolean(doc.querySelector('.modal-overlay.is-open, dialog[open]'));
      const contentHeight = Math.max(
        body.scrollHeight,
        body.offsetHeight,
        root.offsetHeight
      );
      const height = popupOpen
        ? Math.max(contentHeight, root.scrollHeight)
        : contentHeight;

      frame.style.height = `${height}px`;
      updateVisibleModalArea();
    } catch (error) {
      console.warn('Không thể tự động điều chỉnh iframe:', error);
    }
  };

  const syncPopupChrome = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc) return;

      const popupIsOpen = Boolean(
        doc.querySelector('.modal-overlay.is-open, dialog[open]')
      );
      if (popupIsOpen === popupWasOpen) return;

      popupWasOpen = popupIsOpen;
      if (shellHeader) shellHeader.style.display = popupIsOpen ? 'none' : headerDisplay;
      if (shellFooter) shellFooter.style.display = popupIsOpen ? 'none' : footerDisplay;

      requestAnimationFrame(updateVisibleModalArea);
    } catch (error) {
      console.warn('Không thể đồng bộ header/footer với hộp thoại:', error);
    }
  };

  const handleLoad = () => {
    try {
      const doc = frame.contentDocument;
      if (!doc?.documentElement || !doc.body) return;

      // Cuộn ở trang chính; module trong iframe không có thanh cuộn riêng.
      frame.setAttribute('scrolling', 'no');
      doc.documentElement.style.overflowY = 'hidden';
      doc.body.style.overflowY = 'hidden';

      // Bỏ chiều cao của module trước để trang ngắn (như AI) đo lại được.
      frame.style.height = '1px';
      resizeObserver?.disconnect();
      popupObserver?.disconnect();
      resizeObserver = new ResizeObserver(update);
      resizeObserver.observe(doc.documentElement);
      resizeObserver.observe(doc.body);
      popupObserver = new MutationObserver(syncPopupChrome);
      popupObserver.observe(doc.body, {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['class', 'open', 'hidden']
      });

      if (!doc.querySelector('#outer-modal-viewport-style')) {
        const style = doc.createElement('style');
        style.id = 'outer-modal-viewport-style';
        style.textContent = `
          .modal-overlay {
            position: absolute !important;
            top: var(--outer-visible-top, 0px) !important;
            right: 0 !important;
            bottom: auto !important;
            left: 0 !important;
            height: var(--outer-visible-height, 100vh) !important;
            min-height: var(--outer-visible-height, 100vh) !important;
          }
          .booking-modal,
          .success-modal {
            max-height: calc(var(--outer-visible-height, 100vh) - 40px) !important;
          }
        `;
        doc.head.append(style);
      }

      doc.querySelectorAll('img').forEach(img => {
        if (!img.complete) {
          img.addEventListener('load', update, { once: true });
          img.addEventListener('error', update, { once: true });
}
      });

      doc.fonts?.ready.then(update).catch(() => {});
      update();
      syncPopupChrome();
    } catch (error) {
      console.warn('Không thể tự động điều chỉnh iframe:', error);
    }
  };

  frame.addEventListener('load', handleLoad);
  window.addEventListener('resize', update);
  window.addEventListener('scroll', updateVisibleModalArea, { passive: true });

  if (frame.contentDocument?.readyState === 'complete') handleLoad();
}

autoResizeIframe();

// Điều hướng module chính
function openPage(name, auth = '', saveHistory = true, section = '') {
  const page = pages[name];

  if (!page) {
    console.warn('Không tìm thấy module:', name);
    return;
  }

  // Các trang trợ giúp/chính sách được mở từ footer nên luôn bắt đầu ở đầu trang.
  if (['guide', 'cancellation', 'faq', 'privacy'].includes(name)) {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }

  frame.src = page.src + (section ? '#' + section : auth ? '#' + auth : '');

  updateModuleInfo(page);
  updateActiveMenu(name);
  closeMobileMenu();

  if (saveHistory) {
    history.pushState(
      { page: name, auth, section },
      '',
      '#' + name + (section ? '-' + section : auth ? '-' + auth : '')
    );
  }
}

// Điều hướng dịch vụ con
function openService(filename) {
  const page = pages.services;

  if (!page) return;

  const serviceFiles = [
    'hotel.html',
    'tour.html',
    'CarRent.html',
    'transportation.html'
  ];

  if (!serviceFiles.includes(filename)) {
    console.warn('Tên dịch vụ không hợp lệ:', filename);
    return;
  }

  frame.src = page.src.replace('servicepage.html', filename);

  updateModuleInfo(page);
  updateActiveMenu('services');
  closeMobileMenu();

  history.pushState(
    { page: 'services', service: filename },
    '',
    '#services'
  );
}

// Click menu chính
buttons.forEach(button => {
  button.addEventListener('click', event => {
    event.preventDefault();

    const name = button.dataset.page;
    const auth = button.dataset.auth || '';

    openPage(name, auth);
  });
});

// Click dropdown dịch vụ
document.querySelectorAll('[data-service]').forEach(button => {
  button.addEventListener('click', () => {
    openService(button.dataset.service);
  });
});

// Menu mobile
menu?.addEventListener('click', () => {
  const opened = nav.classList.toggle('open');

  menu.setAttribute('aria-expanded', String(opened));
  menu.setAttribute('aria-label', opened ? 'Đóng menu' : 'Mở menu');
  menu.textContent = opened ? '×' : '☰';
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') closeMobileMenu();
});

// Khôi phục trang khi bấm Back / Forward
window.addEventListener('popstate', event => {
  const state = event.state;

  if (state?.service) {
    openServiceFromHistory(state.service);
    return;
  }

  if (state?.page && pages[state.page]) {
    openPage(state.page, state.auth || '', false, state.section || '');
    return;
  }

  const hash = location.hash.slice(1);
  const name = hash.split('-')[0];

  if (pages[name]) {
    const auth = location.hash.includes('-login')
      ? 'login'
      : location.hash.includes('-register')
        ? 'register'
        : '';

    const section = name === 'help' ? hash.slice('help-'.length) : '';
    openPage(name, auth, false, section);
  }
});

// Khôi phục trang dịch vụ từ lịch sử
function openServiceFromHistory(filename) {
  const page = pages.services;

  frame.src = page.src.replace('servicepage.html', filename);

  updateModuleInfo(page);
  updateActiveMenu('services');
  closeMobileMenu();
}

// Khởi tạo module ban đầu
function initializeApp() {
  const hash = location.hash.slice(1);
  const name = hash.split('-')[0];

  const auth = hash.includes('-login')
    ? 'login'
    : hash.includes('-register')
      ? 'register'
      : '';

  if (pages[name]) {
    const section = name === 'help' ? hash.slice('help-'.length) : '';
    openPage(name, auth, false, section);
  } else {
    let signedIn = false;
    let hasSeenMobileAuthLanding = false;
    try {
      signedIn = Boolean(JSON.parse(
        localStorage.getItem('vg_user') || sessionStorage.getItem('vg_user') || 'null'
      ));
      hasSeenMobileAuthLanding = sessionStorage.getItem('vg_mobile_auth_landing') === '1';
    } catch (error) {
      console.warn('Không đọc được trạng thái đăng nhập:', error);
    }

    const isMobile = window.matchMedia('(max-width: 768px)').matches;
    const showMobileAuthLanding = isMobile && !signedIn && !hasSeenMobileAuthLanding;
    if (showMobileAuthLanding) {
      try { sessionStorage.setItem('vg_mobile_auth_landing', '1'); } catch {}
    }
    openPage(showMobileAuthLanding ? 'account' : 'services', '', false);
  }
}

initializeApp();
