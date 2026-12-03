/* gallery studio space — global script (used by every page)
   1. Picks the mobile or desktop background video (every page).
   2. Shrinks the logo on phones if needed so each line fits on one line. */
(function () {
  var mobile = window.matchMedia('(max-width: 767px)');

  /* ---------- 1. background video ---------- */
  var video = document.querySelector('.bg-video');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  function pickVideo() {
    if (!video) return;
    var isMobile = mobile.matches;
    var src = isMobile ? video.dataset.mobile : video.dataset.desktop;
    video.poster = isMobile ? video.dataset.posterMobile : video.dataset.posterDesktop;

    // Visitors who turned on "reduce motion" see the still poster only.
    if (reduceMotion.matches) return;

    if (video.getAttribute('src') !== src) {
      // iPhones only autoplay video they are sure is muted and inline,
      // so set these directly before loading the file.
      video.muted = true;
      video.defaultMuted = true;
      video.playsInline = true;
      video.setAttribute('muted', '');
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.src = src;
      video.load();
      tryPlay();
    }
  }

  function tryPlay() {
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  // If the phone still blocked autoplay, start the video on the first
  // tap or scroll, and again whenever the visitor comes back to the tab.
  if (video) {
    ['touchstart', 'click', 'scroll'].forEach(function (evt) {
      window.addEventListener(evt, function () { if (video.paused) tryPlay(); }, { passive: true });
    });
    document.addEventListener('visibilitychange', function () {
      if (!document.hidden && video.paused) tryPlay();
    });
  }

  /* ---------- 2. fit the logo on phones ---------- */
  var logo = document.querySelector('.logo');
  function fitLogo() {
    if (!logo) return;
    logo.style.fontSize = '';                  // start from the size in style.css
    if (!mobile.matches) return;
    var edge = parseFloat(getComputedStyle(logo.closest('.site-header')).left) || window.innerWidth * 0.04;
    var available = (window.innerWidth - edge * 2) * 0.98;
    var widest = 0;
    logo.querySelectorAll('span').forEach(function (s) {
      var r = document.createRange();
      r.selectNodeContents(s);
      widest = Math.max(widest, r.getBoundingClientRect().width);
    });
    if (widest > available) {
      var size = parseFloat(getComputedStyle(logo).fontSize);
      logo.style.fontSize = (size * available / widest) + 'px';
    }
  }

  pickVideo();
  fitLogo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLogo);
  window.addEventListener('resize', fitLogo);
  if (mobile.addEventListener) mobile.addEventListener('change', function () { pickVideo(); fitLogo(); });
})();
