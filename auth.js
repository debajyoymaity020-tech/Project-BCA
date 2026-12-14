// Backend ka address. Abhi local test ke liye, baad mein asli server ka address daalna.
const API = 'http://localhost:3000';

// Backend ko JSON bhejne wala chhota helper
async function post(path, data) {
    try {
        const res = await fetch(API + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await res.json();
    } catch (e) {
        return { ok: false, message: 'Server se connect nahi ho pa raha' };
    }
}

/* ================= SIGN UP ================= */

// Step 1: Send OTP dabate hi OTP wala box khulega
document.getElementById('su-send').addEventListener('click', async function () {
    const name = document.getElementById('su-name').value.trim();
    const email = document.getElementById('su-email').value.trim();

    if (name === '' || email === '') { say('su-msg', 'Naam aur Gmail dono bharo'); return; }
    if (!email.includes('@')) { say('su-msg', 'Sahi email daalo'); return; }

    say('su-msg', 'OTP bhej rahe hain...', true);
    const r = await post('/signup/send-otp', { name: name, email: email });

    if (r.ok) {
        say('su-msg', 'OTP aapke email par bhej diya gaya', true);
        showStep('su', 2);   // OTP box + Verify OTP button yahan khulta hai
    } else {
        say('su-msg', r.message || 'OTP nahi ja paya');
    }
});

// Step 2: Verify OTP dabane par password wala step khulega
document.getElementById('su-verify').addEventListener('click', async function () {
    const email = document.getElementById('su-email').value.trim();
    const otp = document.getElementById('su-otp').value.trim();

    if (otp === '') { say('su-msg', 'OTP daalo'); return; }

    const r = await post('/signup/verify-otp', { email: email, otp: otp });

    if (r.ok) {
        say('su-msg', 'OTP sahi hai. Ab password set karo', true);
        showStep('su', 3);
    } else {
        say('su-msg', r.message || 'OTP galat hai');
    }
});

// Step 3: Password set karke account banega, phir login page par palat jayega
document.getElementById('su-save').addEventListener('click', async function () {
    const name = document.getElementById('su-name').value.trim();
    const email = document.getElementById('su-email').value.trim();
    const p1 = document.getElementById('su-pass').value;
    const p2 = document.getElementById('su-pass2').value;

    if (p1.length < 6) { say('su-msg', 'Password kam se kam 6 akshar ka rakho'); return; }
    if (p1 !== p2) { say('su-msg', 'Dono password match nahi kar rahe'); return; }

    const r = await post('/signup/set-password', { name: name, email: email, password: p1 });

    if (r.ok) {
        say('su-msg', '');
        say('login-msg', 'Account ban gaya. Ab login karo', true);
        document.getElementById('login-email').value = email;
        goTo('p-login');   // page palat kar login par
    } else {
        say('su-msg', r.message || 'Account nahi ban paya');
    }
});

/* ================= LOGIN ================= */

document.getElementById('login-btn').addEventListener('click', async function () {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-pass').value;

    if (email === '' || password === '') { say('login-msg', 'Email aur password dono bharo'); return; }

    const r = await post('/login', { email: email, password: password });

    if (r.ok) {
        loginSuccess(r.name || 'Student');   // spinner dikhakar Bca sylabus.html khulega
    } else {
        say('login-msg', r.message || 'Email ya password galat hai');
    }
});

/* ================= FORGOT PASSWORD ================= */

document.getElementById('fp-send').addEventListener('click', async function () {
    const email = document.getElementById('fp-email').value.trim();
    if (email === '') { say('fp-msg', 'Email daalo'); return; }

    say('fp-msg', 'OTP bhej rahe hain...', true);
    const r = await post('/forgot/send-otp', { email: email });

    if (r.ok) {
        say('fp-msg', 'OTP aapke email par bhej diya gaya', true);
        showStep('fp', 2);
    } else {
        say('fp-msg', r.message || 'Ye email registered nahi hai');
    }
});

document.getElementById('fp-save').addEventListener('click', async function () {
    const email = document.getElementById('fp-email').value.trim();
    const otp = document.getElementById('fp-otp').value.trim();
    const password = document.getElementById('fp-pass').value;

    if (otp === '' || password.length < 6) { say('fp-msg', 'OTP daalo aur 6 akshar ka naya password rakho'); return; }

    const r = await post('/forgot/reset', { email: email, otp: otp, password: password });

    if (r.ok) {
        say('fp-msg', '');
        say('login-msg', 'Password badal gaya. Ab login karo', true);
        document.getElementById('login-email').value = email;
        goTo('p-login');
    } else {
        say('fp-msg', r.message || 'OTP galat hai');
    }
});