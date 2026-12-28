// The deck on this page: every key changes something on the little PC, like the real one.
{
  const $ = (q, at = document) => at.querySelector(q), body = document.body, pc = $('#pc');
  const icon = n => `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const names = {chrome: 'Chrome', excel: 'Excel', code: 'VS Code', obs: 'OBS Studio'};
  const files = {chrome: 'chrome', excel: 'excel', code: 'vs-code', obs: 'obs-studio'};
  const keys = [
    {id: 'chrome', app: 1, a: '#fff', b: '#eceff6'}, {id: 'excel', app: 1, a: '#2f7a52', b: '#12432a'}, {id: 'code', app: 1, a: '#2f6d94', b: '#12324a'},
    {id: 'cat', html: '<img src="img/cat-loop.gif" alt="">', name: 'A GIF of a cat with headphones'},
    {id: 'mic', icon: 'mic'}, {id: 'volume', icon: 'volume'}, {id: 'play', icon: 'play'},
    {id: 'scene', icon: 'layers'}, {id: 'live', icon: 'live'}, {id: 'lock', icon: 'lock', label: 'Lock PC'},
    {id: 'time', html: '<span class="day"></span><time></time>', name: 'Clock'},
  ];
  $('#grid').innerHTML = keys.map(k => `<button class="key ${k.id === 'cat' || k.id === 'time' ? k.id : ''}${k.a === '#fff' ? ' w' : ''}" id="k-${k.id}"${k.a ? ` style="--a:${k.a};--b:${k.b}"` : ''} aria-label="${k.name || k.label || names[k.id] || k.id}">${k.html || (k.app ? `<img src="img/${files[k.id]}.png" alt="">` : icon(k.icon)) + `<span>${k.label || names[k.id] || ''}</span>`}</button>`).join('');
  $('#apps').innerHTML = Object.keys(names).map(n => `<img src="img/${files[n]}.png" alt="" data-t="${n}">`).join('');
  $('#cells').innerHTML = ['', 'Mon', 'Tue', 'Wed', 'Thu', 'Hours', '6.5', '7', '5', '8', 'Calls', '3', '1', '4', '2', 'Coffee', '2', '3', '2', '4', 'Steps', '4 100', '6 230', '3 890', '7 450', 'Walks', '1', '2', '1', '2'].map(t => `<span>${t}</span>`).join('');
  $('#lines').innerHTML = [[26, 0, '#c792ea'], [48, 3, '#dfe4ee'], [38, 6, '#7fdbca'], [56, 6, '#f6b26b'], [30, 6, '#82aaff'], [20, 3, '#dfe4ee'], [0, 0, '#0000'], [34, 0, '#c792ea'], [52, 3, '#7fdbca'], [42, 3, '#dfe4ee'], [16, 0, '#dfe4ee']].map(([w, m, c]) => `<i style="--w:${w}%;--m:${m}cqw;--c:${c}"></i>`).join('');
  $('#does').innerHTML = [
    ['globe', 'Open anything', 'Apps, websites, files and folders.'],
    ['keyboard', 'Press a shortcut', 'Any keys you would press yourself, in one tap.'],
    ['mail', 'Type for you', 'An address, a reply or a line of code.'],
    ['volume', 'Change the sound', 'Louder, quieter, play, pause and skip.'],
    ['live', 'Run your stream', 'Scenes, audio and recording in OBS, Streamlabs and TikTok LIVE Studio.'],
    ['folder', 'Hold more keys', 'Put a whole page of keys behind one.'],
    ['layers', 'Follow your apps', 'Another app in front, another set of keys.'],
    ['lock', 'Look after the PC', 'Lock it, put it to sleep or take a screenshot.'],
  ].map(([i, t, d]) => `<li><span>${icon(i)}</span><h3>${t}</h3><p>${d}</p></li>`).join('');

  let muted = false, volume = 60, playing = false, live = 0, camera = false, open = ['chrome', 'obs'], pillOff;
  const say = t => { $('#said').textContent = t; };
  const label = (id, i, t) => { const k = $('#k-' + id); if (i) $('use', k).setAttribute('href', '#i-' + i); $('span', k).textContent = t; k.setAttribute('aria-label', t); };
  const pill = (i, html, red) => {
    const p = $('#pill'); $('use', p).setAttribute('href', '#i-' + i); $('span', p).innerHTML = html;
    p.className = 'pill on' + (red ? ' red' : ''); clearTimeout(pillOff);
    if (!red) pillOff = setTimeout(() => p.classList.remove('on'), 1500);
  };
  const clock = n => `${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}`;
  const windows = () => {
    for (const w of pc.querySelectorAll('.win')) { const z = open.indexOf(w.dataset.app); w.classList.toggle('on', z >= 0); w.style.zIndex = z + 1; }
    for (const t of pc.querySelectorAll('[data-t]')) t.classList.toggle('on', open.includes(t.dataset.t));
  };
  const front = a => { open = [...open.filter(x => x !== a), a]; windows(); };
  const showLive = () => { const t = live ? clock(Math.floor((Date.now() - live) / 1000)) : ''; $('#onair').textContent = t && 'LIVE ' + t; label('live', 'live', t || 'Go live'); $('#k-live').classList.toggle('red', !!live); };
  const showScene = () => { $('.game').classList.toggle('on', !camera); $('.cam').classList.toggle('on', camera); $('#scene').textContent = 'Scene: ' + (camera ? 'Camera' : 'Game'); label('scene', 'layers', camera ? 'Camera' : 'Game'); };
  const lock = on => { body.classList.toggle('lock', on); $('#unlock').hidden = !on; for (const k of document.querySelectorAll('.key')) k.disabled = on; say(on ? 'The PC is locked, so the keys do nothing.' : 'Unlocked. The keys are back.'); if (on) $('#unlock').focus({preventScroll: true}); };
  const now = () => {
    const d = new Date(), t = d.toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}).replace(/\s?[AP]M/i, ''), day = d.toLocaleDateString('en', {weekday: 'long', month: 'long', day: 'numeric'});
    for (const e of document.querySelectorAll('.screen time,.key time')) e.textContent = t;
    for (const e of document.querySelectorAll('.day')) e.textContent = day;
    if (live) showLive();
  };

  const setMic = on => {
    muted = on; body.classList.toggle('muted', on);
    label('mic', on ? 'mic-off' : 'mic', on ? 'Muted' : 'Mic on'); $('#k-mic').classList.toggle('red', on);
    const b = $('#bigmic'); $('use', b).setAttribute('href', on ? '#i-mic-off' : '#i-mic'); $('span', b).textContent = on ? 'Muted' : 'Mic on'; b.setAttribute('aria-pressed', on);
    $('#traymic use').setAttribute('href', on ? '#i-mic-off' : '#i-mic');
    pill(on ? 'mic-off' : 'mic', on ? 'Microphone muted' : 'Microphone on', on);
  };
  // Muted as soon as the finger lands. Whether it was a tap shows when it lifts.
  const micKey = k => {
    let was = null, held = false, timer;
    const down = () => { if (was !== null || k.disabled) return; was = muted; held = false; k.classList.add('down'); setMic(true); timer = setTimeout(() => { held = true; say('Muted while you hold it.'); }, 450); };
    const up = ok => { if (was === null) return; clearTimeout(timer); k.classList.remove('down'); setMic(ok ? (held ? false : !was) : was); if (ok) say(held ? 'You let go, so the mic is on.' : muted ? 'Muted until you tap again.' : 'The mic is on.'); was = null; };
    k.addEventListener('pointerdown', e => { if (e.button) return; k.setPointerCapture(e.pointerId); down(); });
    k.addEventListener('pointerup', () => up(true)); k.addEventListener('pointercancel', () => up(false));
    k.addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); down(); } });
    k.addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'Enter') up(true); });
    k.addEventListener('blur', () => up(false)); k.addEventListener('contextmenu', e => e.preventDefault());
  };
  micKey($('#k-mic')); micKey($('#bigmic'));

  const act = {
    volume() { volume = volume >= 100 ? 20 : volume + 20; label('volume', 'volume', `Volume ${volume}%`); pill('volume', `${volume}%<u style="--v:${volume}%"></u>`); say(`The PC is at ${volume}% now.`); },
    play() { playing = !playing; $('.song').classList.toggle('on', playing); label('play', playing ? 'pause' : 'play', playing ? 'Pause' : 'Play'); $('#k-play').classList.toggle('on', playing); say(playing ? 'Evening Lights is playing. You just can\'t hear it here.' : 'Paused.'); },
    scene() { camera = !camera; front('obs'); showScene(); say(`OBS shows the ${camera ? 'camera' : 'game'} now.`); },
    live() { live = live ? 0 : Date.now(); front('obs'); showLive(); say(!live ? 'The stream has ended.' : body.dataset.look === 'flat' ? 'You are live.' : 'You are live. The key shows how long.'); },
    lock() { lock(true); },
    cat() { say('GIFs play right on the key.'); },
    time() { say('A clock is a key too. It comes in several sizes.'); },
  };
  for (const a of Object.keys(names)) act[a] = () => { if (open.at(-1) === a) { open.pop(); windows(); say(`${names[a]} is out of the way.`); } else { front(a); say(`${names[a]} is in front on the PC.`); } };
  $('#grid').addEventListener('click', e => { const k = e.target.closest('.key'); if (k && k.id !== 'k-mic') act[k.id.slice(2)](); });
  $('#unlock').addEventListener('click', () => { lock(false); $('#k-lock').focus({preventScroll: true}); });
  for (const f of ['look', 'paper']) $(`#${f}s`).addEventListener('change', e => { body.dataset[f] = e.target.value; });

  // Not everyone has a mail program, so the address can be copied too.
  $('#copy').addEventListener('click', async e => {
    const b = e.currentTarget;
    try { await navigator.clipboard.writeText($('#mail').textContent); b.textContent = 'Copied'; }
    catch { getSelection().selectAllChildren($('#mail')); b.textContent = 'Selected, press Ctrl + C'; }
    setTimeout(() => { b.textContent = 'Copy address'; }, 2500);
  });

  label('volume', 'volume', `Volume ${volume}%`); label('play', null, 'Play'); label('mic', 'mic', 'Mic on');
  showLive(); showScene(); windows(); now(); setInterval(now, 1000);
}

// The scroll bar. Wheel, keys and touch work as always; this shows where you are, and can be
// dragged, or clicked above and below.
if (matchMedia('(hover:hover) and (pointer:fine)').matches) {
  const doc = document.documentElement, bar = document.querySelector('#scroller'), thumb = bar.firstElementChild, edge = 6;
  const dark = [...document.querySelectorAll('.mic,.widgets,.support,footer')];
  let size = 0, room = 0, far = 0, grab = null;
  const move = () => {
    const top = edge + (far ? room * scrollY / far : 0), middle = top + size / 2;
    thumb.style.transform = `translateY(${top}px)`;
    // White on the dark parts of the page, black on the others.
    bar.classList.toggle('light', dark.some(d => { const r = d.getBoundingClientRect(); return r.top < middle && r.bottom > middle; }));
  };
  const measure = () => {
    far = Math.max(0, doc.scrollHeight - innerHeight);
    size = Math.max(56, (innerHeight - 2 * edge) * innerHeight / doc.scrollHeight);
    room = innerHeight - 2 * edge - size;
    thumb.style.height = size + 'px';
    doc.classList.toggle('bar', far > 0);
    move();
  };
  bar.addEventListener('pointerdown', e => {
    if (e.button) return;
    e.preventDefault();
    if (e.target !== thumb) return scrollBy({top: (e.clientY < thumb.getBoundingClientRect().top ? -.9 : .9) * innerHeight});
    grab = {y: e.clientY, at: scrollY};
    bar.setPointerCapture(e.pointerId);
    bar.classList.add('drag');
  });
  bar.addEventListener('pointermove', e => { if (grab) scrollTo({top: grab.at + (e.clientY - grab.y) * far / room, behavior: 'instant'}); });
  for (const t of ['pointerup', 'pointercancel']) bar.addEventListener(t, () => { grab = null; bar.classList.remove('drag'); });
  addEventListener('scroll', move, {passive: true});
  addEventListener('resize', measure);
  new ResizeObserver(measure).observe(document.body);
  measure();
}

// The privacy policy opens over the page, so you stay where you are. The Back button closes it
// too. The text is only in privacy.html; the link opens that page if it can't be loaded here.
{
  const box = document.querySelector('#privacy'), sheet = box.querySelector('.sheet'), link = document.querySelector('footer a[href="privacy.html"]');
  const here = () => location.hash === '#privacy';
  let text;
  const load = () => text ??= fetch('privacy.html').then(r => r.ok ? r.text() : Promise.reject(r.status)).then(t => {
    sheet.replaceChildren(document.importNode(new DOMParser().parseFromString(t, 'text/html').querySelector('.paper'), true));
  }).catch(e => { text = null; throw e; });
  const show = async () => {
    try { await load(); } catch { return location.replace('privacy.html'); }
    if (!here() || box.open) return;
    box.showModal(); sheet.scrollTop = 0;
  };
  link.addEventListener('pointerenter', () => load().catch(() => {}));
  link.addEventListener('click', e => {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); history.pushState({privacy: true}, '', '#privacy'); show();
  });
  box.addEventListener('click', e => { if (e.target === box) box.close(); });
  box.addEventListener('close', () => { if (here()) history.state?.privacy ? history.back() : history.replaceState(null, '', location.pathname); });
  addEventListener('popstate', () => { if (here()) show(); else if (box.open) box.close(); });
  if (here()) show();
}
