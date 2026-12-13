(() => {
  const viewer = document.querySelector('.photo-viewer');
  const gallery = [...document.querySelectorAll('a[data-photo]')];
  if (!viewer?.showModal || gallery.length === 0) return;

  const picture = viewer.querySelector('img');
  const caption = viewer.querySelector('figcaption');
  const buttons = [...viewer.querySelectorAll('[data-step]')];
  let current = 0;

  function show(index) {
    current = Math.min(gallery.length - 1, Math.max(0, index));
    const link = gallery[current];
    const description = link.querySelector('img').alt;
    picture.alt = description;
    picture.src = link.href;
    caption.textContent = `${current + 1} / ${gallery.length} · ${description}`;
    buttons[0].disabled = current === 0;
    buttons[1].disabled = current === gallery.length - 1;
  }

  gallery.forEach((link, index) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(index);
    viewer.showModal();
  }));

  for (const button of buttons) {
    button.addEventListener('click', () => show(current + Number(button.dataset.step)));
  }

  viewer.addEventListener('keydown', event => {
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    show(current + (event.key === 'ArrowLeft' ? -1 : 1));
  });
  viewer.addEventListener('click', event => {
    if (event.target !== viewer) return;
    const box = viewer.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) viewer.close();
  });
})();
