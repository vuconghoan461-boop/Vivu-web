/**
 * ============================================================================
 * MỤC LỤC SỬA NHANH FILE EXPLORE.JS (Dùng Ctrl + F):
 * [JS-1] CẤU HÌNH ĐƯỜNG DẪN & HẰNG SỐ
 * [JS-2] HÀM TIỆN ÍCH
 * [JS-3] POPUP XEM TOUR & ĐẶT TOUR
 * [JS-4] DANH SÁCH & TÌM KIẾM BÀI VIẾT
 * [JS-5] TÍNH ĐIỂM & TỔNG LƯỢT ĐÁNH GIÁ
 * [JS-6] BÀI VIẾT CÙNG CHỦ ĐỀ
 * [JS-7] CHI TIẾT BÀI VIẾT & FORM GỬI ĐÁNH GIÁ
 * [JS-8] ĐIỀU HƯỚNG, SỰ KIỆN & KHỞI TẠO DỮ LIỆU
 * ============================================================================
 */
(function () {
  "use strict";

  /* [JS-1] CẤU HÌNH ĐƯỜNG DẪN & HẰNG SỐ */
  var CONFIG = {
    DATA_URL: "../data/explore.json",
    IMG_BASE: "../assets/explore/",
    TOUR_URL: "./service/tour.html",
    CALENDAR_URL: "./calendar.html",
    REVIEW_KEY: "vivugo_kpdd_reviews",
    PAGE_SIZE: 9,
    FEATURED_MAX: 3,
    ROUTE: "#bai-viet/"
  };

  if ("scrollRestoration" in history) {
    history.scrollRestoration = "manual";
  }

  /* [JS-2] HÀM TIỆN ÍCH */
  var $ = function (id) { return document.getElementById(id); };

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  // Chuẩn hóa tiếng Việt: bỏ dấu, chuyển chữ thường.
  function fold(s) {
    return String(s || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[đĐ]/g, "d")
      .toLowerCase()
      .trim();
  }

  // Chuẩn hóa từ khóa tìm kiếm: bỏ dấu và loại bỏ dấu câu.
  function normalizeQuery(s) {
    return fold(s)
      .replace(/[^a-z0-9\s]/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }

  // Chuẩn hóa dạng viết liền không khoảng trắng (VD: "Sa Pa" -> "sapa").
  function compact(s) {
    return normalizeQuery(s).replace(/\s+/g, "");
  }

  function fmt(n) {
    return Number(n || 0).toLocaleString("vi-VN") + "đ";
  }

  function rate(n) {
    return n ? Number(n).toFixed(1).replace(".", ",") : "5,0";
  }

  function todayVN() {
    var d = new Date();
    return [
      String(d.getDate()).padStart(2, "0"),
      String(d.getMonth() + 1).padStart(2, "0"),
      d.getFullYear()
    ].join("/");
  }

  function avatar(name) {
    var w = String(name || "?").trim().split(/\s+/);
    var ini = (
      w.length > 1
        ? w[w.length - 2][0] + w[w.length - 1][0]
        : w[0][0]
    ).toUpperCase();

    var h = 0;
    for (var i = 0; i < (name || "").length; i++) {
      h = (h * 31 + name.charCodeAt(i)) % 4;
    }

    return '<span class="kp-avatar" data-tone="' + h +
      '" aria-hidden="true">' + esc(ini) + "</span>";
  }

  function toAbsUrl(relUrl, baseDoc) {
    var a = (baseDoc || document).createElement("a");
    a.href = relUrl;
    return a.href;
  }

  /* TRẠNG THÁI TOÀN CỤC */
  var articles = [];
  var state = { q: "", shown: CONFIG.PAGE_SIZE };
  var listScroll = 0;
  var toastTimer = null;
  var lockedScrollY = 0;
  var topScrollHandler = null;

  /* [JS-3] POPUP XEM TOUR & ĐẶT TOUR */
  function resolveTourUrl(rawUrl, tourId) {
    var target = rawUrl || (
      tourId
        ? CONFIG.TOUR_URL + "?detail=" + encodeURIComponent(tourId)
        : CONFIG.TOUR_URL
    );

    target = target.replace(/([?&])id=/, "$1detail=");

    if (tourId && target.indexOf("detail=") === -1) {
      target += (target.indexOf("?") === -1 ? "?" : "&") +
        "detail=" + encodeURIComponent(tourId);
    }

    return toAbsUrl(target);
  }

  function getViewportInfo() {
    try {
      if (window.top && window.top !== window && window.frameElement) {
        var topWin = window.top;
        var rect = window.frameElement.getBoundingClientRect();

        return {
          isFramed: true,
          topWin: topWin,
          top: Math.max(0, -rect.top),
          height: topWin.innerHeight ||
            document.documentElement.clientHeight || 700
        };
      }
    } catch (e) {}

    return {
      isFramed: false,
      topWin: window,
      top: window.pageYOffset ||
        document.documentElement.scrollTop || 0,
      height: window.innerHeight ||
        document.documentElement.clientHeight || 700
    };
  }

  function lockParentScroll(vp) {
    if (vp.isFramed) {
      try {
        vp.topWin.document.documentElement.style.overflow = "hidden";
        vp.topWin.document.body.style.overflow = "hidden";
      } catch (e) {}

      topScrollHandler = function () {
        var overlay = $("kpTourPopupOverlay");
        var iframe = $("kpTourIframe");

        if (!overlay || overlay.style.display === "none" || !iframe) {
          return;
        }

        var cur = getViewportInfo();
        iframe.style.top = cur.top + "px";
        iframe.style.height = cur.height + "px";
      };

      try {
        vp.topWin.addEventListener("scroll", topScrollHandler, {
          passive: true
        });
        vp.topWin.addEventListener("resize", topScrollHandler, {
          passive: true
        });
      } catch (e) {}
    } else {
      lockedScrollY = window.pageYOffset ||
        document.documentElement.scrollTop || 0;

      document.documentElement.style.overflow = "hidden";
      document.body.style.cssText +=
        ";overflow:hidden;position:fixed;top:-" + lockedScrollY +
        "px;left:0;right:0;width:100%;";
    }
  }

  function unlockParentScroll() {
    try {
      if (window.top && window.top !== window) {
        var topWin = window.top;

        if (topScrollHandler) {
          topWin.removeEventListener("scroll", topScrollHandler);
          topWin.removeEventListener("resize", topScrollHandler);
          topScrollHandler = null;
        }

        topWin.document.documentElement.style.overflow = "";
        topWin.document.body.style.overflow = "";
      }
    } catch (e) {}

    var wasFixed = document.body.style.position === "fixed";

    document.documentElement.style.overflow = "";
    document.body.style.overflow = "";
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.left = "";
    document.body.style.right = "";
    document.body.style.width = "";

    if (wasFixed) {
      window.scrollTo(0, lockedScrollY);
    }
  }

  function navigateToMyTrips(tourDoc) {
    var calUrl = tourDoc
      ? toAbsUrl("../calendar.html", tourDoc)
      : toAbsUrl(CONFIG.CALENDAR_URL);

    unlockParentScroll();

    try {
      if (window.top && window.top !== window) {
        var topWin = window.top;

        topWin.document.documentElement.style.overflow = "";
        topWin.document.body.style.overflow = "";
        topWin.scrollTo(0, 0);

        var navLink = topWin.document.querySelector(
          '[data-page*="calendar"], a[href*="calendar.html"]'
        );

        if (navLink) {
          closeTourPopup();
          navLink.click();
          return;
        }

        if (window.frameElement) {
          window.frameElement.src = calUrl;
          return;
        }
      }
    } catch (e) {}

    window.location.href = calUrl;
  }

  function openTourPopup(fullTourUrl) {
    var overlay = $("kpTourPopupOverlay");

    if (!overlay) {
      overlay = document.createElement("div");
      overlay.id = "kpTourPopupOverlay";
      overlay.innerHTML =
        '<iframe id="kpTourIframe" title="Chi tiết và đặt tour" ' +
        'style="border:0;display:block;background:transparent;" ' +
        'allowtransparency="true"></iframe>';

      document.body.appendChild(overlay);
    }

    var vp = getViewportInfo();
    var iframe = $("kpTourIframe");

    lockParentScroll(vp);

    if (vp.isFramed) {
      overlay.style.cssText =
        "position:absolute;top:0;left:0;width:100%;z-index:99999;" +
        "background:transparent;display:block;";

      overlay.style.height = Math.max(
        document.documentElement.scrollHeight,
        document.body.scrollHeight,
        vp.top + vp.height
      ) + "px";

      iframe.style.cssText =
        "position:absolute;left:0;width:100%;border:0;display:block;" +
        "background:transparent;top:" + vp.top +
        "px;height:" + vp.height + "px;";
    } else {
      overlay.style.cssText =
        "position:fixed;inset:0;width:100vw;height:100vh;" +
        "z-index:99999;background:transparent;display:block;" +
        "overscroll-behavior:contain;";

      iframe.style.cssText =
        "position:fixed;inset:0;width:100%;height:100%;" +
        "border:0;display:block;background:transparent;";
    }

    var applyModalOnlyStyle = function (doc, win) {
      if (!doc || !doc.head) return;

      if (!doc.getElementById("kp-embed-tour-style")) {
        var st = doc.createElement("style");
        st.id = "kp-embed-tour-style";

        st.textContent =
          "html,body{margin:0!important;padding:0!important;" +
          "width:100%!important;height:100%!important;" +
          "background:transparent!important;overflow:hidden!important;" +
          "overscroll-behavior:contain!important;}" +
          "body>*:not(.modal-overlay){display:none!important;}";

        doc.head.appendChild(st);
      }

      if (win) win.scrollTo(0, 0);

      doc.querySelectorAll(
        ".modal-overlay, #detailModal, #bookingModal, #successModal"
      ).forEach(function (el) {
        el.scrollTop = 0;
      });
    };

    iframe.onload = function () {
      try {
        var win = iframe.contentWindow;
        var doc = iframe.contentDocument || win.document;

        if (!doc) return;

        applyModalOnlyStyle(doc, win);

        setTimeout(function () {
          applyModalOnlyStyle(doc, win);
        }, 60);

        doc.addEventListener("click", function (ev) {
          if (ev.target.closest("#goToMyTrips")) {
            ev.preventDefault();
            ev.stopImmediatePropagation();
            navigateToMyTrips(doc);
          }
        }, true);

        var hasEverOpened = false;

        var checkModals = function () {
          var openModals = doc.querySelectorAll(
            ".modal-overlay.is-open"
          );

          if (openModals.length > 0) {
            hasEverOpened = true;
            applyModalOnlyStyle(doc, win);
          } else if (hasEverOpened) {
            closeTourPopup();
          }
        };

        checkModals();

        var observer = new MutationObserver(checkModals);

        doc.querySelectorAll(".modal-overlay").forEach(function (m) {
          observer.observe(m, {
            attributes: true,
            attributeFilter: ["class"]
          });
        });
      } catch (err) {
        unlockParentScroll();
        window.location.href = fullTourUrl;
      }
    };

    iframe.src = fullTourUrl;
  }

  function closeTourPopup() {
    var overlay = $("kpTourPopupOverlay");

    unlockParentScroll();

    if (!overlay || overlay.style.display === "none") return;

    overlay.style.display = "none";

    var iframe = $("kpTourIframe");

    if (iframe) {
      iframe.onload = null;
      iframe.src = "about:blank";
    }
  }

  /* [JS-4] DANH SÁCH & TÌM KIẾM BÀI VIẾT */
  function coverHtml(a) {
    return '<div class="kp-cover" data-region="' + esc(a.region) + '">' +
      '<div class="kp-cover__ph"><span>' + esc(a.dest) +
      "</span><small>" + esc(a.region) + "</small></div>" +
      '<img class="kp-img" src="' +
      esc(CONFIG.IMG_BASE + encodeURIComponent(a.image || "")) +
      '" alt="' + esc(a.title) + '" loading="lazy" />' +
      "</div>";
  }

  document.addEventListener("error", function (e) {
    if (
      e.target.tagName === "IMG" &&
      e.target.classList.contains("kp-img")
    ) {
      e.target.parentNode.classList.add("is-failed");
    }
  }, true);

  function filtered() {
    var rawQ = $("kpQuery") ? $("kpQuery").value : state.q;
    var query = normalizeQuery(rawQ);
    var compactQuery = compact(rawQ);

    if (!query) {
      return articles.slice().sort(function (x, y) {
        return (y.published || "").localeCompare(x.published || "");
      });
    }

    var tokens = query.split(" ").filter(Boolean);

    // Lọc tất cả bài viết khớp trong tiêu đề, điểm đến, khu vực, danh mục hoặc thẻ phân loại
    var matched = articles.filter(function (a) {
      var primaryFields = [
        a.title,
        a.dest,
        a.region,
        a.cat
      ].concat(a.types || []);

      var normText = normalizeQuery(primaryFields.filter(Boolean).join(" "));
      var hay = " " + normText + " ";
      var compactHay = normText.replace(/\s+/g, "");

      var matchTokens = tokens.every(function (token) {
        return hay.indexOf(" " + token + " ") !== -1;
      });

      var matchCompact = compactQuery.length >= 4 && compactHay.indexOf(compactQuery) !== -1;

      return matchTokens || matchCompact;
    });

    // Sắp xếp ưu tiên bài viết thuộc chính điểm đến đó (dest) lên trên cùng
    return matched.sort(function (x, y) {
      var getScore = function (item) {
        var score = 0;
        var destNorm = normalizeQuery(item.dest);
        var destComp = compact(item.dest);
        var titleNorm = " " + normalizeQuery(item.title) + " ";
        var titleComp = compact(item.title);

        if (destNorm === query || (compactQuery.length >= 4 && destComp === compactQuery)) {
          score += 100;
        } else if ((" " + destNorm + " ").indexOf(" " + query + " ") !== -1) {
          score += 60;
        }

        if (titleNorm.indexOf(" " + query + " ") !== -1 || (compactQuery.length >= 4 && titleComp.indexOf(compactQuery) !== -1)) {
          score += 30;
        }

        return score;
      };

      var diff = getScore(y) - getScore(x);
      if (diff !== 0) return diff;
      return (y.published || "").localeCompare(x.published || "");
    });
  }

  function cardHtml(a, feature) {
    var tags = (a.types || []).slice(0, 3).map(function (t) {
      return '<span class="kp-tag">' + esc(t) + "</span>";
    }).join("");

    var tourPrice = (a.tour && a.tour.price)
      ? fmt(a.tour.price)
      : "Liên hệ";

    var stats = calcArticleRating(a);

    return '<a class="kp-card' +
      (feature ? " kp-card--feature" : "") +
      '" data-id="' + esc(a.id) +
      '" href="' + CONFIG.ROUTE + encodeURIComponent(a.id) +
      '" aria-label="Đọc bài: ' + esc(a.title) + '">' +

      (feature ? '<span class="kp-card__flag">NỔI BẬT</span>' : "") +

      coverHtml(a) +

      '<div class="kp-card__body">' +
        '<div class="kp-card__top">' +
          '<span class="kp-kicker">' + esc(a.cat) + '</span>' +
          '<span class="kp-rate">' +
            '<i class="fa-solid fa-star" aria-hidden="true"></i> ' +
            rate(stats.avg) +
          "</span>" +
        "</div>" +

        "<h3>" + esc(a.title) + "</h3>" +

        '<div class="kp-loc">' +
          '<i class="fa-solid fa-location-dot" aria-hidden="true"></i>' +
          esc(a.dest) + " · " + esc(a.region) +
        "</div>" +

        '<p class="kp-card__ex">' + esc(a.excerpt) + "</p>" +

        (tags ? '<div class="kp-tags">' + tags + "</div>" : "") +

        '<div class="kp-card__foot">' +
          "<span>Tour từ <b>" + tourPrice + "</b></span>" +
          '<span class="kp-card__go">ĐỌC BÀI VIẾT ' +
            '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>' +
          "</span>" +
        "</div>" +
      "</div></a>";
  }

  function renderList() {
    var items = filtered();

    var searching = !!(
      ($("kpQuery") ? $("kpQuery").value : state.q).trim()
    );

    if ($("kpEmpty")) {
      $("kpEmpty").hidden = items.length > 0;
    }

    if ($("kpLatest")) {
      $("kpLatest").hidden = items.length === 0;
    }

    if ($("kpCount")) {
      $("kpCount").textContent = items.length + " bài viết";
    }

    if (!items.length) {
      if ($("kpFeatured")) $("kpFeatured").hidden = true;
      if ($("kpMoreBox")) $("kpMoreBox").hidden = true;
      if ($("kpGrid")) $("kpGrid").innerHTML = "";
      if ($("kpFeaturedGrid")) $("kpFeaturedGrid").innerHTML = "";
      return;
    }

    if (!searching) {
      var feat = items.filter(function (a) {
        return a.featured;
      }).slice(0, CONFIG.FEATURED_MAX);

      if ($("kpFeatured")) {
        $("kpFeatured").hidden = !feat.length;

        if ($("kpFeaturedGrid")) {
          $("kpFeaturedGrid").innerHTML = feat.map(function (a) {
            return cardHtml(a, true);
          }).join("");
        }
      }

      if ($("kpLatestTitle")) {
        $("kpLatestTitle").textContent = "Tất cả bài viết";
      }

      var rest = items.filter(function (a) {
        return !feat.some(function (f) {
          return f.id === a.id;
        });
      });

      var visible = rest.slice(0, state.shown);

      if ($("kpGrid")) {
        $("kpGrid").innerHTML = visible.map(function (a) {
          return cardHtml(a, false);
        }).join("");
      }

      if ($("kpMoreBox")) {
        $("kpMoreBox").hidden = rest.length <= visible.length;
      }
    } else {
      if ($("kpFeatured")) {
        $("kpFeatured").hidden = true;
      }

      if ($("kpLatestTitle")) {
        $("kpLatestTitle").textContent = "Kết quả tìm kiếm";
      }

      var visibleSearch = items.slice(0, state.shown);

      if ($("kpGrid")) {
        $("kpGrid").innerHTML = visibleSearch.map(function (a) {
          return cardHtml(a, false);
        }).join("");
      }

      if ($("kpMoreBox")) {
        $("kpMoreBox").hidden = items.length <= visibleSearch.length;
      }
    }
  }

  function resetSearch() {
    state.q = "";
    state.shown = CONFIG.PAGE_SIZE;

    if ($("kpQuery")) {
      $("kpQuery").value = "";
    }

    renderList();
  }

  /* [JS-5] TÍNH ĐIỂM & TỔNG LƯỢT ĐÁNH GIÁ */
  function getReviews() {
    try {
      return JSON.parse(
        localStorage.getItem(CONFIG.REVIEW_KEY) || "{}"
      );
    } catch (e) {
      return {};
    }
  }

  function calcArticleRating(a) {
    var mine = getReviews()[a.id] || [];
    var samples = Array.isArray(a.reviews) ? a.reviews : [];

    var baseCount = Math.max(
      Number(a.reviewsCount) || 0,
      samples.length
    );

    var baseAvg = Number(a.rating) || 5.0;

    if (!a.reviewsCount && samples.length > 0) {
      baseAvg = samples.reduce(function (sum, r) {
        return sum + (Number(r.rating) || 5);
      }, 0) / samples.length;
    }

    var totalCount = baseCount + mine.length;

    if (!totalCount) {
      return { avg: 5.0, count: 0 };
    }

    var mineSum = mine.reduce(function (sum, r) {
      return sum + (Number(r.rating) || 5);
    }, 0);

    var weightedAvg = (
      (baseAvg * baseCount) + mineSum
    ) / totalCount;

    return {
      avg: Math.round(weightedAvg * 10) / 10,
      count: totalCount
    };
  }

  function reviewHtml(r, mine) {
    return '<div class="kp-review">' +
      '<div class="kp-review__top">' +
        '<div class="kp-review__who">' +
          avatar(r.user) +
          "<div>" +
            '<div class="kp-review__name">' +
              "<span>" + esc(r.user) + "</span>" +
              '<span class="kp-sample">' +
                (mine ? "Mới gửi" : "Đánh giá") +
              "</span>" +
            "</div>" +
            '<div class="kp-review__meta">' +
              esc(r.date) +
              (r.tag ? " · " + esc(r.tag) : "") +
            "</div>" +
          "</div>" +
        "</div>" +
        '<div class="kp-review__stars">' +
          '<i class="fa-solid fa-star" aria-hidden="true"></i> ' +
          esc(r.rating) + "/5" +
        "</div>" +
      "</div>" +
      "<p>" + esc(r.comment) + "</p>" +
    "</div>";
  }

  /* [JS-6] BÀI VIẾT CÙNG CHỦ ĐỀ */
  function related(a) {
    var aDest = fold(a.dest);
    var aCat = fold(a.cat);
    var aRegion = fold(a.region);
    var aTourId = a.tour && a.tour.id;
    var aTourName = fold((a.tour && a.tour.name) || "");

    return articles
      .filter(function (x) {
        return x.id !== a.id;
      })
      .map(function (x) {
        var score = 0;
        var xDest = fold(x.dest);
        var xCat = fold(x.cat);
        var xRegion = fold(x.region);
        var xTourId = x.tour && x.tour.id;
        var xTourName = fold((x.tour && x.tour.name) || "");

        if (aDest && xDest === aDest) score += 10;

        if (aTourId && xTourId && aTourId === xTourId) {
          score += 8;
        } else if (aDest && xTourName.indexOf(aDest) !== -1) {
          score += 5;
        } else if (xDest && aTourName.indexOf(xDest) !== -1) {
          score += 5;
        }

        if (aCat && xCat === aCat) score += 6;
        if (aRegion && xRegion === aRegion) score += 2;

        return { a: x, s: score };
      })
      .filter(function (item) {
        return item.s >= 6;
      })
      .sort(function (p, q) {
        return q.s !== p.s
          ? q.s - p.s
          : (q.a.published || "").localeCompare(
              p.a.published || ""
            );
      })
      .slice(0, 2)
      .map(function (p) {
        return p.a;
      });
  }

  /* [JS-7] CHI TIẾT BÀI VIẾT & FORM GỬI ĐÁNH GIÁ */
  function jumpToTop() {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;

    var topEl = $("kpMain") || $("kpRead");

    if (topEl && topEl.scrollIntoView) {
      topEl.scrollIntoView({
        behavior: "auto",
        block: "start"
      });
    }
  }

  function openArticle(id) {
    var a = articles.filter(function (x) {
      return x.id === id;
    })[0];

    if (!a) return false;

    var mine = getReviews()[a.id] || [];
    var samples = a.reviews || [];
    var stats = calcArticleRating(a);
    var tourName = (a.tour && a.tour.name) || "Tour du lịch";

    var priceStr = (
      (a.tour && a.tour.price)
        ? fmt(a.tour.price)
        : "Liên hệ"
    ) + "/" + esc((a.tour && a.tour.unit) || "khách");

    var resolvedTourUrl = resolveTourUrl(
      a.tour && a.tour.url,
      a.tour && a.tour.id
    );

    var authorDate = (a.author && a.author.date) ||
      a.published || "";

    var mainImageHtml = a.image
      ? '<div class="kp-section-image">' +
          '<img src="' +
          esc(CONFIG.IMG_BASE + encodeURIComponent(a.image)) +
          '" alt="' + esc(a.title) + '" />' +
        "</div>"
      : coverHtml(a);

    var bodyHtml = (a.sections || []).map(function (s) {
      var imgHtml = s.image
        ? '<figure class="kp-section-image">' +
            '<img src="' +
            esc(CONFIG.IMG_BASE + encodeURIComponent(s.image)) +
            '" alt="' + esc(s.imageCaption || s.h) + '" />' +
            "<figcaption>" +
            esc(s.imageCaption || "") +
            "</figcaption>" +
          "</figure>"
        : "";

      return '<div class="kp-content-section">' +
        "<h2>" + esc(s.h) + "</h2>" +
        "<p>" + esc(s.p) + "</p>" +
        imgHtml +
      "</div>";
    }).join("");

    var more = related(a);

    $("kpArticle").innerHTML =
      '<h1 class="kp-article-title">' +
        esc(a.title) +
      "</h1>" +

      '<div class="kp-byline">' +
        "<span>" + esc(authorDate) + "</span>" +
        '<span class="kp-dot">·</span>' +
        '<span id="kpTopRate" class="kp-rate kp-byline__rate">' +
          '<i class="fa-solid fa-star" aria-hidden="true"></i> ' +
          rate(stats.avg) +
        "</span>" +
        '<span id="kpTopCount" class="kp-byline__count">' +
          " (" + stats.count + " đánh giá)" +
        "</span>" +
      "</div>" +

      mainImageHtml +

      '<p class="kp-lead-plain">' +
        esc(a.excerpt) +
      "</p>" +

      '<div class="kp-body-text">' +
        bodyHtml +
      "</div>" +

      "<h3>Gợi ý tour</h3>" +

      '<div class="kp-cta kp-cta--end">' +
        "<div>" +
          "<b>Sẵn sàng cho chuyến đi này?</b>" +
          "<small>" +
            esc(tourName) + " · từ " + priceStr +
          "</small>" +
        "</div>" +
        '<button type="button" class="kp-btn kp-btn--cta" id="kpOpenTourBtn">' +
          "Xem tour &amp; đặt tour " +
          '<i class="fa-solid fa-arrow-right" aria-hidden="true"></i>' +
        "</button>" +
      "</div>" +

      '<section class="kp-reviews" id="kpReviews">' +
        '<div class="kp-reviews__head">' +
          "<h2>Đánh giá</h2>" +
          '<button type="button" class="kp-btn kp-btn--ghost kp-btn--sm" id="kpToggleForm">' +
            '<i class="fa-solid fa-plus" aria-hidden="true"></i> ' +
            "Viết đánh giá" +
          "</button>" +
        "</div>" +

        '<div class="kp-score">' +
          '<strong id="kpScoreAvg">' +
            '<i class="fa-solid fa-star" aria-hidden="true"></i> ' +
            rate(stats.avg) +
          "</strong>" +
          '<span id="kpScoreMeta">' +
            "Đánh giá từ du khách về " + esc(a.dest) +
            ".<br>" + stats.count + " lượt đánh giá." +
          "</span>" +
        "</div>" +

        '<form class="kp-form" id="kpReviewForm" novalidate hidden>' +
          "<h3>Gửi đánh giá cho " + esc(a.dest) + "</h3>" +

          '<div class="kp-field">' +
            '<label for="kpRevName">Họ và tên</label>' +
            '<input id="kpRevName" type="text" maxlength="60" ' +
              'placeholder="VD: Nguyễn Văn A" />' +
          "</div>" +

          '<div class="kp-field">' +
            '<label for="kpRevStars">Số sao</label>' +
            '<select id="kpRevStars">' +
              '<option value="5">5 sao — Tuyệt vời</option>' +
              '<option value="4">4 sao — Rất hài lòng</option>' +
              '<option value="3">3 sao — Bình thường</option>' +
              '<option value="2">2 sao — Chưa hài lòng</option>' +
              '<option value="1">1 sao — Rất tệ</option>' +
            "</select>" +
          "</div>" +

          '<div class="kp-field">' +
            '<label for="kpRevText">Cảm nhận của bạn</label>' +
            '<textarea id="kpRevText" rows="3" maxlength="600" ' +
              'placeholder="Chia sẻ kinh nghiệm chuyến đi, món ăn, chỗ ở...">' +
            "</textarea>" +
          "</div>" +

          '<div class="kp-form__err" id="kpRevErr" role="alert"></div>' +

          '<button type="submit" class="kp-btn kp-btn--primary">' +
            "Gửi đánh giá" +
          "</button>" +
        "</form>" +

        '<div id="kpReviewList">' +
          mine.map(function (r) {
            return reviewHtml(r, true);
          }).join("") +
          samples.map(function (r) {
            return reviewHtml(r, false);
          }).join("") +
        "</div>" +
      "</section>" +

      (more.length
        ? '<section class="kp-related">' +
            "<h2>Bài viết cùng chủ đề</h2>" +
            '<div class="kp-grid">' +
              more.map(function (x) {
                return cardHtml(x, false);
              }).join("") +
            "</div>" +
          "</section>"
        : "");

    if ($("kpOpenTourBtn")) {
      $("kpOpenTourBtn").addEventListener("click", function (e) {
        e.preventDefault();
        openTourPopup(resolvedTourUrl);
      });
    }

    bindReviewForm(a);

    if ($("kpList")) $("kpList").hidden = true;
    if ($("kpRead")) $("kpRead").hidden = false;

    document.title = a.title + " | VivuGo";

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

        if (!form.hidden && $("kpRevName")) {
          $("kpRevName").focus();
        }
      });
    }

    if (!form) return;

    form.addEventListener("submit", function (e) {
      e.preventDefault();

      var nameEl = $("kpRevName");
      var textEl = $("kpRevText");
      var errEl = $("kpRevErr");

      var name = nameEl.value.trim();
      var text = textEl.value.trim();

      var bad = name.length < 2
        ? nameEl
        : text.length < 5
          ? textEl
          : null;

      nameEl.classList.remove("is-invalid");
      textEl.classList.remove("is-invalid");

      if (bad) {
        errEl.textContent = bad === nameEl
          ? "Vui lòng nhập họ tên."
          : "Vui lòng nhập cảm nhận của bạn.";

        bad.classList.add("is-invalid");
        bad.focus();

        return;
      }

      errEl.textContent = "";

      var review = {
        user: name,
        rating: parseInt($("kpRevStars").value, 10) || 5,
        date: todayVN(),
        tag: "Đã gửi",
        comment: text
      };

      try {
        var all = getReviews();

        all[a.id] = [review].concat(all[a.id] || []);

        localStorage.setItem(
          CONFIG.REVIEW_KEY,
          JSON.stringify(all)
        );
      } catch (err) {}

      var updated = calcArticleRating(a);

      if ($("kpTopRate")) {
        $("kpTopRate").innerHTML =
          '<i class="fa-solid fa-star" aria-hidden="true"></i> ' +
          rate(updated.avg);
      }

      if ($("kpTopCount")) {
        $("kpTopCount").textContent =
          " (" + updated.count + " đánh giá)";
      }

      if ($("kpScoreAvg")) {
        $("kpScoreAvg").innerHTML =
          '<i class="fa-solid fa-star" aria-hidden="true"></i> ' +
          rate(updated.avg);
      }

      if ($("kpScoreMeta")) {
        $("kpScoreMeta").innerHTML =
          "Đánh giá từ du khách về " + esc(a.dest) +
          ".<br>" + updated.count + " lượt đánh giá.";
      }

      if ($("kpReviewList")) {
        $("kpReviewList").insertAdjacentHTML(
          "afterbegin",
          reviewHtml(review, true)
        );
      }

      nameEl.value = "";
      textEl.value = "";
      form.hidden = true;

      renderList();

      toast(
        "Cảm ơn bạn! Đánh giá đã được ghi nhận vào ngày " +
        review.date + "."
      );
    });
  }

  /* [JS-8] ĐIỀU HƯỚNG, SỰ KIỆN & KHỞI TẠO DỮ LIỆU */
  function showList() {
    closeTourPopup();

    if ($("kpRead")) $("kpRead").hidden = true;
    if ($("kpList")) $("kpList").hidden = false;

    document.title = "Khám phá điểm đến | VivuGo";

    window.requestAnimationFrame(function () {
      window.scrollTo(0, listScroll);
    });
  }

  function route() {
    closeTourPopup();

    var h = decodeURIComponent(location.hash || "");

    if (
      h.indexOf(CONFIG.ROUTE) === 0 &&
      openArticle(h.slice(CONFIG.ROUTE.length))
    ) {
      return;
    }

    if (h.indexOf(CONFIG.ROUTE) === 0) {
      history.replaceState(
        null,
        "",
        location.pathname + location.search
      );
    }

    showList();
  }

  function toast(msg) {
    var t = $("kpToast");

    if (!t) return;

    t.textContent = msg;
    t.classList.add("is-show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(function () {
      t.classList.remove("is-show");
    }, 3200);
  }

  function bindEvents() {
    var form = $("kpSearchForm");
    var input = $("kpQuery");

    var handleSearch = function () {
      state.q = input ? input.value : "";
      state.shown = CONFIG.PAGE_SIZE;

      renderList();
    };

    // Nhấn nút Tìm kiếm hoặc Enter.
    if (form) {
      form.addEventListener("submit", function (e) {
        e.preventDefault();

        handleSearch();

        if ($("kpLatest") && !$("kpLatest").hidden) {
          window.scrollTo({
            top: Math.max(
              0,
              $("kpLatest").getBoundingClientRect().top +
                window.pageYOffset - 90
            ),
            behavior: "smooth"
          });
        } else if ($("kpEmpty") && !$("kpEmpty").hidden) {
          window.scrollTo({
            top: Math.max(
              0,
              $("kpEmpty").getBoundingClientRect().top +
                window.pageYOffset - 90
            ),
            behavior: "smooth"
          });
        }
      });
    }

    // Tìm kiếm khi nhập từ khóa.
    if (input) {
      input.addEventListener("input", handleSearch);
      input.addEventListener("search", handleSearch);
    }

    // Xóa từ khóa tìm kiếm.
    if ($("kpEmptyClear")) {
      $("kpEmptyClear").addEventListener("click", resetSearch);
    }

    // Xem thêm bài viết.
    if ($("kpMore")) {
      $("kpMore").addEventListener("click", function () {
        state.shown += CONFIG.PAGE_SIZE;
        renderList();
      });
    }

    // Mở bài viết chi tiết.
    if ($("kpMain")) {
      $("kpMain").addEventListener("click", function (e) {
        var card = e.target.closest("a.kp-card");

        if (!card) return;

        e.preventDefault();

        if ($("kpList") && !$("kpList").hidden) {
          listScroll = window.pageYOffset ||
            document.documentElement.scrollTop || 0;
        }

        var id = card.getAttribute("data-id") ||
          decodeURIComponent(
            (card.getAttribute("href") || "")
              .replace(CONFIG.ROUTE, "")
          );

        if (id) {
          location.hash = CONFIG.ROUTE + encodeURIComponent(id);
        }
      });
    }

    // Quay lại danh sách bài viết.
    if ($("kpBack")) {
      $("kpBack").addEventListener("click", function (e) {
        e.preventDefault();

        history.pushState(
          null,
          "",
          location.pathname + location.search
        );

        showList();
      });
    }

    window.addEventListener("popstate", route);
    window.addEventListener("hashchange", route);
    window.addEventListener("pagehide", unlockParentScroll);
  }

  // Hiển thị lỗi nếu không tải được dữ liệu.
  function showError(err) {
    if ($("kpGrid")) {
      $("kpGrid").innerHTML =
        '<div class="kp-loading">' +
        (location.protocol === "file:"
          ? "Không đọc được explore.json khi mở trực tiếp từ file local. Hãy chạy bằng Live Server."
          : "Không đọc được dữ liệu. Kiểm tra file data/explore.json và đường dẫn DATA_URL.") +
        "</div>";
    }
    console.error("Lỗi nạp dữ liệu Khám phá điểm đến:", err);
  }

  // Khởi tạo sự kiện ngay lập tức để nút Tìm kiếm luôn chặn được reload form.
  bindEvents();

  fetch(CONFIG.DATA_URL)
    .then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.json();
    })
    .then(function (d) {
      articles = d.articles || [];
      if ($("kpNote")) {
        $("kpNote").textContent = (d.meta && d.meta.note) || "";
      }
      renderList();
      route();
    })
    .catch(showError);
})();