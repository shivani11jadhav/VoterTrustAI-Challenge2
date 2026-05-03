// ── State ────────────────────────────────────────────────────
let alarms = JSON.parse(localStorage.getItem('chronoAlarms') || '[]');
let audioCtx = null;
let alarmInterval = null;
let currentFiringAlarm = null;

// ── Clock Engine ─────────────────────────────────────────────
function updateClock() {
  const now = new Date();

  // Date
  const days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  const months = ['January','February','March','April','May','June',
                  'July','August','September','October','November','December'];
  document.getElementById('dateDisplay').textContent =
    `${days[now.getDay()]}, ${months[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;

  // Time
  let h = now.getHours();
  const m = now.getMinutes();
  const s = now.getSeconds();
  const ampm = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;

  document.getElementById('clockHours').textContent   = String(h).padStart(2,'0');
  document.getElementById('clockMinutes').textContent = String(m).padStart(2,'0');
  document.getElementById('clockSeconds').textContent = String(s).padStart(2,'0');
  document.getElementById('clockAmPm').textContent    = ampm;

  // Timezone
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;
  document.getElementById('timezoneDisplay').textContent = tz;

  // Check alarms
  checkAlarms(h, m, s, ampm);
}

// ── Alarm Check ───────────────────────────────────────────────
function checkAlarms(h, m, s, ampm) {
  if (s !== 0) return; // Check only at second 0
  alarms.forEach(alarm => {
    if (!alarm.active) return;
    if (alarm.hour === h && alarm.minute === m && alarm.ampm === ampm) {
      fireAlarm(alarm);
    }
  });
}

function fireAlarm(alarm) {
  if (currentFiringAlarm) return;
  currentFiringAlarm = alarm;

  // Visual
  document.getElementById('alertLabel').textContent = alarm.label || 'Time to wake up!';
  document.getElementById('alertTime').textContent =
    `${String(alarm.hour).padStart(2,'0')}:${String(alarm.minute).padStart(2,'0')} ${alarm.ampm}`;
  document.getElementById('alertOverlay').classList.add('show');
  document.body.classList.add('alarm-flash');
  setTimeout(() => document.body.classList.remove('alarm-flash'), 2500);

  // Sound — Web Audio API beep sequence
  startAlarmSound();

  // Auto-dismiss after 60s
  alarmInterval = setTimeout(dismissAlarm, 60000);
}

function startAlarmSound() {
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) { return; }

  function beep(startTime, freq, dur) {
    const osc  = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.frequency.value = freq;
    osc.type = 'sine';
    gain.gain.setValueAtTime(0, startTime);
    gain.gain.linearRampToValueAtTime(0.5, startTime + 0.05);
    gain.gain.setValueAtTime(0.5, startTime + dur - 0.05);
    gain.gain.linearRampToValueAtTime(0, startTime + dur);
    osc.start(startTime);
    osc.stop(startTime + dur);
  }

  // Pattern: three short beeps, repeat 12 times
  const pattern = [0, 0.35, 0.7]; // offsets within a group
  const groupLen = 1.4;
  const repeats  = 12;
  const now = audioCtx.currentTime;
  for (let rep = 0; rep < repeats; rep++) {
    pattern.forEach(offset => beep(now + rep * groupLen + offset, 880, 0.25));
  }
}

function dismissAlarm() {
  document.getElementById('alertOverlay').classList.remove('show');
  clearTimeout(alarmInterval);
  alarmInterval = null;
  if (audioCtx) { try { audioCtx.close(); } catch(_) {} audioCtx = null; }
  currentFiringAlarm = null;
}

// ── Set / Clear Alarm ─────────────────────────────────────────
function setAlarm() {
  let h = parseInt(document.getElementById('alarmHour').value, 10);
  let m = parseInt(document.getElementById('alarmMinute').value, 10);
  const ap    = document.getElementById('alarmAmPm').value;
  const label = document.getElementById('alarmLabel').value.trim();

  // Validate
  if (isNaN(h) || h < 1 || h > 12) { flashInput('alarmHour'); return; }
  if (isNaN(m) || m < 0 || m > 59) { flashInput('alarmMinute'); return; }

  const alarm = {
    id: Date.now(),
    hour: h, minute: m, ampm: ap,
    label: label || null,
    active: true
  };
  alarms.push(alarm);
  saveAlarms();
  renderAlarmsList();
  updateBadge();
  document.getElementById('clearAlarmBtn').disabled = false;

  // Reset label
  document.getElementById('alarmLabel').value = '';

  // Button feedback
  const btn = document.getElementById('setAlarmBtn');
  btn.textContent = '✓ Alarm Set!';
  btn.style.background = 'linear-gradient(135deg,#68d391,#38a169)';
  setTimeout(() => {
    btn.innerHTML = '<span>Set Alarm</span><span class="btn-icon">✓</span>';
    btn.style.background = '';
  }, 1500);
}

function clearAlarm() {
  alarms = [];
  saveAlarms();
  renderAlarmsList();
  updateBadge();
  document.getElementById('clearAlarmBtn').disabled = true;
}

function deleteAlarm(id) {
  alarms = alarms.filter(a => a.id !== id);
  saveAlarms();
  renderAlarmsList();
  updateBadge();
  if (!alarms.length) document.getElementById('clearAlarmBtn').disabled = true;
}

// ── Render ────────────────────────────────────────────────────
function renderAlarmsList() {
  const list = document.getElementById('alarmsList');
  if (!alarms.length) { list.innerHTML = ''; return; }
  list.innerHTML = alarms.map(a => `
    <div class="alarm-item" id="alarm-${a.id}">
      <div>
        <div class="alarm-item-time">
          ${String(a.hour).padStart(2,'0')}:${String(a.minute).padStart(2,'0')} ${a.ampm}
        </div>
        ${a.label ? `<div class="alarm-item-label">${escHtml(a.label)}</div>` : ''}
      </div>
      <button class="alarm-item-del" onclick="deleteAlarm(${a.id})" title="Delete alarm">✕</button>
    </div>
  `).join('');
}

function updateBadge() {
  const badge   = document.getElementById('alarmBadge');
  const badgeTxt = document.getElementById('badgeText');
  if (!alarms.length) {
    badge.classList.remove('active');
    badgeTxt.textContent = 'No alarm set';
  } else {
    badge.classList.add('active');
    const next = alarms[alarms.length - 1];
    badgeTxt.textContent =
      `Alarm at ${String(next.hour).padStart(2,'0')}:${String(next.minute).padStart(2,'0')} ${next.ampm}` +
      (next.label ? ` — ${next.label}` : '');
  }
}

// ── Helpers ───────────────────────────────────────────────────
function saveAlarms() { localStorage.setItem('chronoAlarms', JSON.stringify(alarms)); }

function escHtml(str) {
  return str.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

function flashInput(id) {
  const el = document.getElementById(id);
  el.style.borderColor = 'var(--danger)';
  el.style.boxShadow = '0 0 0 3px rgba(252,129,129,0.3)';
  setTimeout(() => { el.style.borderColor = ''; el.style.boxShadow = ''; }, 1200);
}

// ── Input formatting guards ───────────────────────────────────
document.getElementById('alarmHour').addEventListener('blur', function() {
  let v = parseInt(this.value,10);
  if (isNaN(v) || v < 1)  v = 1;
  if (v > 12) v = 12;
  this.value = String(v).padStart(2,'0');
});
document.getElementById('alarmMinute').addEventListener('blur', function() {
  let v = parseInt(this.value,10);
  if (isNaN(v) || v < 0) v = 0;
  if (v > 59) v = 59;
  this.value = String(v).padStart(2,'0');
});

// ── Init ──────────────────────────────────────────────────────
renderAlarmsList();
updateBadge();
if (alarms.length) document.getElementById('clearAlarmBtn').disabled = false;
updateClock();
setInterval(updateClock, 1000);
