(() => {
  const section = document.querySelector('[data-blog-feed]');
  if (!section) return;

  const list = section.querySelector('.journal__posts');
  const status = section.querySelector('.journal__status');
  const retry = section.querySelector('.journal__retry');
  const english = document.documentElement.lang === 'en';
  const channel = 'wtf_starlight';
  const formatDate = new Intl.DateTimeFormat(english ? 'en-GB' : 'ru-RU', {
    day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Moscow',
  });
  let loading = false;

  function buildPost(post) {
    const item = document.createElement('li');
    const entry = document.createElement('a');
    entry.className = 'journal__entry';
    entry.href = `https://t.me/${channel}/${post.id}`;

    const date = document.createElement('time');
    date.dateTime = post.date;
    date.textContent = formatDate.format(new Date(post.date));
    entry.append(date);

    if (post.image === `assets/blog/${post.id}.jpg`) {
      const image = document.createElement('img');
      image.src = post.image;
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.addEventListener('error', () => image.remove());
      entry.append(image);
    }

    const text = typeof post.text === 'string' ? post.text.replace(/\s+/g, ' ').trim() : '';
    if (text) {
      const excerpt = document.createElement('p');
      excerpt.lang = 'ru';
      excerpt.textContent = text.length > 270 ? text.slice(0, 270).replace(/\s+\S*$/, '') + '…' : text;
      entry.append(excerpt);
    }

    const read = document.createElement('span');
    read.className = 'journal__read';
    read.textContent = english ? 'Read post' : 'Читать запись';
    entry.append(read);
    item.append(entry);
    return item;
  }

  async function loadFeed() {
    if (loading) return;
    loading = true;
    const restoreFocus = document.activeElement === retry;
    retry.hidden = true;
    status.hidden = false;
    status.textContent = english ? 'Loading posts…' : 'Загружаю записи…';
    list.setAttribute('aria-busy', 'true');
    try {
      const response = await fetch('data/telegram.json', { cache: 'no-cache' });
      if (!response.ok) throw new Error('Feed unavailable');
      const feed = await response.json();
      if (feed.channel !== channel || !Array.isArray(feed.posts)) throw new Error('Invalid feed');
      const posts = feed.posts
        .filter(post => Number.isSafeInteger(post?.id) && typeof post.date === 'string'
          && Number.isFinite(Date.parse(post.date)) && (post.text || post.image))
        .sort((a, b) => b.id - a.id)
        .slice(0, 3);
      if (!posts.length) throw new Error('Empty feed');
      list.replaceChildren(...posts.map(buildPost));
      status.hidden = true;
      if (restoreFocus) list.querySelector('a')?.focus({ preventScroll: true });
    } catch {
      status.textContent = english ? 'Posts could not load. The channel is available on Telegram.' :
        'Записи не загрузились. Канал можно открыть в Telegram.';
      retry.hidden = false;
      if (restoreFocus) retry.focus({ preventScroll: true });
    } finally {
      loading = false;
      list.removeAttribute('aria-busy');
    }
  }

  retry.addEventListener('click', loadFeed);
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      observer.disconnect();
      loadFeed();
    }, { rootMargin: '380px 0px' });
    observer.observe(section);
  } else {
    loadFeed();
  }
})();
