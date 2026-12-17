(() => {
  const format = new Intl.DateTimeFormat('ru-RU', {
    timeZone: 'Europe/Moscow', numberingSystem: 'latn',
    hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
  });
  const clocks = Array.from(document.querySelectorAll('.msk')).map(node => ({
    time: node.querySelector('time'),
    hour: node.querySelector('[data-clock-hand="hour"], #hour24'),
    minute: node.querySelector('[data-clock-hand="minute"], #min24')
  })).filter(clock => clock.time && clock.hour && clock.minute);
  if (!clocks.length) return;
  let timer;
  function tick() {
    clearTimeout(timer);
    const now = new Date();
    const parts = Object.fromEntries(format.formatToParts(now).map(({type, value}) => [type, value]));
    const h = Number(parts.hour), m = Number(parts.minute);
    const label = parts.hour + ':' + parts.minute;
    for (const clock of clocks) {
      clock.time.textContent = clock.time.dateTime = label;
      clock.hour.setAttribute('transform', 'rotate(' + ((h % 12) * 30 + m / 2) + ' 40 40)');
      clock.minute.setAttribute('transform', 'rotate(' + m * 6 + ' 40 40)');
    }
    timer = setTimeout(tick, 60020 - (now.getTime() % 60000));
  }
  tick();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) tick(); });
})();
