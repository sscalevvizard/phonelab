(function () {
  'use strict';
  const Lab = window.PhoneLab;
  const $ = id => document.getElementById(id);
  const icon = name => `<svg class="icon" aria-hidden="true"><use href="#i-${name}"/></svg>`;
  const labels = window.PhoneWorkshop.titles;
  const icons = { body: 'phone', cpu: 'chip', screen: 'screen', ram: 'ram', battery: 'battery', cooling: 'fan' };
  const STORAGE_KEY = 'phone-lab-builds-v1';
  const fmt = (n, digits = 0) => Number(n).toLocaleString('uk-UA', { minimumFractionDigits: digits, maximumFractionDigits: digits });
  const esc = str => String(str).replace(/[&<>"']/g, ch => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const timeLabel = seconds => `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${Math.floor(seconds % 60).toString().padStart(2, '0')}`;
  const hoursLabel = hours => { const mins = Math.round(hours * 60); return `${Math.floor(mins / 60)}:${String(mins % 60).padStart(2, '0')}`; };
  const setText = (id, value) => { $(id).textContent = value; };
  let config = Lab.clone(Lab.defaults);
  let openCategory = 'cpu';
  let preview = Lab.simulate(config);
  let savedBuilds = [];
  let selected = new Set();
  let completed = null;
  let run = null;
  let chartSamples = [];
  let inside = false;
  let toastTimer;
  let resizeTimer;
  let lastGameFrame = -1000;
  let storageNotice = '';

  function toast(message) {
    clearTimeout(toastTimer);
    setText('toast', message);
    $('toast').classList.add('visible');
    toastTimer = setTimeout(() => $('toast').classList.remove('visible'), 3800);
  }

  function cleanResult(value) {
    if (!value || value.complete !== true) return null;
    const checks = { avgFPS: [0, 165], lowFPS: [0, 165], maxTemp: [24, 110], stability: [0, 100], avgPower: [.01, 30], hours: [.01, 100], chargeUsed: [0, 100], minThrottle: [.28, 1] };
    for (const [key, range] of Object.entries(checks)) {
      if (!Number.isFinite(value[key]) || value[key] < range[0] || value[key] > range[1]) return null;
    }
    return Object.fromEntries([...Object.keys(checks).map(key => [key, value[key]]), ['complete', true], ['challenge', value.challenge === true]]);
  }

  function readStorage() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      if (!Array.isArray(data)) throw new Error('format');
      const ids = new Set();
      savedBuilds = data.slice(0, 20).map(item => {
        if (!item || typeof item !== 'object') return null;
        const migrated = Lab.migrate(item.config);
        if (!migrated) return null;
        const wasCurrent = item.modelVersion === 2 && Lab.validConfig(item.config) && Lab.fingerprint(item.config) === Lab.fingerprint(migrated);
        if (!wasCurrent) storageNotice = 'Старі збірки перенесено в новий конструктор. Для нової моделі потрібен повторний тест.';
        return { ...item, config: migrated, result: wasCurrent ? item.result : null };
      }).filter(item => {
        if (!item || !Lab.validConfig(item.config) || typeof item.id !== 'string' || ids.has(item.id)) return false;
        ids.add(item.id);
        return true;
      }).map(item => {
        const c = Lab.clone(item.config);
        const result = cleanResult(item.result);
        if (result) result.challenge = Lab.model(c).price <= 10000 && result.avgFPS >= 59 && result.lowFPS >= 58 && result.stability >= 95;
        return { id: item.id.slice(0, 90), name: typeof item.name === 'string' ? item.name.slice(0, 32) : 'Без назви', config: c, result, modelVersion: 2, date: Number.isFinite(item.date) ? item.date : Date.now() };
      });
      if (savedBuilds.length !== data.length) storageNotice = 'Некоректні збереження пропущено. Решта збірок доступні.';
    } catch (e) {
      savedBuilds = [];
      storageNotice = 'Збереження недоступні або пошкоджені. Можна продовжити гру.';
    }
  }

  function writeStorage(next) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(next)); }
    catch (e) { toast('Браузер не дозволив зберегти дані. Перевір налаштування локального сховища.'); return false; }
    savedBuilds = next;
    return true;
  }

  function renderParts() {
    window.PhoneWorkshop.render(config, preview, !!run, editConfiguration, () => savedBuilds);
  }

  function editConfiguration(key, value) {
    if (run) return;
    let next = Lab.clone(config);
    if (key === 'editorPosition') { next[value.xKey] = value.x; next[value.yKey] = value.y; }
    else if (key === 'cameraKit') next = Lab.applyKit(next, value);
    else next[key] = value;
    if (key === 'frontCamera') next.frontX = value === 'left' ? 19 : value === 'right' ? 81 : 50;
    if (['sensorMaker','sensorSize','lens','cameraMP','cameraCount','zoom','ois','variableAperture','aperture','cameraPositions'].includes(key)) next.cameraKit = 'custom';
    const adjusted = Lab.reconcile(next, key);
    config = adjusted.config;
    changed();
    if (adjusted.notes.length) toast(adjusted.notes.join(' '));
  }

  function insight(m, result) {
    if (!result.complete) return 'Прогноз: аварійне вимкнення від перегріву. Посиль охолодження або обери економніший чип.';
    if (m.powerFactor < .94) return `Батарея обмежує потужність чипа до ${fmt(m.powerFactor * 100)}%. Спробуй вищий ліміт живлення.`;
    if (m.p.ram.gb < 6) return 'Тесту потрібно 6 ГБ. Через підвантаження пам’яті можливі короткі просідання FPS.';
    if (m.warnings.length) return m.warnings[0];
    if (result.minThrottle < .96) return `Чип перегрівається: прогноз ${fmt(result.maxTemp)} °C. Допоможе краще охолодження або металевий корпус.`;
    if (m.fit < .88) return `Тісний корпус і велика батарея: охолодження працює на ${fmt(m.fit * 100)}% від номіналу.`;
    if (m.p.screen.cost > 1.5) return 'QHD+ дає більше деталей, але навантажує чип приблизно на 68% сильніше за FHD.';
    if (result.challenge) return 'Є потенціал для челенджу: ціна й прогноз у нормі. Підтвердь повним тестом.';
    return 'Збалансована збірка. Більша герцовка покаже більше кадрів, якщо чип впорається.';
  }

  function renderSummary() {
    const m = preview.model, r = preview.result;
    setText('total-price', fmt(m.price));
    setText('performance', fmt(m.score));
    setText('power', fmt(r.avgPower, 1));
    setText('autonomy', hoursLabel(r.hours));
    $('budget-fill').style.width = `${Math.min(100, m.price / 100)}%`;
    $('budget-fill').classList.toggle('over', m.price > 10000);
    $('budget-status').classList.toggle('over', m.price > 10000);
    setText('budget-status', m.price > 10000 ? `+${fmt(m.price - 10000)} грн` : `ще ${fmt(10000 - m.price)} грн`);
    setText('build-insight', insight(m, r));
    $('build-insight').classList.toggle('warning', m.powerFactor < .94 || m.p.ram.gb < 6 || r.minThrottle < .96);
    const phone = $('phone');
    phone.style.setProperty('--phone-color', m.p.body.color);
    phone.style.setProperty('--phone-radius', `${m.p.body.radius}px`);
    phone.classList.toggle('has-fan', m.p.cooling.watts > 0);
    $('phone-display').classList.toggle('ips', !m.p.screen.oled);
    setText('phone-weight', fmt(m.weight));
    setText('phone-thickness', fmt(m.thickness / 25.4, 2));
    setText('phone-material', m.p.body.material);
    setText('screen-hz', m.p.screen.hz);
    setText('screen-type', m.p.panel.name);
    setText('internal-cpu', m.p.cpu.name);
    setText('internal-ram', `${m.p.ram.gb} ГБ`);
    setText('internal-battery', m.p.battery.mah);
    setText('internal-cooling', m.p.cooling.name);
    renderChallenge();
  }

  function renderChallenge() {
    const r = completed && completed.result;
    const card = document.querySelector('.challenge-card');
    card.classList.toggle('passed', !!(r && r.challenge));
    if (!r) {
      setText('challenge-status', 'Менше витрат. Більше кадрів. Доведи це у бенчмарку.');
      setText('challenge-badge', 'не перевірено');
    } else {
      setText('challenge-status', r.challenge ? 'Ти це зробив. Стабільні кадри, розумний бюджет. Збережи переможця.' : challengeReason(r, preview.model));
      setText('challenge-badge', r.challenge ? 'виконано ✓' : 'ще одна спроба?');
    }
  }

  function challengeReason(r, m) {
    const reasons = [];
    if (!r.complete) reasons.push('тест не завершено');
    if (m.price > 10000) reasons.push(`ціна вища на ${fmt(m.price - 10000)} грн`);
    if (r.avgFPS < 59) reasons.push('середній FPS нижче 59');
    if (r.lowFPS < 58) reasons.push('1% low нижче 58 FPS');
    if (r.stability < 95) reasons.push('стабільність нижче 95%');
    return reasons.length ? `${reasons.join('; ')}. Спробуй змінити деталі.` : 'Усі умови виконано.';
  }

  function resultComment(r) {
    const notes = [];
    if (r.minThrottle < .98) notes.push(`Тротлінг забрав до ${fmt((1 - r.minThrottle) * 100)}% частоти чипа.`);
    else notes.push('Охолодження втримало частоти без тротлінгу.');
    if (preview.model.powerFactor < .94) notes.push('Мала батарея обмежувала пікову потужність.');
    if (preview.model.p.ram.gb < 6) notes.push('Нестача пам’яті спричинила підвантаження.');
    notes.push(`Витрачено ${fmt(r.chargeUsed, 1)}% заряду за 5 хвилин.`);
    return notes.join(' ');
  }

  function renderResult() {
    const panel = $('result-panel');
    panel.hidden = !completed;
    if (!completed) return;
    const r = completed.result;
    const metric = (title, value, unit) => `<div class="result-metric"><span>${title}</span><strong>${value}<small>${unit}</small></strong></div>`;
    panel.innerHTML = `<div class="result-title"><h3>Результат прототипу</h3><span class="${r.challenge ? '' : 'failed'}">${r.challenge ? 'Челендж виконано ✓' : 'Челендж ще попереду'}</span></div><div class="result-metrics">${metric('Середній FPS', fmt(r.avgFPS, 1), 'FPS')}${metric('Максимальна температура', fmt(r.maxTemp, 1), '°C')}${metric('Стабільність', fmt(r.stability, 1), '%')}${metric('1% low', fmt(r.lowFPS, 1), 'FPS')}</div><p class="result-comment">${esc(resultComment(r))}</p><p class="result-source">${completed.fromSaved ? 'Збережений результат цієї конфігурації.' : 'Повний тест · 300 секунд · 600 відліків.'} ${r.challenge ? 'Можеш зберегти збірку разом із результатом.' : esc(challengeReason(r, preview.model))}</p>`;
  }

  function resetBenchmark() {
    completed = null;
    chartSamples = [];
    $('phone').classList.remove('testing', 'hot');
    setText('phone-clock', '9:41');
    setText('phone-charge', '100');
    setText('test-timer', '00:00 / 05:00');
    $('test-progress-fill').style.width = '0%';
    document.querySelector('.test-progress').classList.remove('stopped');
    $('test-status').innerHTML = '<i class="status-dot"></i> Готовий до запуску';
    setText('live-fps', '—');
    setText('live-temp', '28');
    setText('live-battery', '100');
    renderResult();
    renderChallenge();
    drawCharts();
  }

  function changed() {
    preview = Lab.simulate(config);
    resetBenchmark();
    renderParts();
    renderSummary();
  }

  function setInside(value) {
    inside = value;
    $('phone').classList.toggle('inside', value);
    $('inside-button').classList.toggle('active', value);
    $('front-button').classList.toggle('active', !value);
    $('inside-button').setAttribute('aria-pressed', value);
    $('front-button').setAttribute('aria-pressed', !value);
    window.PhoneWorkshop.view(value ? 'inside' : 'front');
  }

  function lockControls(locked) {
    ['random-button', 'reset-button', 'save-button', 'build-name'].forEach(id => { $(id).disabled = locked; });
    document.querySelectorAll('.saved-load').forEach(button => { button.disabled = locked; });
    renderParts();
    $('test-button').innerHTML = locked ? `${icon('close')}<span>Зупинити тест</span><small>стоп</small>` : `${icon('play')}<span>Запустити тест</span><small>20 с</small>`;
    $('test-button').setAttribute('aria-label', locked ? 'Зупинити тест' : 'Запустити тест на 20 секунд');
    $('assembly-status').innerHTML = locked ? '<i></i> на тесті' : '<i></i> зібрано';
  }

  function startTest() {
    if (run) { stopTest(); return; }
    resetBenchmark();
    const snapshot = Lab.clone(config);
    snapshot.cameraPositions.forEach(Object.freeze);
    Object.freeze(snapshot.cameraPositions);
    Object.freeze(snapshot);
    run = { config: snapshot, model: Lab.model(snapshot), state: Lab.initialState(), samples: [], startedAt: performance.now(), raf: 0 };
    setInside(false);
    lockControls(true);
    $('phone').classList.add('testing');
    $('test-status').innerHTML = '<i class="status-dot"></i> Тест іде · конфігурацію зафіксовано';
    if (window.matchMedia('(max-width:680px)').matches) $('benchmark').scrollIntoView({ behavior: 'smooth', block: 'start' });
    run.raf = requestAnimationFrame(tick);
  }

  function tick(now) {
    if (!run) return;
    const target = Math.min(300, (now - run.startedAt) / 20000 * 300);
    while (run.state.time + .5 <= target + 1e-6) {
      run.state = Lab.step(run.model, run.state, .5);
      run.samples.push({ ...run.state });
      if (run.state.shutdown) { finishTest(true); return; }
    }
    chartSamples = run.samples;
    updateLive(run.state);
    drawCharts();
    if (now - lastGameFrame >= 1000 / Math.max(12, run.state.fps || 60)) {
      drawGame(run.state, now / 1000);
      lastGameFrame = now;
    }
    if (run.state.time >= 300) { finishTest(false); return; }
    run.raf = requestAnimationFrame(tick);
  }

  function updateLive(state) {
    setText('test-timer', `${timeLabel(state.time)} / 05:00`);
    $('test-progress-fill').style.width = `${state.time / 3}%`;
    setText('live-fps', fmt(state.fps));
    setText('live-temp', fmt(state.temp, 1));
    setText('live-battery', fmt(state.charge, 1));
    setText('phone-clock', timeLabel(state.time));
    setText('phone-charge', fmt(state.charge));
    setText('game-fps', fmt(state.fps));
    setText('game-scene', state.scene.toUpperCase());
    $('phone').classList.toggle('hot', state.throttle < .98);
    if (run) $('test-status').innerHTML = `<i class="status-dot"></i> ${state.scene} · ${state.throttle < .98 ? `тротлінг −${fmt((1 - state.throttle) * 100)}%` : 'конфігурацію зафіксовано'}`;
  }

  function finishTest(emergency) {
    if (!run) return;
    const finished = run;
    cancelAnimationFrame(finished.raf);
    run = null;
    chartSamples = finished.samples;
    const result = Lab.summarize(finished.samples, finished.model);
    if (!emergency && result && result.complete) completed = { config: Lab.clone(finished.config), result };
    lockControls(false);
    $('phone').classList.remove('testing', 'hot');
    updateLive(finished.state);
    setText('phone-clock', '9:41');
    $('test-status').innerHTML = `<i class="status-dot"></i> ${emergency ? 'Аварійна зупинка · охолоди чип або зміни батарею' : 'Тест завершено · конфігурацію розблоковано'}`;
    if (emergency) document.querySelector('.test-progress').classList.add('stopped');
    renderResult();
    renderChallenge();
    drawCharts();
    if (emergency) toast('Захист вимкнув прототип. Повний результат не зараховано.');
    else toast(result.challenge ? 'Челендж пройдено. 60 FPS у межах бюджету!' : 'Тест завершено. Результати вже під графіками.');
  }

  function stopTest() {
    if (!run) return;
    cancelAnimationFrame(run.raf);
    chartSamples = run.samples;
    run = null;
    lockControls(false);
    $('phone').classList.remove('testing', 'hot');
    $('test-status').innerHTML = '<i class="status-dot"></i> Тест зупинено · неповний результат не зараховано';
    setText('phone-clock', '9:41');
    document.querySelector('.test-progress').classList.add('stopped');
    drawCharts();
    toast('Тест зупинено. Для результату запусти всі 20 секунд.');
  }

  function chart(canvasId, field, color, min, max, target) {
    const canvas = $(canvasId), ctx = canvas.getContext('2d');
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.round(rect.width), height = Math.round(rect.height);
    if (canvas.width !== Math.round(width * dpr) || canvas.height !== Math.round(height * dpr)) {
      canvas.width = Math.round(width * dpr); canvas.height = Math.round(height * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, width, height);
    const left = 28, top = 7, right = width - 5, bottom = height - 18;
    const x = t => left + t / 300 * (right - left);
    const y = value => bottom - (value - min) / (max - min) * (bottom - top);
    ctx.font = '8px "Segoe UI", Arial'; ctx.lineWidth = 1; ctx.textBaseline = 'middle';
    for (let i = 0; i <= 3; i++) {
      const value = min + (max - min) * i / 3;
      ctx.beginPath(); ctx.strokeStyle = '#e7ede1'; ctx.moveTo(left, y(value)); ctx.lineTo(right, y(value)); ctx.stroke();
      ctx.fillStyle = '#a1ae97'; ctx.textAlign = 'right'; ctx.fillText(String(Math.round(value)), left - 7, y(value));
    }
    [0, 60, 120, 180, 240, 300].forEach(t => { ctx.fillStyle = '#a1ae97'; ctx.textAlign = t === 0 ? 'left' : t === 300 ? 'right' : 'center'; ctx.fillText(`${t / 60}:00`, x(t), height - 5); });
    if (target !== undefined && target >= min && target <= max) {
      ctx.beginPath(); ctx.setLineDash([3, 3]); ctx.strokeStyle = color + '80'; ctx.moveTo(left, y(target)); ctx.lineTo(right, y(target)); ctx.stroke(); ctx.setLineDash([]);
    }
    if (!chartSamples.length) {
      canvas.setAttribute('aria-label', 'Графік порожній. Запусти бенчмарк для результатів.');
      ctx.fillStyle = '#acb9a1'; ctx.textAlign = 'center'; ctx.font = '9px "Segoe UI", Arial'; ctx.fillText('тут з’явиться твій результат', (left + right) / 2, (top + bottom) / 2); return;
    }
    const points = [{ time: 0, [field]: field === 'temp' ? 28 : field === 'charge' ? 100 : chartSamples[0].fps }, ...chartSamples];
    ctx.beginPath(); points.forEach((s, i) => { const method = i ? 'lineTo' : 'moveTo'; ctx[method](x(s.time), y(s[field])); });
    const last = points[points.length - 1];
    ctx.lineTo(x(last.time), bottom); ctx.lineTo(left, bottom); ctx.closePath();
    const fill = ctx.createLinearGradient(0, top, 0, bottom); fill.addColorStop(0, color + '33'); fill.addColorStop(1, color + '00'); ctx.fillStyle = fill; ctx.fill();
    ctx.beginPath(); points.forEach((s, i) => ctx[i ? 'lineTo' : 'moveTo'](x(s.time), y(s[field]))); ctx.strokeStyle = color; ctx.lineWidth = 1.8; ctx.lineJoin = 'round'; ctx.stroke();
    ctx.beginPath(); ctx.arc(x(last.time), y(last[field]), 2.8, 0, Math.PI * 2); ctx.fillStyle = color; ctx.fill();
    canvas.setAttribute('aria-label', `${field === 'fps' ? 'Частота кадрів' : field === 'temp' ? 'Температура' : 'Заряд'}: ${fmt(last[field], 1)} на ${timeLabel(last.time)}`);
  }

  function drawCharts() {
    chart('fps-chart', 'fps', '#6bad88', 0, Math.max(75, preview.model.p.screen.hz * 1.08), 60);
    chart('temp-chart', 'temp', '#c0a06b', 20, 100, 68);
    chart('battery-chart', 'charge', '#8da5b4', 90, 100);
  }

  function drawGame(state, t) {
    const canvas = $('game-canvas'), ctx = canvas.getContext('2d');
    if (!ctx) return;
    const w = canvas.width, h = canvas.height, horizon = h * .48;
    const sky = ctx.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#102f33'); sky.addColorStop(.48, '#a9c2a6'); sky.addColorStop(1, '#265548'); ctx.fillStyle = sky; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#f1dfae'; ctx.beginPath(); ctx.arc(310, 255, 43, 0, Math.PI * 2); ctx.fill();
    const mountain = (base, amplitude, color, phase) => { ctx.beginPath(); ctx.moveTo(0, horizon + base); for (let i = 0; i <= w; i += 12) ctx.lineTo(i, horizon + base - Math.abs(Math.sin(i * .008 + phase) * amplitude) - Math.sin(i * .022 + phase) * amplitude * .2); ctx.lineTo(w, horizon + 70); ctx.lineTo(0, horizon + 70); ctx.fillStyle = color; ctx.fill(); };
    mountain(-10, 90, '#5c8875', 1.5); mountain(20, 70, '#356f5b', 3);
    ctx.fillStyle = '#356e58'; ctx.fillRect(0, horizon + 25, w, h - horizon);
    ctx.fillStyle = '#5c9980'; ctx.fillRect(0, horizon + 24, w * .33, h);
    const bend = Math.sin(t * .55) * 20;
    const polygon = (coords, fill) => { ctx.beginPath(); coords.forEach((v, i) => ctx[i ? 'lineTo' : 'moveTo'](v[0], v[1])); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); };
    polygon([[w / 2 - 10 + bend, horizon], [w / 2 + 10 + bend, horizon], [w * 1.15, h], [-w * .15, h]], '#233e38');
    polygon([[w / 2 - 11 + bend, horizon], [w / 2 - 8 + bend, horizon], [-w * .1, h], [-w * .16, h]], '#b5c5a3');
    polygon([[w / 2 + 8 + bend, horizon], [w / 2 + 11 + bend, horizon], [w * 1.16, h], [w * 1.1, h]], '#b5c5a3');
    const speed = t * .38;
    for (let i = 0; i < 16; i++) {
      const z = ((i / 16 + speed) % 1), z2 = Math.min(1, z + .023);
      const yy = horizon + z * z * (h - horizon), yy2 = horizon + z2 * z2 * (h - horizon);
      const center = w / 2 + bend * (1 - z);
      polygon([[center - 1 - z * 3, yy], [center + 1 + z * 3, yy], [center + 1 + z2 * 3, yy2], [center - 1 - z2 * 3, yy2]], '#d7ddbb');
      if (i % 2 === 0) {
        const x = center - (22 + z * z * w * .57), treeH = 12 + z * z * 155;
        ctx.fillStyle = '#214c39'; ctx.fillRect(x - 1.5, yy - treeH, 3 + z * 4, treeH);
        polygon([[x, yy - treeH - 17 * z], [x - 14 * z - 4, yy - treeH * .25], [x + 14 * z + 4, yy - treeH * .25]], '#224e39');
      }
      if (state.time >= 90 && i % 2 === 1) {
        const bx = center + (23 + z * z * w * .64), bh = 15 + z * z * 240, bw = 5 + z * z * 64;
        ctx.fillStyle = '#668a73'; ctx.fillRect(bx, yy - bh, bw, bh); ctx.fillStyle = '#b2c2a1';
        for (let j = 0; j < 4; j++) ctx.fillRect(bx + bw * .2, yy - bh + bh * (.13 + j * .18), bw * .45, bh * .035);
      }
    }
    const carX = w / 2 - Math.sin(t * .65) * 24, carY = h * .82;
    ctx.fillStyle = '#092d2966'; ctx.beginPath(); ctx.ellipse(carX, carY + 55, 48, 15, 0, 0, Math.PI * 2); ctx.fill();
    polygon([[carX - 26, carY - 18], [carX + 26, carY - 18], [carX + 40, carY + 43], [carX + 33, carY + 57], [carX - 33, carY + 57], [carX - 40, carY + 43]], '#c9e5ba');
    polygon([[carX - 21, carY - 8], [carX + 21, carY - 8], [carX + 27, carY + 18], [carX - 27, carY + 18]], '#254c40');
    ctx.fillStyle = '#ea9269'; ctx.fillRect(carX - 33, carY + 43, 13, 6); ctx.fillRect(carX + 20, carY + 43, 13, 6);
    const vignette = ctx.createRadialGradient(w / 2, h / 2, h * .18, w / 2, h / 2, h * .7); vignette.addColorStop(0, '#081b1500'); vignette.addColorStop(1, '#061f1c88'); ctx.fillStyle = vignette; ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#e0eed580'; ctx.font = '10px "Segoe UI",Arial'; ctx.textAlign = 'center'; ctx.fillText('PHONE LAB / SYNTHETIC GAMEPLAY', w / 2, h - 40);
  }

  function saveBuild() {
    if (run) return;
    if (savedBuilds.length >= 20) { toast('У колекції вже 20 збірок. Видали зайву, щоб зберегти нову.'); return; }
    const name = $('build-name').value.trim() || `Прототип ${savedBuilds.length + 1}`;
    const result = completed && Lab.fingerprint(completed.config) === Lab.fingerprint(config) ? { ...completed.result } : null;
    const item = { id: `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`, name, config: Lab.clone(config), result, modelVersion: 2, date: Date.now() };
    if (!writeStorage([item, ...savedBuilds])) return;
    setText('saved-count', savedBuilds.length);
    $('build-name').value = name;
    renderSaved();
    toast(result ? 'Збірку й результат тесту збережено в «Мої збірки».' : 'Збірку збережено. Результат додасться після тесту й нового збереження.');
  }

  function renderSaved() {
    setText('saved-count', savedBuilds.length);
    for (const id of selected) if (!savedBuilds.some(b => b.id === id)) selected.delete(id);
    if (!savedBuilds.length) {
      $('saved-list').innerHTML = `<div class="empty-state"><span class="empty-icon">${icon('layers')}</span><h2>Тут починається колекція.</h2><p>Збери свій перший смартфон і натисни «Зберегти збірку» у майстерні.</p><button class="button primary" id="empty-workshop-button">До майстерні ${icon('arrow')}</button></div>`;
    } else $('saved-list').innerHTML = savedBuilds.map(item => {
      const m = Lab.model(item.config), r = item.result;
      return `<article class="saved-card card"><div class="saved-card-top"><label class="saved-check"><input type="checkbox" data-compare="${esc(item.id)}"${selected.has(item.id) ? ' checked' : ''}> До порівняння</label><button class="icon-button" data-delete="${esc(item.id)}" aria-label="Видалити ${esc(item.name)}">${icon('trash')}</button></div><div class="mini-phone" style="--saved-color:${m.p.body.color}"></div><h2>${esc(item.name)}</h2><span class="saved-date">${new Date(item.date).toLocaleDateString('uk-UA', { day: 'numeric', month: 'short' })} · ${r ? 'перевірено тестом' : 'без тесту'}</span><div class="saved-price">${fmt(m.price)}<small>грн</small></div><div class="saved-parts">${['body','cpu','panel','displaySize','ram','storageCapacity','sensorSize','cameraMP'].map(key => `<span>${m.p[key].name}</span>`).join('')}</div><div class="saved-test${r && r.challenge ? ' passed' : ''}">${r ? `<span>${fmt(r.avgFPS, 1)} FPS · ${fmt(r.maxTemp, 1)} °C</span><span>${r.challenge ? 'челендж ✓' : `${fmt(r.stability)}% стаб.`}</span>` : `<span>Камери ${m.cameraScore}/100 · без ігрового тесту</span>`}</div><button class="button secondary saved-load" data-load="${esc(item.id)}"${run ? ' disabled' : ''}>Завантажити в майстерню ${icon('arrow')}</button></article>`;
    }).join('');
    updateCompareCount();
  }

  function updateCompareCount() {
    setText('compare-count', selected.size);
    $('compare-button').disabled = selected.size === 0;
  }

  function loadBuild(id) {
    if (run) return;
    const item = savedBuilds.find(b => b.id === id);
    if (!item) return;
    config = Lab.clone(item.config);
    $('build-name').value = item.name;
    changed();
    if (item.result) {
      completed = { config: Lab.clone(config), result: { ...item.result }, fromSaved: true };
      renderResult(); renderChallenge();
      $('test-status').innerHTML = '<i class="status-dot"></i> Збережений результат · запусти тест для живих графіків';
    }
    showView('workshop');
    toast('Збірку завантажено. Можеш змінити деталі або повторити тест.');
  }

  function showView(view) {
    const isSaved = view === 'saved';
    $('workshop-view').hidden = isSaved;
    $('saved-view').hidden = !isSaved;
    document.querySelectorAll('.nav-btn').forEach(button => button.classList.toggle('active', button.dataset.view === view));
    if (isSaved) renderSaved(); else requestAnimationFrame(drawCharts);
  }

  function compareBuilds() {
    const entries = [{ name: $('build-name').value.trim() || 'Поточна збірка', config, result: completed && completed.result, current: true }, ...savedBuilds.filter(b => selected.has(b.id))];
    const models = entries.map(b => Lab.model(b.config));
    const row = (label, values) => `<tr><td>${label}</td>${values.map((v, i) => `<td${i === 0 ? ' class="current-col"' : ''}>${v}</td>`).join('')}</tr>`;
    const group = label => `<tr class="group-row"><td colspan="${entries.length + 1}">${label}</td></tr>`;
    let html = `<table><thead><tr><th>Характеристика</th>${entries.map(b => `<th>${esc(b.name)}${b.current ? '<span class="saved-current-note">поточна збірка</span>' : ''}</th>`).join('')}</tr></thead><tbody>`;
    html += row('Вартість', models.map(m => `<b>${fmt(m.price)} грн</b>`));
    html += group('КОМПЛЕКТУЮЧІ');
    Lab.keys.forEach(key => { html += row(labels[key], models.map(m => `${m.p[key].name}<br><span class="unrun">${m.p[key].spec}</span>`)); });
    html += row('Колір / плита / кільця', entries.map(b => `${esc(b.config.color)} / ${esc(b.config.plateColor)} / ${esc(b.config.ringColor)}`));
    html += row('OIS / діафрагма', entries.map(b => `${b.config.ois ? 'OIS' : 'без OIS'} · ${b.config.variableAperture ? 'змінна' : 'фіксована'} f/${fmt(b.config.aperture, 2)}`));
    html += row('Технології', entries.map(b => [['lidar','LiDAR'],['island','динамічний острів'],['nfc','NFC'],['wireless','Qi'],['stereo','стерео'],['led','LED']].filter(([key]) => b.config[key]).map(([,name]) => name).join(', ') || '—'));
    html += row('Розташування камер', entries.map(b => b.config.cameraPositions.slice(0, Lab.model(b.config).p.cameraCount.count).map((p,i) => `${i+1}: ${fmt(p.x)}%, ${fmt(p.y)}%`).join('<br>')));
    html += row('Фронталка / спалах', entries.map(b => `${fmt(b.config.frontX)}%, ${fmt(b.config.frontY)}% / ${fmt(b.config.flashX)}%, ${fmt(b.config.flashY)}%`));
    html += row('Плита / кільця', entries.map(b => `${fmt(b.config.platePadding,1)} мм / ${fmt(b.config.lensScale*100)}%`));
    html += row('Гравіювання / смуга', entries.map(b => `${esc(b.config.engraving)||'—'} / ${b.config.accentStripe?'так':'ні'}`));
    html += row('Позиція LiDAR / LED', entries.map(b => `${fmt(b.config.lidarX)}%, ${fmt(b.config.lidarY)}% / ${fmt(b.config.ledX)}%, ${fmt(b.config.ledY)}%`));
    html += row('Смуга: центр / розмір / кут', entries.map(b => `${fmt(b.config.stripeX)}%, ${fmt(b.config.stripeY)}% / ${fmt(b.config.stripeWidth)}% × ${fmt(b.config.stripeHeight)}% / ${fmt(b.config.stripeAngle)}°`));
    html += group('ФОТОЛАБ / ІГРОВА ОЦІНКА');
    html += row('Камери загалом', models.map(m => `${m.cameraScore}/100`));
    html += row('День / ніч', models.map(m => `${fmt(m.daylight)}/100 · ${fmt(m.night)}/100`));
    html += row('Приблизна місткість фото', models.map(m => `${fmt(m.photoCount)} фото`));
    html += group('ПРОГНОЗ МОДЕЛІ');
    const predictions = entries.map(b => Lab.simulate(b.config).result);
    html += row('Продуктивність', models.map(m => `${fmt(m.score)} балів`));
    html += row('Середнє споживання', predictions.map(r => `${fmt(r.avgPower, 1)} Вт`));
    html += row('Автономність у грі', predictions.map(r => `${hoursLabel(r.hours)} год : хв`));
    html += row('Маса / товщина', models.map(m => `${fmt(m.weight)} г / ${Lab.formatInches(m.thickness, 2)}`));
    html += group('ПОВНИЙ БЕНЧМАРК');
    const testValue = (field, unit) => entries.map(b => b.result ? `${fmt(b.result[field], 1)} ${unit}` : '<span class="unrun">не протестовано</span>');
    html += row('Середній FPS', testValue('avgFPS', 'FPS'));
    html += row('1% low', testValue('lowFPS', 'FPS'));
    html += row('Максимальна температура', testValue('maxTemp', '°C'));
    html += row('Стабільність', testValue('stability', '%'));
    html += row('Челендж', entries.map(b => b.result ? b.result.challenge ? 'Виконано ✓' : 'Не виконано' : '<span class="unrun">не перевірено</span>'));
    $('compare-content').innerHTML = html + '</tbody></table>';
    $('compare-dialog').showModal();
  }

  $('parts-list').addEventListener('click', e => {
    if (run) return;
    const toggle = e.target.closest('[data-category]');
    if (toggle) { openCategory = openCategory === toggle.dataset.category ? null : toggle.dataset.category; renderParts(); const next = document.querySelector(`[data-category="${toggle.dataset.category}"]`); if (next) next.focus({ preventScroll: true }); return; }
    const option = e.target.closest('[data-part]');
    if (option && config[option.dataset.part] !== option.dataset.value) {
      const key = option.dataset.part, value = option.dataset.value;
      config[key] = value;
      changed();
      const replacement = document.querySelector(`[data-part="${key}"][data-value="${value}"]`);
      if (replacement) replacement.focus({ preventScroll: true });
    }
  });
  $('parts-list').addEventListener('keydown', e => {
    const option = e.target.closest('[data-part]');
    if (!option || run || !['ArrowDown', 'ArrowUp', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return;
    e.preventDefault();
    const options = [...option.parentElement.querySelectorAll('[data-part]')];
    const index = options.indexOf(option);
    const next = e.key === 'Home' ? 0 : e.key === 'End' ? options.length - 1 : (index + (['ArrowUp', 'ArrowLeft'].includes(e.key) ? -1 : 1) + options.length) % options.length;
    options[next].click();
  });
  $('random-button').addEventListener('click', () => {
    if (run) return;
    config = Lab.randomConfig();
    $('build-name').value = `Експеримент ${Math.floor(Math.random() * 900 + 100)}`;
    changed(); toast('Новий набір деталей. Подивимось, що з нього вийде.');
  });
  $('reset-button').addEventListener('click', () => {
    if (run) return;
    config = Lab.clone(Lab.defaults); $('build-name').value = 'Мій перший Phone'; setInside(false); changed(); toast('Початкову збірку відновлено.');
  });
  $('front-button').addEventListener('click', () => setInside(false));
  $('inside-button').addEventListener('click', () => setInside(true));
  $('test-button').addEventListener('click', startTest);
  $('save-button').addEventListener('click', saveBuild);
  document.querySelectorAll('[data-view]').forEach(button => button.addEventListener('click', () => showView(button.dataset.view)));
  document.querySelector('.brand').addEventListener('click', e => { e.preventDefault(); showView('workshop'); });
  $('help-button').addEventListener('click', () => $('info-dialog').showModal());
  $('model-help-button').addEventListener('click', () => $('info-dialog').showModal());
  $('challenge-info').addEventListener('click', () => {
    const rules = $('challenge-rules'); rules.hidden = !rules.hidden; $('challenge-info').setAttribute('aria-expanded', !rules.hidden);
  });
  document.querySelectorAll('dialog').forEach(dialog => {
    dialog.querySelector('.close-dialog').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', e => { if (e.target === dialog) { const r = dialog.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close(); } });
  });
  $('saved-list').addEventListener('click', e => {
    const load = e.target.closest('[data-load]');
    if (load) loadBuild(load.dataset.load);
    const remove = e.target.closest('[data-delete]');
    if (remove) { if (writeStorage(savedBuilds.filter(item => item.id !== remove.dataset.delete))) { selected.delete(remove.dataset.delete); renderSaved(); toast('Збірку видалено з колекції.'); } }
    if (e.target.closest('#empty-workshop-button')) showView('workshop');
  });
  $('saved-list').addEventListener('change', e => {
    const checkbox = e.target.closest('[data-compare]');
    if (!checkbox) return;
    if (checkbox.checked) { if (selected.size >= 3) { checkbox.checked = false; toast('Можна порівняти до 3 збережених збірок і поточну.'); return; } selected.add(checkbox.dataset.compare); }
    else selected.delete(checkbox.dataset.compare);
    updateCompareCount();
  });
  $('compare-button').addEventListener('click', compareBuilds);
  window.addEventListener('resize', () => { clearTimeout(resizeTimer); resizeTimer = setTimeout(drawCharts, 100); });
  window.addEventListener('storage', e => {
    if (e.key !== STORAGE_KEY && e.key !== null) return;
    savedBuilds = []; readStorage(); renderSaved();
  });
  readStorage();
  renderParts(); renderSummary(); renderSaved(); drawCharts();
  if (storageNotice) setTimeout(() => toast(storageNotice), 700);
})();
