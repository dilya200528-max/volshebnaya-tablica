(() => {
  'use strict';

  const STORAGE_KEY = 'mul-bunny-v1';
  const ROUND_SIZE = 10;

  const LEVELS = {
    easy:    { label: 'Лёгкий', sub: 'таблица до 5', min: 1, max: 5, mode: 'single' },
    normal:  { label: 'Обычный', sub: 'таблица до 10', min: 2, max: 10, mode: 'single' },
    hard:    { label: 'Сложный', sub: 'таблица до 12', min: 2, max: 12, mode: 'single' },
    expert:  { label: 'Мастер', sub: 'двузначное × однозначное', min2: 10, max2: 19, min1: 2, max1: 9, mode: 'double' },
    wizard:  { label: 'Волшебник', sub: 'двузначные числа', min2: 10, max2: 15, min1: 10, max1: 15, mode: 'double' }
  };

  const CHARACTERS = {
    hermione: {
      name: 'Гермиона', img: 'hermione.jpg', color: '#7b5ea7',
      quotes: [
        '«Не Левиоса́, а Левио́са!» — и не 6×7=43, а 42! Точность — сила волшебницы.',
        '«Нас могли убить! Или ещё хуже — исключить из школы!» А ты просто смело решай примеры — это безопаснее!',
        '«Книги! И ум! Есть вещи поважнее — дружба и храбрость» — и умение умножать тоже пригодится!',
        '«Просто потому, что у тебя эмоциональный диапазон как у зубочистки, не значит, что у всех остальных он такой же» — а диапазон умножения у тебя растёт!'
      ],
      tip: 'Гермиона советует: разложи пример на части — так считать легче!'
    },
    harry: {
      name: 'Гарри', img: 'harry.jpg', color: '#5b7a6b',
      quotes: [
        '«Я торжественно клянусь, что замышляю только шалость» — например, быстро решить этот пример!',
        '«Я не ищу неприятностей. Обычно неприятности сами находят меня» — но с таблицей умножения ты точно справишься!',
        '«Работать надо над собой, а не над другими» — каждый пример делает тебя сильнее!',
        '«У меня не должно быть лжи» — и у ответа тоже: только верный результат!'
      ],
      tip: 'Гарри говорит: не бойся ошибиться, смелость — половина победы!'
    },
    ron: {
      name: 'Рон', img: 'ron.jpg', color: '#b07a4a',
      quotes: [
        '«Почему пауки? Почему нельзя было пойти за бабочками?» — а почему сложные примеры? Потому что ты их осилишь!',
        '«Кровавый барон! Я думал, это просто шутка!» — а этот пример — не шутка, но ты справишься!',
        '«Гениально! Правда, я ничего не понял» — но с подсказкой ты точно поймёшь, как умножать!',
        '«Я сделаю это! Я пойду в лес!» — и ты решишь этот пример, даже если он кажется страшным!'
      ],
      tip: 'Рон подбадривает: если страшно — просто начни, и всё получится!'
    },
    dumbledore: {
      name: 'Дамблдор', img: 'dumbledore.jpg', color: '#7a6a9a',
      quotes: [
        '«Счастье можно найти даже в тёмные времена, если не забывать обращаться к свету» — а к правильному ответу — через практику!',
        '«Не стоит жалеть умерших, Гарри. Жалей живых, и в особенности тех, кто живёт без любви» — и тех, кто не любит математику. Покажи, что она классная!',
        '«Наши поступки говорят о нас гораздо больше, чем наши способности» — каждая попытка важнее идеального результата!',
        '«Нельзя цепляться за мечты и сны, забывая о настоящем» — реши этот пример здесь и сейчас!'
      ],
      tip: 'Дамблдор мудро замечает: маленькие шаги ведут к большим открытиям.'
    },
    draco: {
      name: 'Драко', img: 'draco.jpg', color: '#6a8a7a',
      quotes: [
        '«Мой отец об этом узнает!» — а я узнаю, знаешь ли ты этот ответ!',
        '«Поттер!» — а ты? Докажи, что считаешь быстрее!',
        '«Ты скоро поймёшь, что некоторые семьи волшебников куда лучше других» — а кто-то лучше считает! Покажи класс!',
        '«Я не знал, что ты умеешь читать» — а я знаю, что ты умеешь умножать! Докажи!'
      ],
      tip: 'Драко бросает вызов: ну же, покажи, на что способна!'
    }
  };

  const DEFAULT_TEXT = {
    playSubtitle: 'Десять вопросов — десять звёздочек',
    practiceSubtitle: 'Отвечай спокойно — подсказка всегда рядом',
    rewardTitle: 'Мой букет звёзд',
    rewardDesc: 'За каждый верный ответ расцветает звёздочка',
    rewardNote: 'Собери все 10!',
    rewardDone: 'Букет собран! Ты чудо!',
    encouragements: ['Умничка!', 'Прекрасно!', 'Так держать!', 'Ты молодец!', 'Чудесно!', 'Здорово!', 'Супер!', 'Волшебно!'],
    retries: ['Почти получилось! Правильный ответ:', 'Ничего страшного! Запомни:', 'Хорошая попытка! Верный ответ:']
  };

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => Array.from(document.querySelectorAll(s));

  const els = {
    views: { home: $('#homeView'), play: $('#playView') },
    totalStars: $('#totalStars'),
    soundToggle: $('#soundToggle'),
    soundOnIcon: $('#soundOnIcon'),
    soundOffIcon: $('#soundOffIcon'),
    playTitle: $('#playTitle'),
    playSubtitle: $('#playSubtitle'),
    progressChip: $('#progressChip'),
    streakNumber: $('#streakNumber'),
    roundProgress: $('#roundProgress'),
    progressTrack: document.querySelector('.progress-track'),
    question: $('#question'),
    answers: $('#answers'),
    feedback: $('#feedback'),
    roundStars: $('#roundStars'),
    roundTarget: $('#roundTarget'),
    starGarden: $('#starGarden'),
    rewardNote: $('#rewardNote'),
    rewardTitle: $('#rewardTitle'),
    rewardDesc: $('#rewardDesc'),
    levelSelect: $('#levelSelect'),
    restartRound: $('#restartRound'),
    hintBtn: $('#hintBtn'),
    finishModal: $('#finishModal'),
    finishTitle: $('#finishTitle'),
    finishText: $('#finishText'),
    modalStars: $('#modalStars'),
    playAgain: $('#playAgain'),
    toHome: $('#toHome'),
    toast: $('#toast'),
    quoteBanner: $('#quoteBanner'),
    confettiCanvas: $('#confettiCanvas'),
    mentorImg: $('#mentorImg'),
    mentorName: $('#mentorName'),
    mentorText: $('#mentorText'),
    mentorCard: $('#mentorCard'),
    calendarGrid: $('#calendarGrid'),
    calMonth: $('#calMonth'),
    calPrev: $('#calPrev'),
    calNext: $('#calNext'),
    calStreak: $('#calStreak')
  };

  const defaultState = {
    totalStars: 0,
    soundOn: true,
    level: 'normal',
    character: 'hermione',
    mode: 'game',
    practiceDays: {}
  };

  function loadState() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { ...defaultState };
      return { ...defaultState, ...JSON.parse(raw) };
    } catch { return { ...defaultState }; }
  }

  function saveState() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* ignore */ }
  }

  const state = loadState();
  if (!LEVELS[state.level]) { const pl = state.playLimit; state.level = pl === 5 ? 'easy' : pl === 12 ? 'hard' : 'normal'; }
  delete state.playLimit;
  if (!CHARACTERS[state.character]) state.character = 'hermione';
  if (!['game', 'practice'].includes(state.mode)) state.mode = 'game';
  if (!state.practiceDays || typeof state.practiceDays !== 'object') state.practiceDays = {};

  const game = { round: 1, roundStars: 0, streak: 0, a: 0, b: 0, locked: false, lastKey: '', timer: null, hintUsed: false };
  let audioCtx = null;
  let toastTimer = null;
  let lastFocus = null;
  let calDate = new Date();

  const ICON_CHECK = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M8 12.5l2.5 2.5 5.5-5.5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const ICON_X = '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2"/><path d="M9 9l6 6m0-6l-6 6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>';

  function rand(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function shuffle(arr) { for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [arr[i], arr[j]] = [arr[j], arr[i]]; } return arr; }
  function prefersReducedMotion() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches; }
  function todayKey() { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
  function isPractice() { return state.mode === 'practice'; }
  function currentLevel() { return LEVELS[state.level] || LEVELS.normal; }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2200);
  }

  function initAudio() {
    if (audioCtx) return audioCtx;
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return null;
    audioCtx = new Ctx();
    return audioCtx;
  }

  function playTone(freq, duration, type = 'sine', volume = 0.055, delay = 0) {
    if (!state.soundOn) return;
    const ctx = initAudio();
    if (!ctx) return;
    if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume, t + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t);
    osc.stop(t + duration + 0.03);
  }

  function sfxCorrect() { playTone(523.25, 0.18, 'sine', 0.065, 0); playTone(659.25, 0.18, 'sine', 0.06, 0.08); playTone(783.99, 0.24, 'sine', 0.055, 0.16); }
  function sfxWrong() { playTone(280, 0.22, 'triangle', 0.04, 0); playTone(220, 0.28, 'triangle', 0.035, 0.08); }
  function sfxWin() { [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => playTone(f, 0.22, 'sine', 0.05, i * 0.1)); }
  function sfxTap() { playTone(740, 0.08, 'sine', 0.025, 0); }

  function applySoundUI() {
    els.soundToggle.setAttribute('aria-pressed', String(state.soundOn));
    els.soundToggle.setAttribute('aria-label', state.soundOn ? 'Выключить звук' : 'Включить звук');
    els.soundOnIcon.classList.toggle('hidden', !state.soundOn);
    els.soundOffIcon.classList.toggle('hidden', state.soundOn);
  }

  function syncTopUI() {
    els.totalStars.textContent = String(state.totalStars);
    els.levelSelect.value = String(state.level);
    applySoundUI();
  }

  function markPracticeDay() {
    const k = todayKey();
    if (!state.practiceDays[k]) {
      state.practiceDays[k] = true;
      saveState();
      renderCalendar();
    }
  }

  function calcStreak() {
    let streak = 0;
    const d = new Date();
    for (;;) {
      const k = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
      if (state.practiceDays[k]) { streak++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return streak;
  }

  function renderCalendar() {
    const year = calDate.getFullYear();
    const month = calDate.getMonth();
    const months = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
    els.calMonth.textContent = `${months[month]} ${year}`;
    const first = new Date(year, month, 1);
    const start = (first.getDay() + 6) % 7; // Monday-first
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const today = todayKey();
    const cells = [];
    const dayNames = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];
    for (const dn of dayNames) cells.push(`<div class="cal-dow">${dn}</div>`);
    for (let i = 0; i < start; i++) cells.push('<div class="cal-day empty"></div>');
    for (let d = 1; d <= daysInMonth; d++) {
      const k = `${year}-${String(month+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const practiced = !!state.practiceDays[k];
      const isToday = k === today;
      const cls = ['cal-day', practiced ? 'practiced' : '', isToday ? 'today' : ''].filter(Boolean).join(' ');
      const label = practiced ? `, тренировка была` : '';
      cells.push(`<div class="${cls}" aria-label="${d} ${months[month]}${label}"><span>${d}</span>${practiced ? '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 1.5l1.7 3.5 3.8.5-2.8 2.7.7 3.8L8 10.2 4.6 12l.7-3.8-2.8-2.7 3.8-.5L8 1.5z" fill="currentColor"/></svg>' : ''}</div>`);
    }
    els.calendarGrid.innerHTML = cells.join('');
    const streak = calcStreak();
    els.calStreak.textContent = streak > 0 ? `🔥 Серия: ${streak} ${pluralDays(streak)}` : 'Начни серию сегодня!';
  }

  function pluralDays(n) {
    const m10 = n % 10, m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return 'день';
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return 'дня';
    return 'дней';
  }

  function applyCharacterUI() {
    $$('.character-card').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(btn.dataset.character === state.character));
    });
    updateMentor();
    updateQuote();
  }

  function updateQuote() {
    const c = CHARACTERS[state.character] || CHARACTERS.hermione;
    const q = pick(c.quotes);
    els.quoteBanner.innerHTML = `<div class="quote-banner-inner"><img src="${c.img}" alt="${c.name}" class="quote-avatar"><div class="quote-body"><strong>${c.name}</strong><p>${q}</p></div></div>`;
    els.quoteBanner.classList.add('show');
  }

  function updateMentor(text) {
    const c = CHARACTERS[state.character] || CHARACTERS.hermione;
    els.mentorImg.src = c.img;
    els.mentorImg.alt = c.name;
    els.mentorName.textContent = c.name + ' рядом';
    els.mentorText.textContent = text || (isPractice() ? c.tip : 'Я верю в тебя! Выбирай ответ уверенно.');
  }

  function updatePlayText() {
    const lvl = currentLevel();
    if (isPractice()) {
      els.playTitle.textContent = 'Тренировка в игре';
      els.playSubtitle.textContent = `Уровень: ${lvl.label} — ${lvl.sub}`;
      els.rewardTitle.textContent = 'Тренировочные звёзды';
      els.rewardDesc.textContent = 'Отвечай без спешки — звёздочки всё равно считаются';
      els.roundTarget.textContent = '/ ∞';
      els.progressTrack.setAttribute('aria-label', 'Прогресс тренировки');
    } else {
      els.playTitle.textContent = 'Играем!';
      els.playSubtitle.textContent = `${lvl.label}: ${lvl.sub} · 10 вопросов`;
      els.rewardTitle.textContent = 'Мой букет звёзд';
      els.rewardDesc.textContent = 'За каждый верный ответ расцветает звёздочка';
      els.roundTarget.textContent = '/ 10';
      els.progressTrack.setAttribute('aria-label', 'Прогресс раунда');
    }
    $$('.mode-switch-btn').forEach((btn) => {
      const on = btn.dataset.setMode === state.mode;
      btn.classList.toggle('active', on);
      btn.setAttribute('aria-pressed', String(on));
    });
    els.hintBtn.classList.toggle('hidden', !isPractice());
  }

  function showView(name) {
    Object.entries(els.views).forEach(([key, el]) => el.classList.toggle('hidden', key !== name));
    if (name === 'play') ensureRound();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }

  function buildStarGarden() {
    els.starGarden.innerHTML = '';
    const count = isPractice() ? 12 : ROUND_SIZE;
    for (let i = 0; i < count; i++) {
      const star = document.createElement('div');
      star.className = 'garden-star';
      star.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.8l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.6l-5.8 3.1 1.1-6.5-4.7-4.6 6.5-.9L12 2.8z"/></svg>';
      els.starGarden.appendChild(star);
    }
  }

  function pluralStars(n) {
    const mod10 = n % 10;
    const mod100 = n % 100;
    if (mod10 === 1 && mod100 !== 11) return 'звёздочка';
    if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return 'звёздочки';
    return 'звёздочек';
  }

  function updateRoundUI() {
    els.streakNumber.textContent = String(game.streak);
    els.roundStars.textContent = String(game.roundStars);

    if (isPractice()) {
      els.progressChip.innerHTML = `Тренировка: <b>${game.roundStars}</b> ${pluralStars(game.roundStars)}`;
      const pct = Math.min(100, (game.roundStars % 12) / 12 * 100);
      els.roundProgress.style.width = pct + '%';
      els.progressTrack.setAttribute('aria-valuenow', String(game.roundStars % 12));
      const stars = $$('#starGarden .garden-star');
      stars.forEach((el, i) => el.classList.toggle('filled', i < (game.roundStars % 12)));
      els.rewardNote.textContent = game.roundStars === 0 ? 'Решай примеры спокойно и собирай звёзды!' : `Отлично! Уже ${game.roundStars} ${pluralStars(game.roundStars)}!`;
    } else {
      els.progressChip.innerHTML = `Раунд <b id="roundNumber">${game.round}</b> из 10`;
      const done = Math.min(game.round, ROUND_SIZE);
      const progress = ((done - (game.locked ? 0 : 1)) / ROUND_SIZE) * 100;
      const pct = Math.max(0, Math.min(100, progress));
      els.roundProgress.style.width = pct + '%';
      els.progressTrack.setAttribute('aria-valuenow', String(game.roundStars));
      $$('#starGarden .garden-star').forEach((el, i) => el.classList.toggle('filled', i < game.roundStars));
      const left = ROUND_SIZE - game.roundStars;
      if (game.roundStars === 0) els.rewardNote.textContent = DEFAULT_TEXT.rewardNote;
      else if (left > 0) els.rewardNote.textContent = `Ещё ${left} ${pluralStars(left)}!`;
      else els.rewardNote.textContent = DEFAULT_TEXT.rewardDone;
    }
  }

  function setFeedback(text, type) {
    const icon = type === 'good' ? ICON_CHECK : type === 'bad' ? ICON_X : '';
    els.feedback.className = 'feedback' + (type ? ' ' + type : '');
    els.feedback.innerHTML = `<span class="feedback-icon" aria-hidden="true">${icon}</span><span class="feedback-text"></span>`;
    els.feedback.querySelector('.feedback-text').textContent = text;
  }

  function generateProblem() {
    const lvl = currentLevel();
    let a, b;
    if (lvl.mode === 'double') {
      a = rand(lvl.min2, lvl.max2);
      b = rand(lvl.min1, lvl.max1);
      if (Math.random() > 0.5) [a, b] = [b, a];
    } else {
      a = rand(lvl.min, lvl.max);
      b = rand(lvl.min, lvl.max);
    }
    return { a, b };
  }

  function makeQuestion() {
    let a, b, key, guard = 0;
    do {
      ({ a, b } = generateProblem());
      key = `${a}x${b}`;
      guard++;
    } while (key === game.lastKey && guard < 30);
    game.lastKey = key;
    game.a = a; game.b = b; game.locked = false; game.hintUsed = false;

    const correct = a * b;
    const options = new Set([correct]);
    const deltas = shuffle([-1, 1, -2, 2, -10, 10, -a, a, -b, b, -3, 3, 5, -5, 11, -11]);
    for (const d of deltas) {
      if (options.size >= 4) break;
      const val = correct + d;
      if (val > 0 && val !== correct) options.add(val);
    }
    while (options.size < 4) {
      const p = generateProblem();
      const val = p.a * p.b;
      if (val > 0) options.add(val);
    }

    const answers = shuffle(Array.from(options).slice(0, 4));
    els.question.textContent = `${a} × ${b} = ?`;
    els.question.classList.remove('pop');
    void els.question.offsetWidth;
    els.question.classList.add('pop');

    els.answers.innerHTML = '';
    answers.forEach((val) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'answer-btn';
      btn.dataset.value = String(val);
      btn.setAttribute('aria-label', `Ответ: ${val}`);
      btn.innerHTML = `<span class="answer-icon" aria-hidden="true"></span><span class="answer-val">${val}</span>`;
      els.answers.appendChild(btn);
    });

    setFeedback(isPractice() ? 'Выбери ответ. Если нужно — нажми подсказку.' : 'Выбери нужный ответ', '');
    updateMentor();
    updateRoundUI();
  }

  function startRound(mode) {
    if (mode) state.mode = mode;
    saveState();
    clearTimeout(game.timer);
    game.round = 1;
    game.roundStars = 0;
    game.streak = 0;
    game.locked = false;
    game.lastKey = '';
    game.hintUsed = false;
    buildStarGarden();
    closeModal();
    updatePlayText();
    makeQuestion();
  }

  function ensureRound() {
    if (!els.answers.children.length) startRound();
  }

  function handleHint() {
    if (!isPractice() || game.locked || game.hintUsed) return;
    game.hintUsed = true;
    const { a, b } = game;
    const correct = a * b;
    let msg;
    if (b > 1 && b <= 12) msg = `Подсказка: ${a} × ${b - 1} = ${a * (b - 1)}, прибавь ещё ${a}.`;
    else if (a > 10) msg = `Подсказка: разложи ${a} × ${b} = (10 × ${b}) + (${a - 10} × ${b}) = ${10 * b} + ${(a - 10) * b}.`;
    else msg = `Подсказка: подумай, сколько будет ${a} взять ${b} раз.`;
    setFeedback(msg, '');
    updateMentor(`Подсказка от меня: ответ где-то рядом с ${correct > 10 ? correct - 3 : correct + 3}… попробуй сама!`);
    const buttons = $$('#answers .answer-btn');
    const wrongs = buttons.filter((b) => Number(b.dataset.value) !== correct);
    shuffle(wrongs).slice(0, 1).forEach((b) => b.classList.add('dim'));
    sfxTap();
  }

  function handleAnswer(btn) {
    if (game.locked) return;
    game.locked = true;

    const chosen = Number(btn.dataset.value);
    const correct = game.a * game.b;
    const buttons = $$('#answers .answer-btn');
    buttons.forEach((b) => { b.disabled = true; });

    if (chosen === correct) {
      btn.classList.add('correct');
      btn.querySelector('.answer-icon').innerHTML = ICON_CHECK;
      buttons.forEach((b) => { if (b !== btn) b.classList.add('dim'); });
      game.roundStars++;
      game.streak++;
      state.totalStars++;
      markPracticeDay();
      saveState();
      syncTopUI();
      setFeedback(pick(DEFAULT_TEXT.encouragements), 'good');
      updateMentor(pick(['Отлично! Так держать!', 'Верно! Ты молодец!', 'Супер! Я горжусь тобой!']));
      sfxCorrect();
    } else {
      btn.classList.add('wrong');
      btn.querySelector('.answer-icon').innerHTML = ICON_X;
      const correctBtn = buttons.find((b) => Number(b.dataset.value) === correct);
      if (correctBtn) {
        correctBtn.classList.add('reveal');
        correctBtn.querySelector('.answer-icon').innerHTML = ICON_CHECK;
      }
      buttons.forEach((b) => {
        if (!b.classList.contains('wrong') && !b.classList.contains('reveal')) b.classList.add('dim');
      });
      game.streak = 0;
      markPracticeDay();
      setFeedback(`${pick(DEFAULT_TEXT.retries)} ${game.a} × ${game.b} = ${correct}`, 'bad');
      updateMentor(isPractice() ? `Ничего страшного! Запомни: ${game.a} × ${game.b} = ${correct}.` : 'В следующий раз получится!');
      sfxWrong();
    }

    updateRoundUI();

    game.timer = setTimeout(() => {
      if (!isPractice() && game.round >= ROUND_SIZE) finishRound();
      else { game.round++; makeQuestion(); }
    }, isPractice() ? 1700 : 1500);
  }

  function finishRound() {
    const stars = game.roundStars;
    const lvl = currentLevel();
    const title = stars === 10 ? 'Ура! Идеальный раунд!'
      : stars >= 7 ? 'Отлично! Ты молодец!'
      : stars >= 4 ? 'Хорошая работа!'
      : 'Ты старалась — это главное!';
    const text = stars === 10
      ? `Идеально! Все 10 звёздочек на уровне «${lvl.label}» твои!`
      : `Ты собрала ${stars} ${pluralStars(stars)} из 10 на уровне «${lvl.label}». Попробуем ещё раз?`;

    els.finishTitle.textContent = title;
    els.finishText.textContent = text;
    els.modalStars.innerHTML = '';
    for (let i = 0; i < ROUND_SIZE; i++) {
      const s = document.createElement('span');
      s.textContent = '★';
      if (i < stars) { s.className = 'on'; s.style.animationDelay = `${i * 60}ms`; }
      els.modalStars.appendChild(s);
    }
    openModal();
    sfxWin();
    if (stars === 10) launchConfetti();
  }

  function openModal() {
    lastFocus = document.activeElement;
    els.finishModal.classList.remove('hidden');
    els.finishModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    setTimeout(() => els.playAgain.focus(), 50);
  }

  function closeModal() {
    if (els.finishModal.classList.contains('hidden')) return;
    els.finishModal.classList.add('hidden');
    els.finishModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') { lastFocus.focus(); lastFocus = null; }
  }

  function launchConfetti() {
    if (prefersReducedMotion()) return;
    const canvas = els.confettiCanvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = window.innerWidth;
    const h = window.innerHeight;
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const colors = ['#e58fb2', '#c8bbf2', '#f3cc62', '#bfe3d2', '#f4a9c4', '#fff', '#d6b9e8'];
    const pieces = [];
    for (let i = 0; i < 120; i++) {
      pieces.push({
        x: w * 0.5 + (Math.random() - 0.5) * w * 0.3, y: h * 0.35,
        vx: (Math.random() - 0.5) * 10, vy: -Math.random() * 12 - 4,
        size: Math.random() * 8 + 4, color: pick(colors),
        rot: Math.random() * Math.PI * 2, vr: (Math.random() - 0.5) * 0.2,
        shape: Math.random() > 0.5 ? 'rect' : 'circle', life: 1
      });
    }
    let frame = 0;
    function tick() {
      frame++;
      ctx.clearRect(0, 0, w, h);
      let alive = false;
      for (const p of pieces) {
        p.vy += 0.18; p.vx *= 0.995; p.x += p.vx; p.y += p.vy; p.rot += p.vr;
        if (frame > 140) p.life -= 0.025;
        if (p.life <= 0 || p.y > h + 20) continue;
        alive = true;
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.rot); ctx.globalAlpha = Math.max(0, p.life);
        ctx.fillStyle = p.color;
        if (p.shape === 'rect') ctx.fillRect(-p.size / 2, -p.size * 0.3, p.size, p.size * 0.6);
        else { ctx.beginPath(); ctx.arc(0, 0, p.size * 0.35, 0, Math.PI * 2); ctx.fill(); }
        ctx.restore();
      }
      if (alive && frame < 180) requestAnimationFrame(tick);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(tick);
  }

  function bindEvents() {
    $$('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const dest = btn.dataset.go;
        const mode = btn.dataset.mode;
        sfxTap();
        if (dest === 'play') { showView('play'); startRound(mode || state.mode); }
        else showView(dest);
      });
    });

    $$('.mode-switch-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.dataset.setMode;
        if (mode === state.mode) return;
        startRound(mode);
        showToast(mode === 'practice' ? 'Режим: тренировка' : 'Режим: игровой раунд');
        sfxTap();
      });
    });

    $$('.character-card').forEach((btn) => {
      btn.addEventListener('click', () => {
        const char = btn.dataset.character;
        state.character = char;
        saveState();
        applyCharacterUI();
        showToast(`${CHARACTERS[char].name} рядом!`);
        sfxTap();
      });
    });

    els.soundToggle.addEventListener('click', () => {
      state.soundOn = !state.soundOn;
      saveState();
      applySoundUI();
      if (state.soundOn) sfxTap();
    });

    els.levelSelect.addEventListener('change', () => {
      state.level = els.levelSelect.value;
      saveState();
      startRound();
      showToast(`Уровень: ${currentLevel().label}`);
    });

    els.hintBtn.addEventListener('click', handleHint);
    els.answers.addEventListener('click', (e) => {
      const btn = e.target.closest('.answer-btn');
      if (btn) handleAnswer(btn);
    });

    els.restartRound.addEventListener('click', () => { startRound(); showToast('Новый раунд!'); sfxTap(); });
    els.playAgain.addEventListener('click', () => { startRound(); sfxTap(); });
    els.toHome.addEventListener('click', () => { closeModal(); showView('home'); });
    els.finishModal.addEventListener('click', (e) => { if (e.target === els.finishModal) closeModal(); });

    els.calPrev.addEventListener('click', () => { calDate.setMonth(calDate.getMonth() - 1); renderCalendar(); });
    els.calNext.addEventListener('click', () => { calDate.setMonth(calDate.getMonth() + 1); renderCalendar(); });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !els.finishModal.classList.contains('hidden')) { e.preventDefault(); closeModal(); return; }
      if (els.views.play.classList.contains('hidden') || game.locked) return;
      if (!els.finishModal.classList.contains('hidden')) return;
      if (e.key >= '1' && e.key <= '4') {
        const btn = els.answers.children[Number(e.key) - 1];
        if (btn) btn.click();
      }
    });

    window.addEventListener('resize', () => {
      const c = els.confettiCanvas;
      if (c.width) { c.width = 0; c.height = 0; }
    });
  }

  function init() {
    syncTopUI();
    buildStarGarden();
    bindEvents();
    applyCharacterUI();
    renderCalendar();
    showView('home');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
