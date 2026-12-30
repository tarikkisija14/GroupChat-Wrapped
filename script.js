(function() {
  const slides = document.querySelectorAll('.slide');
  const counter = document.getElementById('counter');
  const progress = document.getElementById('progress');
  const overview = document.getElementById('overview');
  let current = 0, animating = false, overviewVisible = false;

  function updateUI() {
    counter.textContent = (current+1)+' / '+slides.length;
    progress.style.width = ((current+1)/slides.length*100)+'%';
    slides[current].querySelectorAll('.countup:not(.counted)').forEach(el => {
      el.classList.add('counted'); animateCount(el);
    });
  }
  function animateCount(el) {
    const target = parseInt(el.dataset.target), start = performance.now();
    function tick(now) {
      const pct = Math.min((now-start)/1500, 1);
      el.textContent = Math.round(target*(1-Math.pow(1-pct,3))).toLocaleString();
      if (pct < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }
  function goTo(index, dir) {
    if (animating || index === current || index < 0 || index >= slides.length) return;
    animating = true;
    const old = slides[current], next = slides[index];
    if (!dir) dir = index > current ? 'right' : 'left';
    old.classList.remove('active');
    old.classList.add(dir==='right' ? 'exiting-left' : 'exiting-right');
    next.classList.add(dir==='right' ? 'entering-right' : 'entering-left');
    setTimeout(() => {
      old.className = 'slide'; next.className = 'slide active';
      current = index; updateUI(); animating = false;
    }, 350);
  }
  function toggleOverview() {
    overviewVisible = !overviewVisible;
    if (overviewVisible) {
      overview.innerHTML = '';
      slides.forEach((s,i) => {
        const t = document.createElement('div');
        t.className = 'overview-thumb' + (i===current?' current':'');
        t.textContent = s.dataset.title||'Slide '+(i+1);
        t.onclick = () => { overviewVisible=false; overview.classList.remove('visible'); goTo(i); };
        overview.appendChild(t);
      });
      overview.classList.add('visible');
    } else overview.classList.remove('visible');
  }
  document.addEventListener('keydown', e => {
    if (overviewVisible && e.key!=='Escape') return;
    switch(e.key) {
      case 'ArrowRight': case 'ArrowDown': case ' ': e.preventDefault(); goTo(current+1,'right'); break;
      case 'ArrowLeft': case 'ArrowUp': e.preventDefault(); goTo(current-1,'left'); break;
      case 'Home': e.preventDefault(); goTo(0); break;
      case 'End': e.preventDefault(); goTo(slides.length-1); break;
      case 'Escape': e.preventDefault(); toggleOverview(); break;
    }
  });
  document.addEventListener('click', e => {
    if (overviewVisible || e.target.closest('.scroll-content')) return;
    const x = e.clientX/window.innerWidth;
    if (x > 0.65) goTo(current+1,'right'); else if (x < 0.35) goTo(current-1,'left');
  });
  let tx = 0, ty = 0, swiping = false;
  document.addEventListener('touchstart', e => { tx = e.touches[0].clientX; ty = e.touches[0].clientY; swiping = true; }, {passive: true});
  document.addEventListener('touchmove', e => {
    if (!swiping) return;
    const dx = Math.abs(e.touches[0].clientX - tx), dy = Math.abs(e.touches[0].clientY - ty);
    if (dy > dx * 1.2) swiping = false;
  }, {passive: true});
  document.addEventListener('touchend', e => {
    if (!swiping) return;
    const d = tx - e.changedTouches[0].clientX;
    if (Math.abs(d) > 40) { d > 0 ? goTo(current+1,'right') : goTo(current-1,'left'); }
    swiping = false;
  });
  slides[0].classList.add('active'); updateUI();
})();
