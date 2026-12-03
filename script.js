/* gallery studio space — global script (used by every page)
   1. Background videos: picks mobile/desktop, switches on each click.
   2. Shrinks the logo on phones if needed so each line fits on one line. */
(function () {
  var mobile = window.matchMedia('(max-width: 767px)');

  /* ---------- 1. background videos ----------
     List your videos here, in order. Each click or tap anywhere on the
     page switches to the next one, and the next page remembers it.
     To add a video: put it in media/ and add a line below. */
  var VIDEOS = [
    { desktop: 'media/bg-desktop.mp4', mobile: 'media/bg-mobile.mp4', still: 'media/poster-desktop.jpg' },
    { desktop: 'media/bg-2.mp4',       mobile: 'media/bg-2.mp4',      still: 'media/poster-2.jpg' }
  ];

  var video = document.querySelector('.bg-video');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // Works out the site's main folder from where script.js lives,
  // so the same list works on every page.
  var me = document.currentScript || document.querySelector('script[src$="script.js"]');
  var base = me ? me.src.replace(/script\.js(\?.*)?$/, '') : '';

  var current = 0;
  try { current = parseInt(sessionStorage.getItem('gss-video'), 10) || 0; } catch (e) {}
  if (current >= VIDEOS.length || current < 0) current = 0;

  function tryPlay() {
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }

  function showVideo() {
    if (!video) return;
    var item = VIDEOS[current];
    var src = base + (mobile.matches ? item.mobile : item.desktop);
    video.poster = base + item.still;

    // Visitors who turned on "reduce motion" see the still only.
    if (reduceMotion.matches) return;
    if (video.src === src) return;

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

  function nextVideo() {
    current = (current + 1) % VIDEOS.length;
    try { sessionStorage.setItem('gss-video', current); } catch (e) {}
    showVideo();
  }

  if (video) {
    // any click or tap switches to the next video
    document.addEventListener('click', nextVideo);

    // if the phone blocked autoplay, start on the first touch or scroll,
    // and again whenever the visitor comes back to the tab
    ['touchstart', 'scroll'].forEach(function (evt) {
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

  showVideo();
  fitLogo();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitLogo);
  window.addEventListener('resize', fitLogo);
  if (mobile.addEventListener) mobile.addEventListener('change', function () { showVideo(); fitLogo(); });
})();
