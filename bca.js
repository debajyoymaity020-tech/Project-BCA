const $ = (id) => document.getElementById(id);

/* ---------- localStorage helpers ---------- */
function load(key, fallback) {
    try {
        const v = localStorage.getItem(key);
        return v === null ? fallback : JSON.parse(v);
    } catch (e) {
        return fallback;
    }
}
function save(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- user name (login page saves "nt") ---------- */
$('user').textContent = localStorage.getItem('nt') || 'user';

/* ---------- profile photo + camera menu ---------- */
const btn = $('btn'), inf = $('inf'), img = $('img'), icon = $('icon'), abs = $('abs');

function closeMenu() {
    abs.classList.remove('show');
    btn.classList.remove('active-cam');
}
btn.addEventListener('click', (e) => {
    e.stopPropagation();
    abs.classList.toggle('show');
    btn.classList.toggle('active-cam');
});
$('photo').addEventListener('click', () => { inf.click(); closeMenu(); });
$('clear').addEventListener('click', () => {
    img.style.display = 'none';
    img.src = '';
    inf.value = '';
    icon.style.display = 'block';
    closeMenu();
});
inf.addEventListener('change', () => {
    const file = inf.files[0];
    if (!file) return;
    img.src = URL.createObjectURL(file);
    img.style.display = 'block';
    icon.style.display = 'none';
});
document.addEventListener('click', (e) => {
    if (!abs.contains(e.target) && e.target !== btn) closeMenu();
});

/* ---------- dark mode ---------- */
function setDark(on) {
    document.body.classList.toggle('dark', on);
    $('sw').classList.toggle('on', on);
    save('dark', on);
}
$('mode').addEventListener('click', (e) => {
    e.preventDefault();
    setDark(!document.body.classList.contains('dark'));
});
setDark(load('dark', false));

/* ---------- subjects (student types them) ---------- */
const MAX_SUBJECTS = 12;
let subjects = load('subjects', []);      // [{ name: "C Programming", done: false }]

function saveSubjects() {
    save('subjects', subjects);
}

function addSubject() {
    const input = $('subInput');
    const name = input.value.trim();
    if (name === '') return;
    if (subjects.length >= MAX_SUBJECTS) {
        alert('You can add up to ' + MAX_SUBJECTS + ' subjects.');
        return;
    }
    const same = subjects.some((s) => s.name.toLowerCase() === name.toLowerCase());
    if (!same) {
        subjects.push({ name: name, done: false });
        saveSubjects();
    }
    input.value = '';
    input.focus();
    drawAll();
}

$('addBtn').addEventListener('click', addSubject);
$('subInput').addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
        e.preventDefault();
        addSubject();
    }
});

/* ---------- subject list + progress ---------- */
function drawChecks() {
    const list = $('checks');
    list.innerHTML = '';

    if (subjects.length === 0) {
        const li = document.createElement('li');
        li.className = 'empty';
        li.textContent = 'No subject yet. Type your first subject above and press Add.';
        list.appendChild(li);
        return;
    }

    subjects.forEach((s, index) => {
        const li = document.createElement('li');
        const box = document.createElement('input');
        const label = document.createElement('span');
        const del = document.createElement('button');

        box.type = 'checkbox';
        box.checked = s.done;
        label.textContent = s.name;
        del.type = 'button';
        del.className = 'rm';
        del.textContent = '×';
        del.setAttribute('aria-label', 'Remove ' + s.name);
        li.classList.toggle('done', s.done);

        box.addEventListener('change', () => {
            s.done = box.checked;
            saveSubjects();
            li.classList.toggle('done', s.done);
            drawProgress();
        });
        del.addEventListener('click', () => {
            subjects.splice(index, 1);
            saveSubjects();
            drawAll();
        });

        li.append(box, label, del);
        list.appendChild(li);
    });
}

function drawProgress() {
    const total = subjects.length;
    const count = subjects.filter((s) => s.done).length;
    const percent = total === 0 ? 0 : Math.round((count / total) * 100);
    $('progBar').style.width = percent + '%';
    $('progText').textContent = count + ' of ' + total + ' done (' + percent + '%)';
}

/* ---------- study timer ---------- */
const today = new Date().toISOString().slice(0, 10);
let seconds = load('study-' + today, 0);
let goal = load('goal', 2);
let timer = null;

function pad(n) { return String(n).padStart(2, '0'); }

function drawTime() {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    $('clock').textContent = pad(h) + ':' + pad(m) + ':' + pad(seconds % 60);
    const percent = Math.min(100, (seconds / (goal * 3600)) * 100);
    $('timeBar').style.width = percent + '%';
    $('timeText').textContent = Math.floor(seconds / 60) + ' min of ' + goal + (goal === 1 ? ' hour' : ' hours');
}

$('startBtn').addEventListener('click', () => {
    const b = $('startBtn');
    if (timer) {
        clearInterval(timer);
        timer = null;
        b.innerHTML = '<i class="fa-solid fa-play"></i> Start studying';
        b.classList.remove('stop');
    } else {
        timer = setInterval(() => {
            seconds++;
            save('study-' + today, seconds);
            drawTime();
        }, 1000);
        b.innerHTML = '<i class="fa-solid fa-pause"></i> Stop';
        b.classList.add('stop');
    }
});

$('goal').value = String(goal);
$('goal').addEventListener('change', () => {
    goal = Number($('goal').value);
    save('goal', goal);
    drawTime();
    drawWeek();
});

/* ---------- weekly plan: subjects shared equally over Mon to Sun ---------- */
/*  1 to 7 subjects  -> one subject per day (repeats from the start if fewer than 7)
    8 to 12 subjects -> subjects are dealt out round robin, 1 or 2 per day          */
function subjectsForDay(dayIndex) {
    const n = subjects.length;
    if (n === 0) return [];
    if (n <= 7) return [subjects[dayIndex % n].name];
    return subjects.filter((s, j) => j % 7 === dayIndex).map((s) => s.name);
}

function drawWeek() {
    const names = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayIndex = (new Date().getDay() + 6) % 7;     // Monday = 0
    const box = $('week');
    box.innerHTML = '';

    if (subjects.length === 0) {
        const msg = document.createElement('div');
        msg.className = 'small';
        msg.style.gridColumn = '1 / -1';
        msg.textContent = 'Add your subjects above to see your weekly plan.';
        box.appendChild(msg);
        return;
    }

    names.forEach((name, i) => {
        const day = document.createElement('div');
        day.className = 'day' + (i === todayIndex ? ' today' : '');

        const title = document.createElement('b');
        title.textContent = name;
        day.appendChild(title);

        const list = subjectsForDay(i);
        const hours = Math.round((goal / list.length) * 10) / 10;
        list.forEach((subject) => {
            const line = document.createElement('div');
            line.textContent = subject;
            const time = document.createElement('em');
            time.textContent = hours + (hours === 1 ? ' hour' : ' hours');
            day.append(line, time);
        });
        box.appendChild(day);
    });
}

function drawAll() {
    drawChecks();
    drawProgress();
    drawWeek();
}

drawAll();
drawTime();