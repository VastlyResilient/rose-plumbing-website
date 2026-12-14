(function () {
  var s = document.querySelector('.ledger'); if (!s) return;
  var st = s.querySelector('.lb__statement');
  if (st) {
    var words = st.textContent.trim().split(/\s+/); st.setAttribute('aria-label', st.textContent.trim()); st.textContent = '';
    words.forEach(function (w, i) { var e = document.createElement('span'); e.className = 'w'; e.setAttribute('aria-hidden', 'true'); e.textContent = w; e.style.transitionDelay = (0.15 + i * 0.045).toFixed(3) + 's'; st.appendChild(e); if (i < words.length - 1) st.appendChild(document.createTextNode(' ')); });
  }
  if (!('IntersectionObserver' in window)) { s.classList.add('in'); return; }
  var io = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { s.classList.add('in'); io.disconnect(); } }, { threshold: 0.25 });
  io.observe(s);
})();
