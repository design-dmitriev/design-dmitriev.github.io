(() => {
  const page = document.querySelector('.editor-flow');
  if (!page) return;

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const chapters = [...document.querySelectorAll('[data-chapter]')];
  const worksLink = document.querySelector('.portfolio-chrome__work');
  const contactLink = document.querySelector('.portfolio-chrome__contact');
  const blogLink = document.querySelector('.portfolio-chrome__blog');
  const hero = document.querySelector('.personal-hero');
  const travel = document.querySelector('[data-travel-preview]');
  const atmosphere = document.querySelector('.portfolio-atmosphere');
  const openingInk = { x: 3.5, y: -2, light: .87, color: [19, 23, 229] };
  const chapterInk = {
    gq: { x: 1, y: 1.5, light: .68, color: [103, 55, 168], drift: [-2, 1] },
    kupi: { x: -3, y: -2, light: .70, color: [181, 83, 35], drift: [8, 6] },
    photo: { x: -4, y: -5, light: .53, color: [68, 93, 150], drift: [3, 4] },
    blog: { x: -1, y: 2, light: .69, color: [36, 155, 223], drift: [4, -2] },
    contact: openingInk,
  };
  const clamp = value => Math.max(0, Math.min(1, value));
  const mix = (a, b, progress) => a + (b - a) * progress;

  function updateAtmosphere(positions, viewport, active) {
    if (!atmosphere) return;
    if (reducedMotion.matches) {
      atmosphere.style.removeProperty('--ink-x');
      atmosphere.style.removeProperty('--ink-y');
      const ink = chapterInk[active?.dataset.chapter] || openingInk;
      atmosphere.style.setProperty('--ink-light', ink.light);
      atmosphere.style.setProperty('--ink-color', `rgb(${ink.color.join(' ')})`);
      return;
    }

    const frames = [{ position: -scrollY, ink: openingInk }];
    positions.forEach((top, index) => {
      const ink = chapterInk[chapters[index].dataset.chapter];
      if (!ink) return;
      const entry = top - viewport * .52;
      const exit = positions[index + 1] - viewport * .96;
      frames.push({ position: entry, ink });
      if (ink.drift && exit > entry) {
        const [dx, dy] = ink.drift;
        frames.push({ position: exit, ink: { ...ink, x: ink.x + dx, y: ink.y + dy } });
      }
    });
    const next = frames.findIndex(frame => frame.position > 0);
    const end = next < 0 ? frames.at(-1) : frames[next];
    const start = next > 0 ? frames[next - 1] : end;
    const amount = start === end ? 1 : clamp(-start.position / (end.position - start.position));
    const progress = amount * amount * (3 - 2 * amount);
    atmosphere.style.setProperty('--ink-x', mix(start.ink.x, end.ink.x, progress).toFixed(2) + '%');
    atmosphere.style.setProperty('--ink-y', mix(start.ink.y, end.ink.y, progress).toFixed(2) + '%');
    atmosphere.style.setProperty('--ink-light', mix(start.ink.light, end.ink.light, progress).toFixed(3));
    const color = start.ink.color.map((channel, index) => Math.round(mix(channel, end.ink.color[index], progress)));
    atmosphere.style.setProperty('--ink-color', `rgb(${color.join(' ')})`);
  }

  let chapterPending = false;
  function updateChapter() {
    chapterPending = false;
    const viewport = innerHeight;
    const positions = chapters.map(chapter => chapter.getBoundingClientRect().top);
    const active = chapters[positions.findLastIndex(top => top <= viewport * .63)];
    page.dataset.activeChapter = active?.dataset.chapter || '';

    const current = active?.id === 'contact' ? contactLink : active?.id === 'blog' ? blogLink : active ? worksLink : null;
    for (const link of [worksLink, contactLink, blogLink]) {
      if (!link) continue;
      if (link === current) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }

    updateAtmosphere(positions, viewport, active);
    if (reducedMotion.matches) {
      hero?.style.removeProperty('--hero-progress');
      travel?.style.removeProperty('--travel-progress');
      return;
    }
    if (hero) {
      const box = hero.getBoundingClientRect();
      const progress = clamp(-box.top / Math.max(1, box.height * .82));
      hero.style.setProperty('--hero-progress', progress.toFixed(3));
    }
    if (travel) {
      const box = travel.getBoundingClientRect();
      const progress = clamp((viewport - box.top) / (viewport * .84));
      travel.style.setProperty('--travel-progress', progress.toFixed(3));
    }
  }

  function queueChapter() {
    if (chapterPending) return;
    chapterPending = true;
    requestAnimationFrame(updateChapter);
  }
  addEventListener('scroll', queueChapter, { passive: true });
  addEventListener('resize', queueChapter);
  reducedMotion.addEventListener('change', queueChapter);
  updateChapter();

  if (!('IntersectionObserver' in window)) return;

  const sceneObserver = new IntersectionObserver(entries => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      target.setAttribute('data-entered', '');
      sceneObserver.unobserve(target);
    }
  }, { rootMargin: '0px 0px -9% 0px' });

  for (const chapter of chapters) {
    chapter.setAttribute('data-motion-ready', '');
    for (const scene of chapter.querySelectorAll('[data-scene]')) sceneObserver.observe(scene);
  }

  const kupiPreview = document.querySelector('[data-kupi-preview]');
  if (kupiPreview) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting || entry.intersectionRatio < .25 || reducedMotion.matches) return;
      observer.disconnect();

      const trail = kupiPreview.querySelector('.kupi-preview__trail');
      const plane = kupiPreview.querySelector('.kupi-preview__plane');
      const length = trail.getTotalLength();
      trail.style.strokeDasharray = `${length} ${length}`;
      trail.style.strokeDashoffset = length;

      requestAnimationFrame(start => {
        kupiPreview.setAttribute('data-playing', '');
        function advance(now) {
          if (reducedMotion.matches) {
            kupiPreview.removeAttribute('data-playing');
            return;
          }

          const progress = clamp((now - start) / 10000);
          const distance = progress * length;
          const point = trail.getPointAtLength(distance);
          const before = trail.getPointAtLength(Math.max(0, distance - 6));
          const after = trail.getPointAtLength(Math.min(length, distance + 6));
          const angle = Math.atan2(after.y - before.y, after.x - before.x) * 180 / Math.PI;
          plane.setAttribute('transform', `translate(${point.x} ${point.y}) rotate(${angle})`);
          trail.style.strokeDashoffset = length - Math.max(0, distance - 11);
          if (progress < 1) requestAnimationFrame(advance);
        }
        advance(start);
      });
    }, { threshold: .25 });
    observer.observe(kupiPreview);
  }

  function bindPreview(film) {
    const toggle = film.closest('figure')?.querySelector('.case-preview__toggle');
    if (!toggle) return;

    const playLabel = toggle.getAttribute('aria-label');
    const pauseLabel = toggle.dataset.labelPause;
    const widePoster = film.getAttribute('poster');
    const compactPoster = film.dataset.posterCompact;
    const compactScreen = matchMedia('(max-width: 620px)');

    function syncPoster() {
      film.poster = compactScreen.matches ? compactPoster : widePoster;
    }
    if (compactPoster) {
      syncPoster();
      compactScreen.addEventListener('change', syncPoster);
    }

    let visible = false;
    let playbackChoice = null;

    function renderToggle() {
      const playing = !film.paused;
      toggle.toggleAttribute('data-playing', playing);
      toggle.setAttribute('aria-label', playing ? pauseLabel : playLabel);
    }

    function syncPreview() {
      if (!visible || document.hidden || !(playbackChoice ?? !reducedMotion.matches)) {
        film.pause();
        return;
      }
      if (film.paused) film.play().catch(renderToggle);
    }

    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      playbackChoice = film.paused;
      if (playbackChoice) film.play().catch(renderToggle);
      else film.pause();
    });
    film.addEventListener('play', renderToggle);
    film.addEventListener('pause', renderToggle);
    film.addEventListener('error', () => { toggle.hidden = true; });
    document.addEventListener('visibilitychange', syncPreview);
    reducedMotion.addEventListener('change', syncPreview);

    const previewObserver = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= .43;
      syncPreview();
    }, { threshold: .43 });
    previewObserver.observe(film);
  }

  document.querySelectorAll('[data-preview-film]').forEach(bindPreview);
})();
