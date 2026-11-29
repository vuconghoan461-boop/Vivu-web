(function () {
  "use strict";

  /* ==========================================================================
     1. CẤU HÌNH ĐƯỜNG DẪN & HẰNG SỐ
     ========================================================================== */
  var DATA_URL = "../data/explore.json";      // File dữ liệu JSON
  var IMG_BASE = "../assets/explore/";        // Thư mục chứa ảnh bài viết
  var TOUR_URL = "./service/tour.html";       // Đường dẫn trang Tour
  var REVIEW_KEY = "vivugo_kpdd_reviews";     // Key lưu đánh giá LocalStorage
  var PAGE_SIZE = 9;                          // Số lượng bài viết mỗi trang
  var FEATURED_MAX = 3;                       // Số bài viết nổi bật
  var ROUTE = "#bai-viet/";                   // Tiền tố Hash URL

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  /* ==========================================================================
     2. HÀM TIỆN ÍCH
     ========================================================================== */
  function $(id) { return document.getElementById(id); }

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function fold(s) {
    return String(s || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase();
  }

  function fmt(n) { return Number(n || 0).toLocaleString("vi-VN") + "đ"; }
  function rate(n) { return n ? Number(n).toFixed(1).replace(".", ",") : "5,0"; }

  function avatar(name, large) {
    var w = String(name || "?").trim().split(/\s+/);
    var ini = (w.length > 1 ? w[w.length - 2][0] + w[w.length - 1][0] : w[0][0]).toUpperCase();
    var h = 0;
    for (var i = 0; i < (name || "").length; i++) h = (h * 31 + name.charCodeAt(i)) % 4;
    return '<span class="kp-avatar' + (large ? " kp-avatar--lg" : "") + '" data-tone="' + h + '" aria-hidden="true">' + esc(ini) + "</span>";
  }

  /* ==========================================================================
     3. TRẠNG THÁI (STATE)
     ========================================================================== */
  var articles = [];
  var state = { q: "", shown: PAGE_SIZE };
  var listScroll = 0;
  var toastTimer = null;

  /* ==========================================================================
     4. POPUP NHÚNG TRANG TOUR (HIỆN NGAY TẠI VỊ TRÍ ĐANG XEM)
     ========================================================================== */
  function resolveAbsoluteUrl(relUrl) {
    var a = document.createElement("a");
    a.href = relUrl;
    return a.href;
  }

  function getViewportInfo() {
    try {
      if (window.top && window.top !== window && window.frameElement) {
        var topWin = window.top;
        var frameRect = window.frameElement.getBoundingClientRect();
        // Khoảng cách từ đỉnh iframe đến mép trên màn hình nhìn thấy thực tế
        var visibleTop = Math.max(0, -frameRect.top);
        var visibleHeight = topWin.innerHeight || document.documentElement.clientHeight || 700;
        return { top: visibleTop, height: visibleHeight };
      }
    } catch (e) {}
    return {
      top: window.pageYOffset || document.documentElement.scrollTop || 0,
      height: window.innerHeight || document.documentElement.clientHeight || 700
    };
  }

  function openTourPopup(tourUrl) {
    var overlay = $("kpTourPopupOverlay");
    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "kpTourPopupOverlay";
      overlay.style.cssText = "position:absolute;top:0;left:0;width:100%;height:100%;z-index:99999;background:rgba(15,23,42,.55);display:none;";
      overlay.innerHTML = '<iframe id="kpTourIframe" title="Chi tiết và đặt tour" style="position:absolute;left:0;width:100%;border:0;display:block;background:transparent;" allowtransparency="true"></iframe>';
      document.body.appendChild(overlay);
    }

    var vp = getViewportInfo();
    var iframe = $("kpTourIframe");

    // Đặt chiều cao overlay phủ kín toàn trang và đặt iframe nằm đúng khung nhìn hiện tại
    overlay.style.height = Math.max(document.documentElement.scrollHeight, document.body.scrollHeight, vp.top + vp.height) + "px";
    iframe.style.top = vp.top + "px";
    iframe.style.height = vp.height + "px";
    overlay.style.display = "block";

    iframe.onload = function () {
      try {
        var win = iframe.contentWindow;
        var doc = iframe.contentDocument || win.document;
        if (!doc || !doc.head) return;

        // Ẩn nền trang Tour và căn hộp thoại ngay đầu khung nhìn hiện tại
        var st = doc.createElement("style");
        st.textContent =
          "html,body{margin:0!important;padding:0!important;width:100%!important;height:100%!important;background:transparent!important;overflow:hidden!important;}" +
          "body>*:not(.modal-overlay){display:none!important;}" +
          ".modal-overlay.is-open{position:fixed!important;inset:0!important;display:flex!important;align-items:flex-start!important;justify-content:center!important;padding:16px!important;overflow-y:auto!important;background:transparent!important;}" +
          ".modal-overlay.is-open>*{margin:0 auto!important;max-height:calc(100vh - 32px)!important;overflow-y:auto!important;}";
        doc.head.appendChild(st);

        var resetScroll = function () {
          if (win) win.scrollTo(0, 0);
          doc.querySelectorAll(".modal-overlay, #detailModal, #bookingModal, #successModal").forEach(function (el) {
            el.scrollTop = 0;
          });
        };
        resetScroll();
        setTimeout(resetScroll, 50);

        // Chuyển tới Lịch của tôi trên trang chính khi đặt xong
        var goBtn = doc.getElementById("goToMyTrips");
        if (goBtn) {
          goBtn.onclick = function () {
            closeTourPopup();
            var calUrl = resolveAbsoluteUrl("../calendar.html");
            if (window.top) window.top.location.href = calUrl;
            else window.location.href = calUrl;
          };
        }

        // Theo dõi khi đóng tất cả popup thì tự tắt overlay và trả lại bài viết
        var observer = new MutationObserver(function () {
          var openModals = doc.querySelectorAll(".modal-overlay.is-open");
          if (!openModals.length) {
            closeTourPopup();
          } else {
            resetScroll();
          }
        });

        doc.querySelectorAll(".modal-overlay").forEach(function (m) {
          observer.observe(m, { attributes: true, attributeFilter: ["class"] });
        });
      } catch (err) {
        console.error("Không thể điều khiển popup tour:", err);
      }
    };

    iframe.src = resolveAbsoluteUrl(tourUrl);
  }

  function closeTourPopup() {
    var overlay = $("kpTourPopupOverlay");
    if (!overlay || overlay.style.display === "none") return;
    overlay.style.display = "none";
    var iframe = $("kpTourIframe");
    if (iframe) {
      iframe.onload = null;
      iframe.src = "about:blank";
    }
  }

  /* ==========================================================================
     5. THẺ BÀI VIẾT & LỌC TÌM KIẾM
     ========================================================================== */
  function coverHtml(a) {
    return '<div class="kp-cover" data-region="' + esc(a.region) + '">' +
      '<div class="kp-cover__ph"><span>' + esc(a.dest) + "</span><small>" + esc(a.region) + "</small></div>" +
      '<img class="kp-img" src="' + esc(IMG_BASE + encodeURIComponent(a.image || "")) + '" alt="' + esc(a.title) + '" loading="lazy" />' +
      "</div>";
  }

  document.addEventListener("error", function (e) {
    var img = e.target;
    if (img.tagName === "IMG" && img.classList.contains("kp-img")) img.parentNode.classList.add("is-failed");
  }, true);

  function filtered() {
    var inputEl = $("kpQuery");
    var rawQ = inputEl ? inputEl.value : state.q;
    var q = fold(rawQ.trim());

    return articles.filter(function (a) {
      if (!q) return true;
      var aTypes = Array.isArray(a.types) ? a.types : [];
      var tourName = (a.tour && a.tour.name) ? a.tour.name : "";
      var hay = fold([a.title, a.dest, a.region, a.cat, a.excerpt, tourName].concat(aTypes).join(" "));
      return hay.indexOf(q) !== -1;
    }).sort(function (x, y) {
      return (y.published || "").localeCompare(x.published || "");
    });
  }

  function cardHtml(a, feature) {
    var aTypes = a.types || [];
    var tags = aTypes.slice(0, 3).map(function (t) { return '<span class="kp-tag">' + esc(t) + "</span>"; }).join("");
    var tourPrice = (a.tour && a.tour.price) ? fmt(a.tour.price) : "Liên hệ";
    var stats = calcArticleRating(a);

    return '<a class="kp-card' + (feature ? " kp-card--feature" : "") + '" data-id="' + esc(a.id) + '" href="' + ROUTE + encodeURIComponent(a.id) + '" aria-label="Đọc bài: ' + esc(a.title) + '">' +
      (feature ? '<span class="kp-card__flag">★ NỔI BẬT</span>' : "") +
      coverHtml(a) +
      '<div class="kp-card__body">' +
        '<div class="kp-card__top"><span class="kp-kicker">' + esc(a.cat) + '</span><span class="kp-rate">★ ' + rate(stats.avg) + "</span></div>" +
        "<h3>" + esc(a.title) + "</h3>" +
        '<div class="kp-loc"><span aria-hidden="true">📍</span>' + esc(a.dest) + " · " + esc(a.region) + "</div>" +
        '<p class="kp-card__ex">' + esc(a.excerpt) + "</p>" +
        (tags ? '<div class="kp-tags">' + tags + "</div>" : "") +
        '<div class="kp-byline"><span>' + esc(a.read || 5) + " phút đọc</span></div>" +
        '<div class="kp-card__foot"><span>Tour từ <b>' + tourPrice + '</b></span><span class="kp-card__go">ĐỌC BÀI VIẾT →</span></div>' +
      "</div></a>";
  }

  /* ==========================================================================
     6. RENDER DANH SÁCH BÀI VIẾT
     ========================================================================== */
  function renderList() {
    var items = filtered();
    var searching = !!(($("kpQuery") ? $("kpQuery").value : state.q).trim());

    if ($("kpEmpty")) $("kpEmpty").hidden = items.length > 0;
    if ($("kpLatest")) $("kpLatest").hidden = items.length === 0;
    if ($("kpCount")) $("kpCount").textContent = items.length + " bài viết";

    if (!items.length) {
      if ($("kpFeatured")) $("kpFeatured").hidden = true;
      if ($("kpMoreBox")) $("kpMoreBox").hidden = true;
      return;
    }

    if (!searching) {
      var feat = items.filter(function (a) { return a.featured; }).slice(0, FEATURED_MAX);

      if ($("kpFeatured")) {
        $("kpFeatured").hidden = !feat.length;
        if ($("kpFeaturedGrid")) $("kpFeaturedGrid").innerHTML = feat.map(function (a) { return cardHtml(a, true); }).join("");
      }

      if ($("kpLatestTitle")) $("kpLatestTitle").textContent = "Tất cả bài viết";
      var remainingArticles = items.filter(function (a) {
        return !feat.some(function (f) { return f.id === a.id; });
      }).sort(function (x, y) {
        return (y.published || "").localeCompare(x.published || "");
      });

      var visible = remainingArticles.slice(0, state.shown);
      if ($("kpGrid")) $("kpGrid").innerHTML = visible.map(function (a) { return cardHtml(a, false); }).join("");
      if ($("kpMoreBox")) $("kpMoreBox").hidden = remainingArticles.length <= visible.length;

    } else {
      if ($("kpFeatured")) $("kpFeatured").hidden = true;
      if ($("kpLatestTitle")) $("kpLatestTitle").textContent = "Kết quả tìm kiếm";

      var visibleSearch = items.slice(0, state.shown);
      if ($("kpGrid")) $("kpGrid").innerHTML = visibleSearch.map(function (a) { return cardHtml(a, false); }).join("");
      if ($("kpMoreBox")) $("kpMoreBox").hidden = items.length <= visibleSearch.length;
    }
  }

  function resetSearch() {
    state.q = "";
    state.shown = PAGE_SIZE;
    if ($("kpQuery")) $("kpQuery").value = "";
    renderList();
  }

  /* ==========================================================================
     7. ĐỌC CHI TIẾT BÀI VIẾT & ĐÁNH GIÁ
     ========================================================================== */
  function getReviews() {
    try { return JSON.parse(localStorage.getItem(REVIEW_KEY) || "{}"); } catch (e) { return {}; }
  }

  function calcArticleRating(a) {
    var mine = getReviews()[a.id] || [];
    var sampleReviews = a.reviews || [];
    var allReviews = mine.concat(sampleReviews);

    if (allReviews.length > 0) {
      var sum = allReviews.reduce(function (total, r) {
        return total + (Number(r.rating) || 5);
      }, 0);
      return {
        avg: Math.round((sum / allReviews.length) * 10) / 10,
        count: allReviews.length
      };
    }
    return {
      avg: Number(a.rating) || 5.0,
      count: Number(a.reviewsCount) || 0
    };
  }

  function reviewHtml(r, mine) {
    return '<div class="kp-review"><div class="kp-review__top"><div class="kp-review__who">' + avatar(r.user) +
      '<div><div class="kp-review__name"><span>' + esc(r.user) + '</span><span class="kp-sample">' + (mine ? "Mới gửi" : "Đánh giá") + "</span></div>" +
      '<div class="kp-review__meta">' + esc(r.date) + (r.tag ? " · " + esc(r.tag) : "") + "</div></div></div>" +
      '<div class="kp-review__stars">★ ' + esc(r.rating) + "/5</div></div><p>" + esc(r.comment) + "</p></div>";
  }

  function related(a) {
    return articles.filter(function (x) { return x.id !== a.id; }).map(function (x) {
      var sameTour = (x.tour && a.tour && x.tour.id === a.tour.id) ? 3 : 0;
      return { a: x, s: sameTour + (x.region === a.region ? 1 : 0) + (x.cat === a.cat ? 0.5 : 0) };
    }).sort(function (p, q) { return q.s - p.s; }).slice(0, 2).map(function (p) { return p.a; });
  }

  function jumpToTop() {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
    var topEl = $("kpMain") || $("kpRead");
    if (topEl && topEl.scrollIntoView) {
      topEl.scrollIntoView({ behavior: "auto", block: "start" });
    }
  }

  function openArticle(id) {
    var a = articles.filter(function (x) { return x.id === id; })[0];
    if (!a) return false;
    var mine = getReviews()[a.id] || [];
    var sampleReviews = a.reviews || [];
    var stats = calcArticleRating(a);
    var count = stats.count;
    var avgRating = stats.avg;
    var tourName = (a.tour && a.tour.name) || "Tour du lịch";
    var tourPrice = (a.tour && a.tour.price) ? fmt(a.tour.price) : "Liên hệ";
    var tourUnit = (a.tour && a.tour.unit) || "khách";
    var priceStr = tourPrice + "/" + esc(tourUnit);

    var rawUrl = (a.tour && a.tour.url) ? a.tour.url : "";
    if (!rawUrl && a.tour && a.tour.id) {
      rawUrl = TOUR_URL + "?detail=" + encodeURIComponent(a.tour.id);
    } else if (!rawUrl) {
      rawUrl = TOUR_URL;
    }
    rawUrl = rawUrl.replace(/([?&])id=/, "$1detail=");
    var tourLink = esc(rawUrl);

    var authorDate = (a.author && a.author.date) || a.published || "";

    var mainImageHtml = a.image
      ? '<div class="kp-section-image"><img src="' + esc(IMG_BASE + encodeURIComponent(a.image)) + '" alt="' + esc(a.title) + '" /></div>'
      : coverHtml(a);

    var body = (a.sections || []).map(function (s) {
      var imgHtml = s.image
        ? '<figure class="kp-section-image"><img src="' + esc(IMG_BASE + encodeURIComponent(s.image)) + '" alt="' + esc(s.imageCaption || s.h) + '" /><figcaption>' + esc(s.imageCaption || "") + '</figcaption></figure>'
        : "";
      return '<div class="kp-content-section"><h2>' + esc(s.h) + "</h2><p>" + esc(s.p) + "</p>" + imgHtml + '</div>';
    }).join("");

    var more = related(a);

    $("kpArticle").innerHTML =
      '<h1 class="kp-article-title">' + esc(a.title) + '</h1>' +
      '<div class="kp-byline" style="margin-bottom: 20px; font-size: 15px; display: flex; align-items: center; gap: 8px;">' +
        '<span>' + esc(authorDate) + '</span>' +
        '<span class="kp-dot">·</span>' +
        '<span id="kpTopRate" class="kp-rate" style="color: #f59e0b; font-weight: 600;">★ ' + rate(avgRating) + '</span>' +
        '<span id="kpTopCount" style="color: #6b7280; font-size: 14px;"> (' + count + ' đánh giá)</span>' +
      '</div>' +
      mainImageHtml +
      '<p class="kp-lead-plain">' + esc(a.excerpt) + "</p>" +
      '<div class="kp-body-text">' + body + "</div>" +
      '<h3>Gợi ý tour</h3>' +
      '<div class="kp-cta kp-cta--end"><div><b>Sẵn sàng cho chuyến đi này?</b><small>' + esc(tourName) + " · từ " + priceStr + "</small></div>" +
        '<a class="kp-btn kp-btn--cta" id="kpOpenTourBtn" href="' + tourLink + '">XEM TOUR &amp; ĐẶT TOUR →</a></div>' +
      '<section class="kp-reviews" id="kpReviews">' +
        '<div class="kp-reviews__head"><h2>Đánh giá</h2><button type="button" class="kp-btn kp-btn--ghost kp-btn--sm" id="kpToggleForm">+ Viết đánh giá</button></div>' +
        '<div class="kp-score"><strong id="kpScoreAvg">★ ' + rate(avgRating) + '</strong><span id="kpScoreMeta">Đánh giá từ du khách về ' + esc(a.dest) + ".<br>" + count + " lượt đánh giá.</span></div>" +
        '<form class="kp-form" id="kpReviewForm" novalidate hidden>' +
          "<h3>Gửi đánh giá cho " + esc(a.dest) + "</h3>" +
          '<div class="kp-field"><label for="kpRevName">Họ và tên</label><input id="kpRevName" type="text" maxlength="60" placeholder="VD: Nguyễn Văn A" /></div>' +
          '<div class="kp-field"><label for="kpRevStars">Số sao</label><select id="kpRevStars"><option value="5">★★★★★ — 5 sao</option><option value="4">★★★★ — 4 sao</option><option value="3">★★★ — 3 sao</option><option value="2">★★ — 2 sao</option><option value="1">★ — 1 sao</option></select></div>' +
          '<div class="kp-field"><label for="kpRevText">Cảm nhận của bạn</label><textarea id="kpRevText" rows="3" maxlength="600" placeholder="Chia sẻ kinh nghiệm chuyến đi, món ăn, chỗ ở..."></textarea></div>' +
          '<div class="kp-form__err" id="kpRevErr" role="alert"></div>' +
          '<button type="submit" class="kp-btn kp-btn--primary">Gửi đánh giá</button>' +
        "</form>" +
        '<div id="kpReviewList">' + mine.map(function (r) { return reviewHtml(r, true); }).join("") +
          sampleReviews.map(function (r) { return reviewHtml(r, false); }).join("") + "</div>" +
      "</section>" +
      (more.length ? '<section class="kp-related"><h2>Bài viết cùng chủ đề</h2><div class="kp-grid">' + more.map(function (x) { return cardHtml(x, false); }).join("") + "</div></section>" : "");

    var tourBtn = $("kpOpenTourBtn");
    if (tourBtn) {
      tourBtn.addEventListener("click", function (e) {
        e.preventDefault();
        openTourPopup(rawUrl);
      });
    }

    bindReviewForm(a);
    if ($("kpList")) $("kpList").hidden = true;
    if ($("kpRead")) $("kpRead").hidden = false;
    document.title = a.title + " | VivuGo";

    fixHeaderOffset();
    jumpToTop();
    window.requestAnimationFrame(function () {
      jumpToTop();
      window.requestAnimationFrame(jumpToTop);
    });
    setTimeout(jumpToTop, 100);
    return true;
  }

  function bindReviewForm(a) {
    var form = $("kpReviewForm");
    if ($("kpToggleForm")) {
      $("kpToggleForm").addEventListener("click", function () {
        form.hidden = !form.hidden;
        if (!form.hidden && $("kpRevName")) $("kpRevName").focus();
      });
    }
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        var name = $("kpRevName").value.trim();
        var text = $("kpRevText").value.trim();
        var bad = name.length < 2 ? "kpRevName" : text.length < 5 ? "kpRevText" : "";
        if ($("kpRevName")) $("kpRevName").classList.remove("is-invalid");
        if ($("kpRevText")) $("kpRevText").classList.remove("is-invalid");
        if (bad) {
          if ($("kpRevErr")) $("kpRevErr").textContent = bad === "kpRevName" ? "Vui lòng nhập họ tên." : "Vui lòng nhập cảm nhận của bạn.";
          if ($(bad)) { $(bad).classList.add("is-invalid"); $(bad).focus(); }
          return;
        }
        if ($("kpRevErr")) $("kpRevErr").textContent = "";
        var review = { user: name, rating: parseInt($("kpRevStars").value, 10) || 5, date: "Vừa xong", tag: "", comment: text };
        try {
          var all = getReviews();
          all[a.id] = [review].concat(all[a.id] || []);
          localStorage.setItem(REVIEW_KEY, JSON.stringify(all));
        } catch (err) {}

        var updated = calcArticleRating(a);
        if ($("kpTopRate")) $("kpTopRate").textContent = "★ " + rate(updated.avg);
        if ($("kpTopCount")) $("kpTopCount").textContent = " (" + updated.count + " đánh giá)";
        if ($("kpScoreAvg")) $("kpScoreAvg").textContent = "★ " + rate(updated.avg);
        if ($("kpScoreMeta")) $("kpScoreMeta").innerHTML = "Đánh giá từ du khách về " + esc(a.dest) + ".<br>" + updated.count + " lượt đánh giá.";

        if ($("kpReviewList")) $("kpReviewList").insertAdjacentHTML("afterbegin", reviewHtml(review, true));
        if ($("kpRevName")) $("kpRevName").value = "";
        if ($("kpRevText")) $("kpRevText").value = "";
        form.hidden = true;
        renderList();
        toast("Cảm ơn bạn! Đánh giá đã được ghi nhận.");
      });
    }
  }

  function showList() {
    closeTourPopup();
    if ($("kpRead")) $("kpRead").hidden = true;
    if ($("kpList")) $("kpList").hidden = false;
    document.title = "Khám phá điểm đến | VivuGo";
    window.requestAnimationFrame(function () { window.scrollTo(0, listScroll); });
  }

  function route() {
    closeTourPopup();
    var h = decodeURIComponent(location.hash || "");
    if (h.indexOf(ROUTE) === 0 && openArticle(h.slice(ROUTE.length))) return;
    if (h.indexOf(ROUTE) === 0) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    showList();
  }

  function toast(msg) {
    var t = $("kpToast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("is-show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("is-show"); }, 3200);
  }

  function fixHeaderOffset() {
    var hd = document.querySelector("#site-header header, .site-header, header");
    var main = $("kpMain");
    if (!hd || !main) return;
    var pos = getComputedStyle(hd).position;
    if (pos === "fixed" || pos === "sticky") {
      var h = hd.offsetHeight;
      if (h > 0) main.style.paddingTop = h + "px";
    }
  }

  /* ==========================================================================
     8. SỰ KIỆN & KHỞI TẠO DỮ LIỆU
     ========================================================================== */
  function bindEvents() {
    var form = $("kpSearchForm");
    var input = $("kpQuery");

    function handleSearch() {
      state.q = input ? input.value : "";
      state.shown = PAGE_SIZE;
      renderList();
    }

    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();
        handleSearch();
        if ($("kpLatest")) {
          window.scrollTo({
            top: Math.max(0, $("kpLatest").getBoundingClientRect().top + window.pageYOffset - 90),
            behavior: "smooth"
          });
        }
      });
    }

    if (input) {
      input.addEventListener("input", handleSearch);
      input.addEventListener("search", handleSearch);
    }

    if ($("kpEmptyClear")) $("kpEmptyClear").addEventListener("click", resetSearch);
    if ($("kpMore")) $("kpMore").addEventListener("click", function () { state.shown += PAGE_SIZE; renderList(); });

    if ($("kpMain")) {
      $("kpMain").addEventListener("click", function (e) {
        var card = e.target.closest("a.kp-card");
        if (!card) return;
        e.preventDefault();
        if ($("kpList") && !$("kpList").hidden) {
          listScroll = window.pageYOffset || document.documentElement.scrollTop || 0;
        }
        var id = card.getAttribute("data-id") || decodeURIComponent((card.getAttribute("href") || "").replace(ROUTE, ""));
        if (id) {
          location.hash = ROUTE + encodeURIComponent(id);
        }
      });
    }

    if ($("kpBack")) {
      $("kpBack").addEventListener("click", function (e) {
        e.preventDefault();
        history.pushState(null, "", location.pathname + location.search);
        showList();
      });
    }

    window.addEventListener("popstate", route);
    window.addEventListener("hashchange", route);
    window.addEventListener("resize", fixHeaderOffset);
    window.addEventListener("load", fixHeaderOffset);

    var hdBox = $("site-header");
    if (hdBox && window.MutationObserver) new MutationObserver(fixHeaderOffset).observe(hdBox, { childList: true, subtree: true });
  }

  function init(d) {
    articles = d.articles || [];
    if ($("kpNote")) $("kpNote").textContent = (d.meta && d.meta.note) || "";
    bindEvents();
    renderList();
    fixHeaderOffset();
    route();
  }

  function showError(err) {
    if ($("kpGrid")) {
      $("kpGrid").innerHTML = '<div class="kp-loading">' + (location.protocol === "file:"
        ? "Không đọc được explore.json khi mở trực tiếp từ file local. Hãy chạy bằng Live Server."
        : "Không đọc được dữ liệu. Kiểm tra file data/explore.json và đường dẫn DATA_URL.") + "</div>";
    }
    console.error("Lỗi nạp dữ liệu Khám phá điểm đến:", err);
  }

  fetch(DATA_URL)
    .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
    .then(function (d) { try { init(d); } catch (err) { showError(err); } })
    .catch(showError);
})();