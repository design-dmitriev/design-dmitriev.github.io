(() => {
  const presentation = document.querySelector('.gq-site-presentation');
  const film = presentation?.querySelector('video');
  if (!film || !('IntersectionObserver' in window)) return;

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const minimumVisible = 0.4;
  const scenes = [...presentation.querySelectorAll('[data-film-start]')].map(figure => ({
    figure,
    start: Number(figure.dataset.filmStart),
  })).reverse();
  let currentScene;

  let visible = false;
  let failed = false;

  function updateCaption() {
    const nextScene = scenes.find(scene => scene.start <= film.currentTime);
    if (!nextScene || nextScene === currentScene) return;
    currentScene?.figure.classList.remove('is-film-scene');
    nextScene.figure.classList.add('is-film-scene');
    currentScene = nextScene;
  }

  function updatePlayback() {
    if (failed || reducedMotion.matches || !visible || document.hidden) {
      film.pause();
      return;
    }

    if (!film.hasAttribute('src')) film.src = film.dataset.src;
    if (!film.ended) film.play().catch(() => {
      if (film.error) showStills();
    });
  }

  function showStills() {
    failed = true;
    presentation.classList.remove('is-film');
  }

  function updateMotion() {
    presentation.classList.toggle('is-film', !reducedMotion.matches && !failed);
    updatePlayback();
  }

  const observer = new IntersectionObserver(([entry]) => {
    const wasVisible = visible;
    visible = entry.intersectionRatio >= minimumVisible;
    if (visible && !wasVisible && film.ended) film.currentTime = 0;
    updatePlayback();
  }, { threshold: minimumVisible });

  film.addEventListener('error', showStills);
  film.addEventListener('timeupdate', updateCaption);
  document.addEventListener('visibilitychange', updatePlayback);
  reducedMotion.addEventListener('change', updateMotion);
  updateCaption();
  updateMotion();
  observer.observe(presentation);
})();
