// The students come up when they are seen, and the three small tasks.
(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .25 });
  $$('.students, .tile').forEach(e => seen.observe(e));

  const area = $('.try');
  if (!area) return;
  const colours = { writing: 'var(--writing)', listening: 'var(--listening)', grammar: 'var(--grammar)' };
  const tabs = $$('[role=tab]', area), audio = $('audio', area);
  const show = tab => {
    tabs.forEach(t => { const on = t === tab; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; $('#' + t.getAttribute('aria-controls')).hidden = !on; });
    area.style.backgroundColor = colours[tab.dataset.task];
    audio.pause();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(t));
    t.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { const n = tabs[(i + d + tabs.length) % tabs.length]; show(n); n.focus(); } });
  });
  const verdict = (box, right, text) => { box.hidden = false; box.className = 'verdict ' + (right ? 'good' : 'bad'); box.innerHTML = '<b></b><span></span>'; box.firstChild.textContent = right ? 'Correct!' : 'Not This Time'; box.lastChild.textContent = text; };

  // Build a Sentence
  {
    const task = $('#t-writing'), reply = $('.reply', task), pool = $('.pool', task), check = $('.check', task), out = $('.verdict', task), q = $('.q', task);
    const chips = $$('.chip', pool), order = ['0', '1', '2', '3'];
    const placed = () => $$('.chip', reply);
    const refresh = () => { q.hidden = !placed().length; check.disabled = placed().length < 4; };
    const reset = () => { task.classList.remove('is-right', 'is-wrong'); chips.forEach(c => { c.classList.remove('bad'); c.disabled = false; pool.append(c); }); out.hidden = true; pool.hidden = false; check.textContent = 'Check'; refresh(); };
    chips.forEach(c => c.addEventListener('click', () => { c.parentNode === pool ? reply.insertBefore(c, q) : pool.append(c); refresh(); }));
    check.addEventListener('click', () => {
      if (!out.hidden) return reset();
      const now = placed(), right = now.every((c, i) => c.dataset.n === order[i]);
      now.forEach((c, i) => { c.disabled = true; c.style.setProperty('--i', i); c.classList.toggle('bad', c.dataset.n !== order[i]); });
      task.classList.add(right ? 'is-right' : 'is-wrong');
      pool.hidden = true;
      verdict(out, right, right ? 'After “Could you tell me”, the verb goes last.' : '“Could you tell me where the library is?” After “Could you tell me”, the verb goes last.');
      check.textContent = 'Try Again';
    });
    refresh();
  }
  // Choose a Response
  {
    const task = $('#t-listening'), play = $('.play', task), wave = $('.wave', task), said = $('.said', task), opts = $$('.opt', task), out = $('.verdict', task);
    const peaks = [8,8,8,22,44,42,28,30,28,20,32,22,30,24,32,28,24,8,18,16,8,18,22,20,22,16,12,14,10,8,8,8,8,8,8];
    wave.innerHTML = peaks.map(h => `<i style="height:${h}px"></i>`).join('');
    const bars = [...wave.children], icon = d => play.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="#fff"/></svg>`;
    const P = 'M7 4.500v15l12.500-7.500z', S = 'M6 6h12v12H6z', reveal = () => { $('.opts', task).hidden = false; };
    icon(P);
    const paint = () => { const p = audio.duration ? audio.currentTime / audio.duration : 0; bars.forEach((b, i) => b.classList.toggle('on', i / bars.length < p)); if (!audio.paused) requestAnimationFrame(paint); };
    play.addEventListener('click', () => { if (audio.paused) { audio.currentTime = 0; audio.play().then(paint).catch(reveal); } else audio.pause(); });
    audio.addEventListener('play', () => { icon(S); play.setAttribute('aria-label', 'Stop'); });
    audio.addEventListener('pause', () => { icon(P); play.setAttribute('aria-label', 'Listen again'); });
    audio.addEventListener('ended', reveal);
    audio.addEventListener('error', reveal);
    opts.forEach((o, i) => o.addEventListener('click', () => {
      audio.pause();
      opts.forEach((x, k) => { x.disabled = true; x.classList.toggle('good', k === 1); x.classList.toggle('bad', k === i && i !== 1); });
      wave.hidden = true; said.hidden = false;
      verdict(out, i === 1, 'Only “Not until ten, I think” gives a time.');
    }));
  }
  // Spot the right form
  {
    const task = $('#t-grammar'), gap = $('.gap', task), opts = $$('.opt', task), out = $('.verdict', task);
    opts.forEach((o, i) => o.addEventListener('click', () => {
      opts.forEach((x, k) => { x.disabled = true; x.classList.toggle('good', k === 1); x.classList.toggle('bad', k === i && i !== 1); });
      gap.textContent = 'has'; gap.classList.add('full');
      verdict(out, i === 1, '“Each” is singular, even before a plural noun: each … has.');
    }));
  }
})();
