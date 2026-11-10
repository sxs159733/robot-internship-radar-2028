/* 机器人实习机会筛选计划 · 站点交互
   无外部依赖：阅读进度 / 章节高亮 / 移动端目录 / 返回顶部 */
(function () {
  'use strict';

  var progress = document.getElementById('progress');
  var toTop = document.getElementById('toTop');
  var tocMobile = document.getElementById('tocMobile');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('[data-sec]'));
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));

  /* ---------- 阅读进度 ---------- */
  var ticking = false;
  function updateProgress() {
    var doc = document.documentElement;
    var scrollable = doc.scrollHeight - doc.clientHeight;
    var pct = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
    progress.style.width = Math.min(100, Math.max(0, pct)) + '%';
    if (window.scrollY > 420) { toTop.classList.add('show'); }
    else { toTop.classList.remove('show'); }
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { window.requestAnimationFrame(updateProgress); ticking = true; }
  }, { passive: true });
  window.addEventListener('resize', updateProgress, { passive: true });
  updateProgress();

  /* ---------- 章节高亮 ---------- */
  function setActive(id) {
    navLinks.forEach(function (a) {
      if (a.getAttribute('data-sec') === id) { a.classList.add('active'); }
      else { a.classList.remove('active'); }
    });
  }

  if ('IntersectionObserver' in window && sections.length) {
    var visible = {};
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { visible[e.target.id] = e.isIntersecting ? e.intersectionRatio : 0; });
      var best = null, bestRatio = 0;
      sections.forEach(function (s) {
        var r = visible[s.id] || 0;
        if (r > bestRatio) { bestRatio = r; best = s.id; }
      });
      if (best) { setActive(best); }
      else {
        // 位于 hero 顶部时默认高亮第一章
        var first = sections[0];
        if (first && window.scrollY < first.offsetTop - 160) { setActive('overview'); }
      }
    }, { rootMargin: '-84px 0px -55% 0px', threshold: [0, 0.1, 0.25, 0.5, 0.75, 1] });
    sections.forEach(function (s) { observer.observe(s); });
  }

  /* ---------- 移动端目录：点击后收起并高亮 ---------- */
  navLinks.forEach(function (a) {
    a.addEventListener('click', function () {
      setActive(a.getAttribute('data-sec'));
      if (tocMobile && tocMobile.open) { tocMobile.open = false; }
    });
  });

  /* ---------- 返回顶部 ---------- */
  toTop.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });

  /* ---------- 首次进入带 hash 时高亮对应章节 ---------- */
  if (window.location.hash && window.location.hash.length > 1) {
    setActive(window.location.hash.slice(1));
  } else {
    setActive('overview');
  }
})();
