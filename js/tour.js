/* ==========================================================================
   MỤC LỤC JS TRANG TOUR (tour.js)
   1. Tiện ích dùng chung (Helper) & Biến trạng thái toàn cục
   2. Nạp dữ liệu từ data/tour.json
   3. Khởi tạo bộ lọc (Địa điểm, Loại hình) & Gắn sự kiện tương tác
   4. Hàm lọc & sắp xếp danh sách tour
   5. Render lưới thẻ tour ra giao diện
   6. Popup Xem chi tiết tour (5 ảnh + 4 tab thông tin)
   7. Popup Đặt tour trực tuyến & Xử lý lưu đơn đặt chỗ
   ========================================================================== */

(function () {
  /* ------------------------------------------------------------------------
     1. TIỆN ÍCH DÙNG CHUNG & BIẾN TRẠNG THÁI
     ------------------------------------------------------------------------ */
  const $ = id => document.getElementById(id);
  const money = n => (n ? n.toLocaleString('vi-VN') + 'đ' : '0đ');
  const dateVN = s => (s ? s.split('-').reverse().join('/') : '');
  const norm = s => (s ? String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/g, 'd').toLowerCase().trim() : '');
  const openModal = id => $(id)?.classList.add('is-open');
  const closeModal = id => $(id)?.classList.remove('is-open');
  const fixImgPath = path => (path ? path.replace('/images/tours/', '/tours/') : '');

  const getTodayISO = () => {
    if (window.VGBookings && typeof VGBookings.todayISO === 'function') {
      return VGBookings.todayISO();
    }
    const now = new Date();
    return [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0')
    ].join('-');
  };

  // Danh sách địa điểm ưu tiên hiển thị trên bộ lọc
  const PRESET_CITIES = [
    'Hà Nội', 'Vịnh Hạ Long', 'Ninh Bình', 'Sa Pa',
    'Đà Nẵng', 'Hội An', 'Huế', 'Đà Lạt', 'Nha Trang', 'Phú Quốc', 'TP.HCM'
  ];

  let DATA = { tours: [], promoCodes: [], policy: '' };
  let current = null; // Lưu tour đang được chọn để xem chi tiết hoặc đặt vé

  /* ------------------------------------------------------------------------
     2. NẠP DỮ LIỆU TỪ JSON
     ------------------------------------------------------------------------ */
  document.addEventListener('DOMContentLoaded', () => {
    if (!$('tourGrid')) return;

    fetch('../../data/tour.json')
      .then(r => {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(d => {
        DATA = {
          tours: d.tours || d.Tours || [],
          promoCodes: d.promoCodes || [],
          policy: d.policy || ''
        };
        init();
      })
      .catch(err => {
        console.error('Lỗi nạp dữ liệu tour.json:', err);
        $('tourGrid').innerHTML = `
          <div class="empty-message">
            <i class="fa-solid fa-circle-exclamation"></i>
            <strong>Không tải được dữ liệu tour</strong>
            <span>Vui lòng mở dự án bằng Live Server hoặc Localhost.</span>
          </div>`;
      });
  });

  /* ------------------------------------------------------------------------
     3. KHỞI TẠO BỘ LỌC & GẮN SỰ KIỆN TƯƠNG TÁC
     ------------------------------------------------------------------------ */
  const getTourTypes = tour => {
    const arr = Array.isArray(tour.types) ? [...tour.types] : [];
    if (tour.type && !arr.includes(tour.type)) arr.push(tour.type);
    return arr.map(x => String(x).trim()).filter(Boolean);
  };

  const matchCity = (tour, city) => {
    if (!city || city === 'all') return true;
    const haystack = norm([tour.city, tour.to, tour.from, tour.name].filter(Boolean).join(' '));
    return haystack.includes(norm(city));
  };

  const matchType = (tour, type) => {
    if (!type || type === 'all') return true;
    return getTourTypes(tour).some(tp => norm(tp) === norm(type));
  };

  function updateSelectHighlight() {
    ['citySelect', 'categorySelect'].forEach(id => {
      const el = $(id);
      el?.parentElement?.classList.toggle('has-value', el.value !== 'all');
    });
  }

  function resetAllFilters() {
    if ($('keyword')) $('keyword').value = '';
    if ($('citySelect')) $('citySelect').value = 'all';
    if ($('categorySelect')) $('categorySelect').value = 'all';
    if ($('fSort')) $('fSort').value = 'popular';
    updateSelectHighlight();
    render();
  }

  function init() {
    const T = DATA.tours;

    // 3.1. Đổ dữ liệu dropdown Địa điểm (chỉ giữ địa điểm có tour)
    if ($('citySelect')) {
      const dataCities = T.map(t => (t.city || '').trim()).filter(Boolean);
      const validCities = [...new Set([...PRESET_CITIES, ...dataCities])]
        .filter(c => T.some(t => matchCity(t, c)));

      $('citySelect').innerHTML =
        '<option value="all">Tất cả địa điểm</option>' +
        validCities.map(c => `<option value="${c}">${c}</option>`).join('');

      $('citySelect').addEventListener('change', () => {
        updateSelectHighlight();
        render();
      });
    }

    // 3.2. Đổ dữ liệu dropdown Loại hình (chỉ giữ loại hình có tour)
    if ($('categorySelect')) {
      const validTypes = [...new Set(T.flatMap(getTourTypes))];

      $('categorySelect').innerHTML =
        '<option value="all">Tất cả loại hình</option>' +
        validTypes.map(tp => `<option value="${tp}">${tp}</option>`).join('');

      $('categorySelect').addEventListener('change', () => {
        updateSelectHighlight();
        render();
      });
    }

    // 3.3. Sự kiện tìm kiếm, nhập từ khóa, sắp xếp & xoá lọc
    $('fSort')?.addEventListener('change', render);
    $('keyword')?.addEventListener('input', render);
    $('keyword')?.addEventListener('search', render);
    $('searchForm')?.addEventListener('submit', e => { e.preventDefault(); render(); });
    if ($('searchBtn')) $('searchBtn').onclick = render;
    if ($('resetBtn')) $('resetBtn').onclick = resetAllFilters;

    // 3.4. Ủy quyền sự kiện click trên lưới thẻ tour
    $('tourGrid').addEventListener('click', e => {
      if (e.target.closest('[data-reset-empty]')) return resetAllFilters();

      const btnBook = e.target.closest('.btn-book');
      if (btnBook) {
        e.stopPropagation();
        current = DATA.tours.find(x => x.id === +btnBook.dataset.id);
        if (current) openBooking();
        return;
      }

      const btnDetail = e.target.closest('.btn-detail');
      if (btnDetail) {
        e.stopPropagation();
        return openDetail(+btnDetail.dataset.id);
      }

      const card = e.target.closest('.tour-card');
      if (card) openDetail(+card.dataset.id);
    });

    // 3.5. Đóng modal khi bấm nút × hoặc click ra vùng nền tối
    if ($('closeBookingModal')) $('closeBookingModal').onclick = () => closeModal('bookingModalOverlay');
    if ($('closeSuccessModal')) $('closeSuccessModal').onclick = () => closeModal('successModalOverlay');
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', e => {
        if (e.target === overlay) overlay.classList.remove('is-open');
      });
    });

    // 3.6. Sự kiện ô chọn ngày khởi hành (giống trang Khách sạn: click cả ô là bung lịch)
    const depInput = $('departureDate');
    if (depInput) {
      depInput.min = getTodayISO();
      depInput.addEventListener('click', function () {
        if (typeof this.showPicker === 'function') {
          try { this.showPicker(); } catch (err) {}
        }
      });
    }

    // 3.7. Sự kiện form đặt tour & nút chuyển sang "Lịch của tôi"
    $('ticketQty')?.addEventListener('input', calc);
    $('bookingForm')?.addEventListener('submit', submitBooking);
    if ($('goToMyTrips') && window.VGBookings) {
      $('goToMyTrips').onclick = () => VGBookings.goToCalendar();
    }

    // Render lần đầu & tự mở chi tiết nếu URL có ?detail=ID
    render();
    const detailId = Number(new URLSearchParams(window.location.search).get('detail'));
    if (detailId) openDetail(detailId);
  }

  /* ------------------------------------------------------------------------
     4. LỌC & SẮP XẾP DANH SÁCH TOUR
     ------------------------------------------------------------------------ */
  function filtered() {
    const selectedCity = $('citySelect')?.value || 'all';
    const selectedType = $('categorySelect')?.value || 'all';
    const kw = norm($('keyword')?.value.trim() || '');
    const tokens = kw ? kw.split(/\s+/).filter(Boolean) : [];

    const list = DATA.tours.filter(t => {
      if (!matchCity(t, selectedCity)) return false;
      if (!matchType(t, selectedType)) return false;
      if (!tokens.length) return true;

      const searchable = norm([
        t.code, t.name, t.city, t.from, t.to,
        t.type, ...(t.types || []), ...(t.keywords || []), t.description
      ].filter(Boolean).join(' '));

      return tokens.every(tok => searchable.includes(tok));
    });

    const sortRules = {
      popular: (a, b) => (b.booked || 0) - (a.booked || 0),
      az: (a, b) => a.name.localeCompare(b.name, 'vi'),
      priceAsc: (a, b) => a.price - b.price,
      priceDesc: (a, b) => b.price - a.price,
      rating: (a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviews || 0) - (a.reviews || 0),
      soon: (a, b) => {
        const dA = a.departures?.[0]?.date || '9999-12-31';
        const dB = b.departures?.[0]?.date || '9999-12-31';
        return dA.localeCompare(dB);
      }
    };

    const sortVal = $('fSort')?.value || 'popular';
    return list.sort(sortRules[sortVal] || sortRules.popular);
  }

  /* ------------------------------------------------------------------------
     5. RENDER LƯỚI THẺ TOUR RA GIAO DIỆN
     ------------------------------------------------------------------------ */
  const media = (t, i, label) => `
    <div class="image-box" data-label="${label}">
      ${t.images?.[i] ? `<img src="${fixImgPath(t.images[i])}" alt="${t.name}" loading="lazy">` : ''}
    </div>`;

  function render() {
    const list = filtered();
    if ($('resultCount')) $('resultCount').textContent = `Tìm thấy ${list.length} tour phù hợp`;

    $('tourGrid').innerHTML = list.length ? list.map(t => {
      const keywords = (t.keywords || []).slice(0, 4).map(k => `<span class="tag">${k}</span>`).join('');

      return `
        <article class="tour-card" data-id="${t.id}">
          <div class="tour-media">
            <div class="tour-rating">
              ★ ${t.rating} <span>/5 · ${(t.booked || 0).toLocaleString('vi-VN')} lượt đặt</span>
            </div>
            ${media(t, 0, 'Ảnh tour')}
          </div>

          <div class="tour-body">
            <div class="tour-type-badge">${t.type || 'Tour'}</div>
            <h3 class="tour-name">${t.name}</h3>
            <div class="tour-route">${t.from} → ${t.to} · ${t.duration ? t.duration.split(' (')[0] : ''}</div>
            <p class="tour-desc">${t.description || ''}</p>
            <div class="tag-list">${keywords}</div>

            <div class="tour-foot">
              <div class="price-box">
                <span class="price-label">Giá từ</span>
                ${t.discount ? `
                  <div class="price-old-row">
                    <span class="price-old">${money(t.priceOriginal)}</span>
                    <span class="discount-badge">-${t.discount}%</span>
                  </div>` : ''}
                <span class="price-value">${money(t.price)}<span>/khách</span></span>
              </div>

              <div class="card-actions">
                <button type="button" class="btn-detail" data-id="${t.id}">Xem chi tiết</button>
                <button type="button" class="btn-book" data-id="${t.id}">Đặt tour ngay</button>
              </div>
            </div>
          </div>
        </article>`;
    }).join('') : `
      <div class="empty-message">
        <i class="fa-solid fa-magnifying-glass" aria-hidden="true"></i>
        <strong>Không tìm thấy tour</strong>
        <span>Không có tour nào khớp với từ khóa hoặc bộ lọc bạn đã chọn.</span>
        <button type="button" class="btn-primary btn-sm" data-reset-empty>Xem tất cả tour</button>
      </div>`;
  }

  /* ------------------------------------------------------------------------
     6. POPUP XEM CHI TIẾT TOUR (5 ẢNH + 4 TAB THÔNG TIN)
     ------------------------------------------------------------------------ */
  function openDetail(id) {
    const t = current = DATA.tours.find(x => x.id === id);
    if (!t) return;

    const toList = arr => (arr || []).map(x => `<li>${x}</li>`).join('');
    const timelineHTML = (t.itinerary || [])
      .map(s => `<li><span class="t-time">${s.time}</span><div>${s.title}${s.desc ? `<span class="t-desc">${s.desc}</span>` : ''}</div></li>`)
      .join('');
    const priceRows = [1, 2, 4, 6]
      .map(n => `<tr><td>${n} khách</td><td>${money(t.price)}</td><td><strong>${money(t.price * n)}</strong></td></tr>`)
      .join('');

    const modal = $('detailModal');
    modal.innerHTML = `
      <button type="button" class="modal-close" data-x aria-label="Đóng">
        <i class="fa-solid fa-xmark" aria-hidden="true"></i>
      </button>

      <div class="detail-header">
        <h2>${t.name}</h2>
        <p class="detail-route">${t.from} → ${t.to} · ${t.duration}</p>
        <div class="tour-gallery">
          ${[0, 1, 2, 3, 4].map(i => media(t, i, i ? 'Ảnh ' + (i + 1) : 'Ảnh chính')).join('')}
        </div>
        ${t.description ? `<p class="detail-desc">${t.description}</p>` : ''}
      </div>

      <div class="tour-specs">
        <div><span class="spec-label">Đánh giá</span><span class="spec-value">★ ${t.rating} (${t.reviews.toLocaleString('vi-VN')})</span></div>
        <div><span class="spec-label">Thời lượng</span><span class="spec-value">${t.duration}</span></div>
        <div><span class="spec-label">Khởi hành từ</span><span class="spec-value">${t.from}</span></div>
      </div>

      <div class="detail-body">
        <div class="tab-list">
          ${['Lịch trình', 'Bao gồm', 'Bảng giá', 'Chính sách']
            .map((name, i) => `<button type="button" class="tab-button${i ? '' : ' is-active'}" data-tab="${i}">${name}</button>`)
            .join('')}
        </div>

        <div class="tab-content is-active">
          <h4>Điểm nổi bật</h4>
          <ul class="amenity-list">${toList(t.highlights)}</ul>
          <h4>Lịch trình chi tiết</h4>
          <ul class="timeline">${timelineHTML}</ul>
          ${t.itineraryNote ? `<p style="margin-top:8px;color:#6B7280;font-size:13px">${t.itineraryNote}</p>` : ''}
        </div>

        <div class="tab-content">
          <h4>Dịch vụ bao gồm</h4>
          <ul class="amenity-list">${toList(t.includes)}</ul>
          <h4>Không bao gồm</h4>
          <ul class="amenity-list">${toList(t.excludes)}</ul>
          <h4>Phương tiện</h4>
          <ul class="amenity-list">${toList(t.vehicle)}</ul>
          <h4>Tập trung / đón khách</h4>
          <p>${t.pickup || ''}</p>
        </div>

        <div class="tab-content">
          <table class="amenity-table">
            <thead><tr><th>Số lượng</th><th>Đơn giá</th><th>Tổng thanh toán</th></tr></thead>
            <tbody>${priceRows}</tbody>
          </table>
          <p style="margin-top:8px;color:#6B7280;font-size:13px">Giá quy đổi ước tính, đã bao gồm thuế và phí dịch vụ.</p>
        </div>

        <div class="tab-content">
          <h4>Điều kiện &amp; chính sách hủy</h4>
          <p>${DATA.policy}</p>
          <h4>Lưu ý trước khi đặt</h4>
          <ul class="amenity-list">${toList(t.notes)}</ul>
        </div>

        <div class="detail-foot">
          <div class="price-box">
            <span class="price-label">Giá từ</span>
            <span class="price-value">${money(t.price)}<span>/khách</span></span>
          </div>
          <button type="button" class="btn-primary" data-book>Đặt tour ngay</button>
        </div>
      </div>`;

    // Gắn sự kiện nút đóng, nút đặt tour & chuyển tab bên trong modal
    modal.querySelector('[data-x]').onclick = () => closeModal('detailModalOverlay');
    modal.querySelectorAll('[data-book]').forEach(btn => btn.onclick = openBooking);
    modal.querySelectorAll('.tab-button').forEach(btn => {
      btn.onclick = () => {
        modal.querySelectorAll('.tab-button').forEach(x => x.classList.toggle('is-active', x === btn));
        modal.querySelectorAll('.tab-content').forEach((panel, i) => panel.classList.toggle('is-active', i === +btn.dataset.tab));
      };
    });

    modal.scrollTop = 0;
    openModal('detailModalOverlay');
  }

  /* ------------------------------------------------------------------------
     7. POPUP ĐẶT TOUR TRỰC TUYẾN & XỬ LÝ LƯU ĐƠN
     ------------------------------------------------------------------------ */
  function openBooking() {
    const t = current;
    if (!t) return;
    if (window.VGBookings && !VGBookings.requireLogin()) return;

    $('bookingTourName').textContent = t.name;
    $('bookingRoute').textContent = `${t.from} → ${t.to}`;
    $('bookingMeta').textContent = `Thời lượng: ${t.duration}`;
    $('bookingPrice').innerHTML = `${money(t.price)}<small>/khách</small>`;

    $('bookingForm').reset();

    // Thiết lập ngày khởi hành mặc định giống trang Khách sạn (chặn ngày quá khứ)
    const today = getTodayISO();
    const upcomingDep = (t.departures || []).find(item => item.date >= today);
    const depInput = $('departureDate');
    if (depInput) {
      depInput.min = today;
      depInput.value = upcomingDep ? upcomingDep.date : today;
    }

    window.VGBookings?.prefill({ name: 'renterName', phone: 'renterPhone', email: 'renterEmail' });
    calc();
    openModal('bookingModalOverlay');
  }

  function calc() {
    if (!current) return 0;
    const q = Math.max(1, +$('ticketQty').value || 1);
    const sub = current.price * q;
    $('sumBase').textContent = money(sub);
    $('totalLabel').textContent = `Tổng tiền (${q} vé)`;
    $('totalAmount').textContent = money(sub);
    return sub;
  }

  function submitBooking(e) {
    e.preventDefault();
    if (window.VGBookings && !VGBookings.requireLogin()) return;

    const today = getTodayISO();
    const chosenDate = $('departureDate')?.value || '';
    if (!chosenDate) return alert('Vui lòng chọn ngày khởi hành.');
    if (chosenDate < today) return alert('Ngày khởi hành không được ở trong quá khứ.');

    // Lấy giờ khởi hành từ lịch mẫu (nếu có) hoặc mặc định 07:30
    const matchedDep = (current.departures || []).find(item => item.date === chosenDate) || current.departures?.[0];
    const startTime = matchedDep?.time || '07:30';
    const endTime = matchedDep?.endTime || '';

    const q = +$('ticketQty').value;
    if (!Number.isInteger(q) || q < 1) return alert('Số lượng vé tối thiểu là 1.');
    if (matchedDep?.date === chosenDate && matchedDep?.slots && q > matchedDep.slots) {
      return alert(`Lịch khởi hành ngày này chỉ còn ${matchedDep.slots} chỗ.`);
    }

    const name = $('renterName').value.trim();
    const phone = $('renterPhone').value.trim();
    const email = $('renterEmail').value.trim();
    const validPhone = window.VGBookings ? VGBookings.isPhone(phone) : /^0\d{9}$/.test(phone.replace(/\s+/g, ''));
    const validEmail = window.VGBookings ? VGBookings.isEmail(email) : /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

    if (name.length < 2) return alert('Vui lòng nhập họ và tên.');
    if (!validPhone) return alert('Số điện thoại chưa đúng (10 số, bắt đầu bằng 0).');
    if (!validEmail) return alert('Email chưa đúng định dạng.');

    const total = calc();
    let orderId = 'TOUR-' + Date.now().toString().slice(-6);

    if (window.VGBookings) {
      const days = VGBookings.tourDayCount(current);
      const cover = current.images?.[0];
      const saved = VGBookings.save({
        id: VGBookings.newCode('TOUR'),
        type: 'tour',
        title: current.name,
        subtitle: `${current.from} → ${current.to} · ${current.duration}`,
        place: current.city, from: current.from, to: current.to,
        startDate: chosenDate, endDate: VGBookings.addDaysISO(chosenDate, days - 1),
        startTime, endTime,
        refId: current.id, quantity: q,
        image: cover ? cover.replace(/^(\.\.\/)+/, '') : '',
        contact: { name, phone, email },
        details: [
          { label: 'Mã tour', value: current.code },
          { label: 'Số vé', value: String(q) },
          { label: 'Thời lượng', value: current.duration }
        ],
        payment: {
          method: $('payMethod').value,
          total,
          lines: [{ label: `Tour × ${q} vé (${money(current.price)}/khách)`, amount: total }]
        },
        note: $('renterNote').value
      });

      if (!saved.ok) return alert(saved.error);
      orderId = saved.id;
      VGBookings.showSaved($('savedNote'), saved);
    }

    $('orderCode').textContent = orderId;
    $('infoName').textContent = name;
    $('infoEmail').textContent = email;
    $('infoService').textContent = current.name;
    $('infoDate').textContent = `${dateVN(chosenDate)} · ${startTime}`;
    $('infoTotal').textContent = money(total);
    $('infoPay').textContent = $('payMethod').value;

    closeModal('bookingModalOverlay');
    closeModal('detailModalOverlay');
    openModal('successModalOverlay');
    render();
  }
})();