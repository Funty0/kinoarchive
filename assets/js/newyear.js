/* Новогоднее оформление: ставит <html class="ny"> (праздничный фон) и пускает за содержимым тусклый снег.
   Стили — в assets/css/newyear.css.
   ВРЕМЕННОЕ: с 15 января 2027 ничего не делает; после этого удалить оба файла и строки с ними в пяти страницах. */
(() => {
  if (Date.now() >= new Date(2027, 0, 15).getTime()) return;
  document.documentElement.classList.add('ny');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls) => {
    const el = document.createElement(tag);
    el.className = cls;
    el.setAttribute('aria-hidden', 'true');
    return el;
  };

  // тусклый снег за содержимым страницы: мелкий, медленный, полупрозрачный.
  // Бережёт процессор: каждый кадр снега — это пересборка всего экрана, а без видеокарты (часто на Linux)
  // её делает процессор. Поэтому 30 кадров в секунду вместо 60–144 (снег медленный, разницы не видно),
  // холст в обычных пикселях даже на экранах с высокой плотностью (снежинки — размытые точки),
  // пауза в скрытой вкладке и под открытым окном (его размытый фон пересчитывался бы каждый кадр).
  if (!reduce) {
    const DENSITY = 70;  // снежинок на миллион пикселей экрана
    const FPS = 30;
    const LEVELS = [.12, .2, .3];  // прозрачность: снежинки рисуются тремя заливками, а не по одной
    const canvas = make('canvas', 'ny-snow');
    document.body.prepend(canvas);
    const ctx = canvas.getContext('2d');
    const flakes = [];
    let w = 0, h = 0, last = 0, running = false;
    const flake = (y) => ({ x: Math.random() * w, y, r: .6 + Math.random() * 1.4, v: 12 + Math.random() * 26,
      a: Math.random() * 6.3, k: Math.floor(Math.random() * LEVELS.length) });
    const resize = () => {
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w; canvas.height = h;
      const n = Math.round(w * h / 1e6 * DENSITY);
      while (flakes.length < n) flakes.push(flake(Math.random() * h));
      flakes.length = n;
    };
    const frame = (t) => {
      if (document.hidden) { running = false; return; }
      requestAnimationFrame(frame);
      if (t - last < 1000 / FPS - 4 || document.querySelector('.backdrop')) return;
      const dt = last ? Math.min((t - last) / 1000, .1) : 0;  // с: скорость не зависит от частоты кадров
      last = t;
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#fff';
      LEVELS.forEach((o, k) => {
        ctx.globalAlpha = o;
        ctx.beginPath();
        for (const f of flakes) {
          if (f.k !== k) continue;
          f.a += .7 * dt;
          f.y += f.v * dt;
          f.x += Math.sin(f.a) * 8 * dt;
          if (f.y > h + 3) Object.assign(f, flake(-3), { k });
          ctx.moveTo(f.x + f.r, f.y);
          ctx.arc(f.x, f.y, f.r, 0, 6.3);
        }
        ctx.fill();
      });
    };
    const start = () => {
      if (running || document.hidden) return;
      running = true;
      last = 0;  // после паузы снег продолжает с того же места, без рывка
      requestAnimationFrame(frame);
    };
    resize();
    addEventListener('resize', resize);
    document.addEventListener('visibilitychange', start);
    start();
  }
})();
