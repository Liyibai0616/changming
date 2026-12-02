/* 长明自习室 · 注册离线缓存（Service Worker）
   - file:// 双击打开时不启用（浏览器也不允许）
   - 本机开发（localhost）默认不启用，免得缓存干扰你改代码调试；想测试就在地址后加 ?sw */
(function () {
  if (!('serviceWorker' in navigator)) return;
  if (!/^https?:$/.test(location.protocol)) return;
  const local = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);
  if (local && !/[?&]sw(=|&|$)/.test(location.search)) return;
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('sw.js').catch(() => {});
  });
})();
