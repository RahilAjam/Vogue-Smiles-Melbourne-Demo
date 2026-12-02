(function () {
  "use strict";

  var data = window.SITE_DATA;
  if (!data) return;

  var b = data.business || {};
  var meta = data.meta || {};
  var l = data.labels || {};
  var app = document.getElementById("app");
  var bar = document.getElementById("action-bar");
  if (!app || !bar) return;

  /* ---------- helpers ---------- */

  function esc(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function isPlaceholder(value) {
    return /^\s*\[[^\]]+\]\s*$/.test(String(value == null ? "" : value));
  }

  function hasValue(value) {
    var v = String(value == null ? "" : value).trim();
    return !!v && !isPlaceholder(v);
  }

  function httpUrl(value) {
    try {
      var u = new URL(String(value || ""), window.location.href);
      return u.protocol === "http:" || u.protocol === "https:" ? u.href : "";
    } catch (e) {
      return "";
    }
  }

  function telUrl(phone) {
    var clean = String(phone || "").replace(/[^\d+]/g, "");
    return clean && clean.replace(/\D/g, "") ? "tel:" + clean : "";
  }

  function actionLink(href, className, inner, label) {
    if (!href) return "";
    var external = /^https?:\/\//i.test(href);
    return '<a class="' + className + '" href="' + esc(href) + '"' +
      (external ? ' target="_blank" rel="noopener noreferrer"' : "") +
      (label ? ' aria-label="' + esc(label) + '"' : "") + ">" + inner + "</a>";
  }

  function icon(name) {
    var body = {
      phone: '<path d="M6.6 3h3l1.2 4-2 1.4a12 12 0 0 0 5.8 5.8l1.4-2 4 1.2v3a2 2 0 0 1-2.2 2A16 16 0 0 1 4.6 5.2 2 2 0 0 1 6.6 3Z"/>',
      whatsapp: '<path d="M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.4A8 8 0 1 1 21 12Z"/><path d="M9.4 9.2c.3 3 2.6 5.3 5.6 5.6l1-1.6-2.1-1-1 1c-1.2-.5-2.1-1.4-2.6-2.6l1-1-1-2.1-1.9.7Z"/>',
      clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
      pin: '<path d="M12 21s7-6.2 7-11a7 7 0 1 0-14 0c0 4.8 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/>',
      check: '<path d="m5 12 4 4 10-10"/>',
      tooth: '<path d="M8 4c-2 0-3.5 1.6-3.5 3.6 0 2.4 1.2 3.5 1.8 6.1.4 1.7.7 5.3 2.4 5.3 1.5 0 1.5-3.6 2.8-3.6s1.3 3.6 2.8 3.6c1.7 0 2-3.6 2.4-5.3.6-2.6 1.8-3.7 1.8-6.1C17.5 5.6 16 4 14 4c-1.6 0-2.3 1-4 1S9.6 4 8 4Z"/>',
      sparkle: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"/><path d="M18 16l.7 2.1L21 19l-2.3.8L18 22l-.8-2.2L15 19l2.2-.9L18 16Z"/>',
      align: '<path d="M7 4v16M17 4v16M7 8h10M7 16h10"/>',
      crown: '<path d="M4 19h16M5 16l2-9 5 4 5-4 2 9H5Z"/>',
      child: '<circle cx="12" cy="8" r="4"/><path d="M5 21c0-4 3-6 7-6s7 2 7 6"/>',
      shield: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6l8-3Z"/><path d="m9 12 2 2 4-4"/>',
      calendar: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M8 3v4M16 3v4M3 10h18"/>',
      menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      close: '<path d="M6 6l12 12M18 6 6 18"/>',
      arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>'
    }[name] || '<circle cx="12" cy="12" r="8"/>';

    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" ' +
      'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + body + "</svg>";
  }

  function featureImage(src, alt, fallback, fallbackAlt, attributes) {
    if (!hasValue(src)) return "";
    return '<img src="' + esc(src) + '" alt="' + esc(alt || "") + '"' +
      (hasValue(fallback) ? ' data-fallback="' + esc(fallback) + '" data-fallback-alt="' + esc(fallbackAlt || "") + '"' : "") +
      " " + attributes + ">";
  }

  function mark() {
    var logo = data.media && data.media.logo;
    if (hasValue(logo)) {
      return '<img class="mark-img" src="' + esc(logo) + '" alt="" width="64" height="64">';
    }
    return '<span class="mark" aria-hidden="true"><i></i><i></i><i></i></span>';
  }

  function wordmark() {
    var name = hasValue(b.wordmark) ? b.wordmark : (hasValue(b.name) ? b.name : "");
    var place = hasValue(b.wordmarkPlace) ? b.wordmarkPlace : "";
    return '<span class="brand__name">' + esc(name) +
      (place ? '<span class="brand__place">' + esc(place) + "</span>" : "") +
      "</span>";
  }

  function head(eyebrow, title, lead) {
    return '<div class="section__head" data-reveal>' +
      (hasValue(eyebrow) ? '<p class="section-label">' + esc(eyebrow) + "</p>" : "") +
      "<h2>" + esc(title || "") + "</h2>" +
      (hasValue(lead) ? '<p class="section__lead">' + esc(lead) + "</p>" : "") +
      '<hr class="section-divider" aria-hidden="true">' +
      "</div>";
  }

  /* ---------- head metadata ---------- */

  document.documentElement.lang = meta.language || "en";
  document.title = meta.title || b.name || document.title;
  if (hasValue(meta.pageType)) document.documentElement.dataset.type = meta.pageType;

  function setMeta(attr, key, content) {
    if (!content) return;
    var selector = 'meta[' + attr + '="' + key + '"]';
    var tag = document.head.querySelector(selector);
    if (!tag) {
      tag = document.createElement("meta");
      tag.setAttribute(attr, key);
      document.head.appendChild(tag);
    }
    tag.setAttribute("content", content);
  }

  setMeta("name", "description", meta.description || b.tagline);
  setMeta("property", "og:title", meta.ogTitle || meta.title || b.name);
  setMeta("property", "og:description", meta.ogDescription || meta.description || b.tagline);
  setMeta("property", "og:image", meta.ogImage);
  setMeta("name", "theme-color", meta.themeColor || "#ffffff");
  setMeta("name", "page-type", meta.pageType);
  setMeta("name", "site-kind", meta.siteKind || "other");

  if (hasValue(meta.icon)) {
    var favicon = document.head.querySelector('link[rel="icon"]');
    if (favicon) favicon.setAttribute("href", meta.icon);
  }

  var skipLink = document.querySelector(".skip-link");
  if (skipLink) skipLink.textContent = l.skipToContent || "Skip to content";

  /* ---------- values used below ---------- */

  var phoneHref = telUrl(b.phone);
  var mobileHref = telUrl(b.mobile);
  var smsHref = mobileHref ? mobileHref.replace("tel:", "sms:") : "";
  var bookingHref = hasValue(b.bookingLink) ? httpUrl(b.bookingLink) : "";
  var mapHref = httpUrl(b.mapLink);
  var displayName = hasValue(b.name) ? b.name : (l.demoName || "");

  var navItems = [
    ["#treatments", l.navServices],
    ["#locations", l.navLocations],
    ["#team", l.navTeam],
    ["#faq", l.navFaq],
    ["#location", l.navContact]
  ].filter(function (item) { return hasValue(item[1]); });

  var navLinks = navItems.map(function (item) {
    return '<a href="' + item[0] + '">' + esc(item[1]) + "</a>";
  }).join("");

  /* ---------- page ---------- */

  var html = "";

  html += '<header class="site-header"><div class="wrap">' +
    '<nav class="header-nav" aria-label="' + esc(l.navPrimary || "") + '">' +
    '<a class="brand" href="#top" aria-label="' + esc(displayName) + '">' + mark() + wordmark() + "</a>" +
    '<div class="site-nav" id="site-nav">' + navLinks + "</div>" +
    '<div class="header__actions">' +
    actionLink("#booking", "btn btn--outline btn--header", icon("calendar") + "<span>" + esc(l.navBook) + "</span>") +
    '<button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="' + esc(l.menuOpen) + '">' +
    '<span aria-hidden="true">' + icon("menu") + "</span></button>" +
    "</div></nav></div></header>";

  html += '<main id="main">';

  /* hero — editorial split with framed portrait */
  html += '<section class="hero" id="top"><div class="wrap hero__inner">' +
    '<div class="hero__text" data-reveal>' +
    (hasValue(l.heroCategory) ? '<p class="hero__category">' + esc(l.heroCategory) + "</p>" : "") +
    '<h1>' + esc(l.heroHeadline || b.name) + "</h1>" +
    '<p class="hero__lead">' + esc(l.heroLead || b.tagline) + "</p>" +
    '<div class="btn-row">' +
    actionLink("#booking", "btn btn--block", esc(l.heroCta || l.navBook)) +
    actionLink("#treatments", "btn btn--outline", esc(l.heroExplore)) +
    "</div></div>" +
    '<figure class="hero__media" data-reveal>' +
    (data.media ? featureImage(data.media.hero, data.media.heroAlt, data.media.heroFallback, data.media.heroFallbackAlt,
      'width="1000" height="850" fetchpriority="high" referrerpolicy="no-referrer"') : "") +
    "</figure></div></section>";

  /* treatment cards */
  var treatments = (data.treatments || []).filter(function (t) { return hasValue(t.title); });
  html += '<section class="section treatments" id="treatments"><div class="wrap">' +
    head(l.treatmentsEyebrow, l.treatmentsTitle, l.treatmentsLead);
  if (treatments.length) {
    html += '<ol class="treatment-list" data-reveal>' + treatments.map(function (t) {
      var label = (l.discover || "") + " " + t.title;
      return '<li><a class="treatment-row" href="#booking" aria-label="' + esc(label) + '">' +
        '<span class="treatment-row__num" aria-hidden="true">' + icon(t.icon || "tooth") + "</span>" +
        '<span class="treatment-row__copy"><strong>' + esc(t.title) + "</strong>" +
        (hasValue(t.description) ? '<span>' + esc(t.description) + "</span>" : "") + "</span>" +
        '<span class="treatment-row__arrow" aria-hidden="true">' + icon("arrow") + "</span>" +
        "</a></li>";
    }).join("") + "</ol>";
  } else {
    html += '<div class="empty-state"><h3>' + esc(l.treatmentsEmptyTitle) + "</h3><p>" + esc(l.treatmentsEmpty) + "</p></div>";
  }
  html += "</div></section>";

  /* two clinics — replaces the generic "international reach" strip */
  var locations = (data.locations || []).filter(function (loc) { return hasValue(loc.name); });
  html += '<section class="section locations" id="locations"><div class="wrap">' +
    '<div class="locations__head" data-reveal>' +
    (hasValue(l.locationsEyebrow) ? '<p class="section-label">' + esc(l.locationsEyebrow) + "</p>" : "") +
    "<h2>" + esc(l.locationsTitle || "") + "</h2>" +
    (hasValue(l.locationsLead) ? '<p class="section__lead">' + esc(l.locationsLead) + "</p>" : "") +
    "</div>" +
    '<div class="locations__grid" data-reveal>' + locations.map(function (loc) {
      var locHref = httpUrl(loc.mapLink);
      return '<article class="location-card">' +
        '<div class="location-card__head">' +
        '<span class="location-card__num" aria-hidden="true">' + icon("pin") + "</span>" +
        "<h3>" + esc(loc.name) + "</h3></div>" +
        (hasValue(loc.address) ? '<p class="location-card__address">' + esc(loc.address) + "</p>" : "") +
        '<dl class="location-card__facts">' +
        "<dt>" + esc(l.hoursLabel || "Hours") + "</dt><dd>" + esc(loc.hours || "") + "</dd>" +
        (hasValue(loc.note)
          ? '<dt aria-hidden="true"></dt><dd class="location-card__note">' + esc(loc.note) + "</dd>"
          : "") +
        "</dl>" +
        (locHref
          ? '<a class="location-card__link" href="' + esc(locHref) + '" target="_blank" rel="noopener noreferrer">' +
            esc(l.directions) + icon("arrow") + "</a>"
          : "") +
        "</article>";
    }).join("") + "</div></div></section>";

  /* about — carries the dealt moment */
  var about = data.about || {};
  var aboutTitle = hasValue(about.titleMoment) && hasValue(about.titleLead)
    ? esc(about.titleLead) + ' <span class="moment-word">' + esc(about.titleMoment) + "</span>"
    : esc(about.title || "");
  html += '<section class="section about" id="about"><div class="wrap about__inner">' +
    '<div class="about__copy">' +
    (hasValue(about.eyebrow) ? '<p class="section-label">' + esc(about.eyebrow) + "</p>" : "") +
    "<h2>" + aboutTitle + "</h2>" +
    (about.paragraphs || []).map(function (p) { return '<p class="about__paragraph">' + esc(p) + "</p>"; }).join("") +
    (about.points && about.points.length
      ? '<ul class="tick-list">' + about.points.map(function (p) {
          return "<li>" + icon("check") + "<span>" + esc(p) + "</span></li>";
        }).join("") + "</ul>"
      : "") +
    actionLink("#booking", "link", esc(l.aboutLink || l.navBook) + icon("arrow")) +
    "</div>" +
    '<figure class="about__media" data-reveal>' +
    (about.video && hasValue(about.video.src)
      ? '<div class="practice-film">' +
        featureImage(about.photo, about.photoAlt, about.photoFallback, about.photoFallbackAlt, 'width="800" height="600" loading="lazy"') +
        '<button class="btn practice-film__play" type="button">' + esc(about.video.playLabel) + '</button>' +
        '<video controls playsinline muted loop hidden tabindex="0" width="640" height="360" poster="' + esc(about.photo || "") +
        '" aria-label="' + esc(about.video.label) + '" data-src="' + esc(about.video.src) + '"></video></div>' +
        (hasValue(about.video.caption) ? '<figcaption>' + esc(about.video.caption) + '</figcaption>' : "")
      : featureImage(about.photo, about.photoAlt, about.photoFallback, about.photoFallbackAlt,
        'width="800" height="600" loading="lazy" decoding="async" referrerpolicy="no-referrer"')) +
    "</figure></div></section>";

  /* care team — inverse band */
  var team = data.team || {};
  html += '<section class="section team" id="team"><div class="wrap team__inner">' +
    '<div class="team__copy">' +
    (hasValue(team.eyebrow) ? '<p class="section-label eyebrow--light">' + esc(team.eyebrow) + "</p>" : "") +
    "<h2>" + esc(team.title || l.teamTitle) + "</h2>" +
    '<p class="team__intro">' + esc(team.intro || "") + "</p>" +
    (hasValue(team.bio) ? '<p class="team__intro">' + esc(team.bio) + "</p>" : "") +
    (team.points && team.points.length
      ? '<ul class="tick-list tick-list--light">' + team.points.map(function (p) {
          return "<li>" + icon("check") + "<span>" + esc(p) + "</span></li>";
        }).join("") + "</ul>"
      : "") +
    (team.bioLink || team.artworkLink
      ? '<div class="btn-row">' +
        actionLink(httpUrl(team.bioLink), "btn", esc(team.bioLabel || "")) +
        actionLink(httpUrl(team.artworkLink), "btn btn--outline", esc(team.artworkLabel || "")) +
        "</div>"
      : "") +
    "</div>" +
    '<figure class="team__media" data-reveal>' +
    (hasValue(team.photo) ? '<img src="' + esc(team.photo) + '" alt="' + esc(team.photoAlt || "") + '" width="640" height="800" loading="lazy">' : "") +
    (hasValue(team.photo) && hasValue(team.photoCaption) ? "<figcaption>" + esc(team.photoCaption) + "</figcaption>" : "") +
    "</figure></div></section>";

  var gallery = data.gallery;
  if (gallery && gallery.links && gallery.links.length) {
    html += '<section class="section gallery" id="gallery"><div class="wrap">' +
      head("", gallery.title, gallery.intro) +
      '<div class="gallery__links">' +
      gallery.links.map(function (item) {
        return actionLink(httpUrl(item.url), "gallery__link", "<span>" + esc(item.label) + "</span>" + icon("arrow"));
      }).join("") + "</div></div></section>";
  }

  /* Booking links use the practice's published contact channels. */
  html += '<section class="section lead" id="booking"><div class="wrap"><div class="lead__inner">' +
    '<div class="lead__copy">' + head(l.bookingEyebrow, l.bookingTitle, l.bookingLead) + "</div>" +
    '<div class="lead__actions">' +
    actionLink(bookingHref, "btn", esc(l.bookingOnline)) +
    actionLink(phoneHref, "btn btn--ghost", esc(l.call)) +
    "</div></div></div></section>";

  html += '<section class="section plan" id="faq"><div class="wrap">' +
    '<div class="faq"><h3>' + esc(l.faqTitle) + "</h3>" +
    (hasValue(l.faqLead) ? '<p class="faq__lead">' + esc(l.faqLead) + "</p>" : "") +
    '<div class="faq__items">' + (function () {
      var faqs = (data.faq || []).filter(function (q) { return hasValue(q.q) && hasValue(q.a); });
      if (!faqs.length) faqs = [{ q: l.faqEmptyQuestion, a: l.faqEmpty }];
      return faqs.map(function (q) {
        return '<details class="faq-item"><summary>' + esc(q.q) + "</summary><p>" + esc(q.a) + "</p></details>";
      }).join("");
    })() + "</div></div></div></section>";

  /* visit */
  html += '<section class="section visit" id="location"><div class="wrap visit__inner">' +
    '<div class="visit__copy">' +
    (hasValue(l.visitEyebrow) ? '<p class="section-label">' + esc(l.visitEyebrow) + "</p>" : "") +
    "<h2>" + esc(l.visitTitle) + "</h2>" +
    '<p class="visit__lead">' + esc(l.visitLead) + "</p>" +
    '<dl class="visit__facts">' +
    "<dt>" + esc(l.addressTitle) + "</dt><dd>" + esc(hasValue(b.address) ? b.address : l.detailsPending) + "</dd>" +
    (phoneHref ? "<dt>" + esc(l.phoneTitle) + '</dt><dd><a href="' + esc(phoneHref) + '">' + esc(b.phone) + "</a></dd>" : "") +
    "</dl>" +
    '<div class="visit__btns">' +
    (mapHref ? actionLink(mapHref, "btn btn--block btn--outline", icon("pin") + "<span>" + esc(l.directions) + "</span>") : "") +
    actionLink(smsHref, "btn btn--ghost", esc(l.textPractice)) +
    "</div></div>" +
    '<div class="map-panel" role="img" data-reveal aria-label="' + esc(l.mapTitle || "") + '">' +
    '<svg viewBox="0 0 600 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true" focusable="false">' +
    '<path d="M0 110h600M0 260h600M0 410h600M120 0v520M310 0v520M480 0v520" />' +
    '<path class="map-panel__road" d="M0 330c130 0 160-80 290-80s150 70 310 70" />' +
    "</svg>" +
    '<span class="map-panel__pin">' + icon("pin") + "</span>" +
    '<span class="map-panel__place">' + esc(hasValue(b.locality) ? b.locality : l.mapEmpty) + "</span>" +
    "</div></div></section>";

  html += "</main>";

  /* footer */
  html += '<footer class="footer"><div class="wrap footer__inner">' +
    '<div class="footer__brand"><a class="brand" href="#top">' + mark() + wordmark() + "</a>" +
    '<p>' + esc(b.tagline || "") + "</p></div>" +
    '<nav class="footer__col" aria-label="' + esc(l.footerExplore) + '"><h3>' + esc(l.footerExplore) + "</h3>" + navLinks + "</nav>" +
    '<div class="footer__col"><h3>' + esc(l.footerServices) + "</h3>" +
    treatments.map(function (t) { return '<a href="#treatments">' + esc(t.title) + "</a>"; }).join("") + "</div>" +
    '<div class="footer__col"><h3>' + esc(l.footerContact) + "</h3>" +
    (hasValue(b.address) ? "<span>" + esc(b.address) + "</span>" : "") +
    (phoneHref ? '<a href="' + esc(phoneHref) + '">' + esc(b.phone) + "</a>" : "") +
    actionLink(smsHref, "", esc(l.textPractice)) +
    (hasValue(b.email) ? actionLink("mailto:" + b.email, "", esc(l.emailPractice)) : "") +
    "</div>" +
    (data.media && hasValue(data.media.credit)
      ? '<p class="footer__credit">' + esc(data.media.credit) + "</p>"
      : "") +
    (hasValue(l.demoCredit) ? '<p class="footer__credit">' + esc(l.demoCredit) +
      (hasValue(l.demoEmail) ? " | " + actionLink("mailto:" + l.demoEmail, "", esc(l.demoEmail)) : "") + "</p>" : "") +
    "</div></footer>";

  app.innerHTML = html;
  app.querySelectorAll("img[data-fallback]").forEach(function (image) {
    function useFallback() {
      image.alt = image.dataset.fallbackAlt;
      image.src = image.dataset.fallback;
    }
    if (image.complete && !image.naturalWidth) useFallback();
    else image.addEventListener("error", useFallback, { once: true });
  });

  var practiceFilm = app.querySelector(".practice-film");
  if (practiceFilm) {
    var playFilm = practiceFilm.querySelector("button");
    var clip = practiceFilm.querySelector("video");
    var poster = practiceFilm.querySelector("img");
    var filmObserver;
    function startFilm(manual) {
      if (filmObserver) filmObserver.disconnect();
      if (!clip.hasAttribute("src")) clip.src = clip.dataset.src;
      clip.muted = true;
      clip.hidden = false;
      if (poster) poster.hidden = true;
      if (manual) clip.focus();
      playFilm.hidden = true;
      clip.play().catch(function () {
        if (manual) return;
        clip.hidden = true;
        if (poster) poster.hidden = false;
        playFilm.hidden = false;
      });
    }
    playFilm.addEventListener("click", function () { startFilm(true); });
    if ("IntersectionObserver" in window && window.matchMedia("(prefers-reduced-motion: no-preference)").matches) {
      filmObserver = new IntersectionObserver(function (entries) {
        if (entries[0].intersectionRatio >= 0.35) startFilm(false);
      }, { threshold: 0.35 });
      filmObserver.observe(practiceFilm);
    }
  }

  /* sticky mobile action bar */
  bar.innerHTML =
    (phoneHref
      ? actionLink(phoneHref, "btn btn--block btn--outline", icon("phone") + "<span>" + esc(l.call) + "</span>")
      : actionLink("#booking", "btn btn--block btn--outline", icon("calendar") + "<span>" + esc(l.navBook) + "</span>")) +
    (smsHref
      ? actionLink(smsHref, "btn btn--ghost", esc(l.textPractice))
      : actionLink("#location", "btn btn--ghost", esc(l.navContact)));

  var nav = document.getElementById("site-nav");
  var toggle = document.querySelector(".nav-toggle");
  function setNav(open, returnFocus) {
    if (!nav || !toggle) return;
    nav.classList.toggle("is-open", !!open);
    document.body.classList.toggle("nav-open", !!open);
    toggle.setAttribute("aria-expanded", open ? "true" : "false");
    toggle.setAttribute("aria-label", open ? l.menuClose : l.menuOpen);
    toggle.querySelector("span").innerHTML = icon(open ? "close" : "menu");
    if (open) {
      var firstLink = nav.querySelector("a");
      if (firstLink) {
        window.setTimeout(function () {
          if (nav.classList.contains("is-open")) firstLink.focus();
        }, 200);
      }
    } else if (returnFocus) {
      toggle.focus();
    }
  }
  if (toggle && nav) {
    toggle.addEventListener("click", function (event) {
      event.stopPropagation();
      setNav(toggle.getAttribute("aria-expanded") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest && e.target.closest("a")) setNav(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") setNav(false, true);
    });
    document.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest(".site-header")) setNav(false);
    });
  }

  if ("IntersectionObserver" in window && nav) {
    var sectionObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var links = nav.querySelectorAll("a");
        Array.prototype.forEach.call(links, function (link) { link.removeAttribute("aria-current"); });
        Array.prototype.forEach.call(links, function (link) {
          if (link.getAttribute("href") === "#" + entry.target.id) link.setAttribute("aria-current", "true");
        });
      });
    }, { rootMargin: "-35% 0px -55% 0px" });
    Array.prototype.forEach.call(document.querySelectorAll("main section[id]"), function (s) {
      sectionObserver.observe(s);
    });
  }

  /* restrained scroll reveal; no motion when the user asks for less */
  var revealNodes = app.querySelectorAll("[data-reveal]");
  var reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reducedMotion) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-visible");
        revealObserver.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: "0px 0px -40px 0px" });
    Array.prototype.forEach.call(revealNodes, function (node) { revealObserver.observe(node); });
  } else {
    Array.prototype.forEach.call(revealNodes, function (node) { node.classList.add("is-visible"); });
  }

})();
