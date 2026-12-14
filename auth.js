// Backend address. For local testing only. Replace with the real server address later.
const API = 'http://localhost:3000';

// Small helper that sends JSON to the backend
async function post(path, data) {
    try {
        const res = await fetch(API + path, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data)
        });
        return await res.json();
    } catch (e) {
        return { ok: false, message: 'Unable to connect to the server' };
    }
}

/* ================= SIGN UP ================= */

// Step 1: Clicking Send OTP opens the OTP box
document.getElementById('su-send').addEventListener('click', async function () {
    const name = document.getElementById('su-name').value.trim();
    const email = document.getElementById('su-email').value.trim();

    if (name === '' || email === '') { say('su-msg', 'Please enter both your name and Gmail'); return; }
    if (!email.includes('@')) { say('su-msg', 'Please enter a valid email'); return; }

    say('su-msg', 'Sending OTP...', true);
    const r = await post('/signup/send-otp', { name: name, email: email });

    if (r.ok) {
        say('su-msg', 'OTP has been sent to your email', true);
        showStep('su', 2);   // OTP box and Verify OTP button open here
    } else {
        say('su-msg', r.message || 'Could not send the OTP');
    }
});

// Step 2: Clicking Verify OTP opens the password step
document.getElementById('su-verify').addEventListener('click', async function () {
    const email = document.getElementById('su-email').value.trim();
    const otp = document.getElementById('su-otp').value.trim();

    if (otp === '') { say('su-msg', 'Please enter the OTP'); return; }

    const r = await post('/signup/verify-otp', { email: email, otp: otp });

    if (r.ok) {
        say('su-msg', 'OTP verified. Now set your password', true);
        showStep('su', 3);
    } else {
        say('su-msg', r.message || 'Incorrect OTP');
    }
});

// Step 3: Set the password, create the account, then go back to the login page
document.getElementById('su-save').addEventListener('click', async function () {
    const name = document.getElementById('su-name').value.trim();
    const email = document.getElementById('su-email').value.trim();
    const p1 = document.getElementById('su-pass').value;
    const p2 = document.getElementById('su-pass2').value;

    if (p1.length < 6) { say('su-msg', 'Password must be at least 6 characters'); return; }
    if (p1 !== p2) { say('su-msg', 'Both passwords do not match'); return; }

    const r = await post('/signup/set-password', { name: name, email: email, password: p1 });

    if (r.ok) {
        say('su-msg', '');
        say('login-msg', 'Account created. Please log in', true);
        document.getElementById('login-email').value = email;
        goTo('p-login');   // flip back to the login page
    } else {
        say('su-msg', r.message || 'Could not create the account');
    }
});

/* ================= LOGIN ================= */

document.getElementById('login-btn').addEventListener('click', async function () {
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-pass').value;

    if (email === '' || password === '') { say('login-msg', 'Please enter both email and password'); return; }

    const r = await post('/login', { email: email, password: password });

    if (r.ok) {
        loginSuccess(r.name || 'Student');   // shows the spinner, then opens Bca sylabus.html
    } else {
        say('login-msg', r.message || 'Incorrect email or password');
    }
});

/* ================= FORGOT PASSWORD ================= */

document.getElementById('fp-send').addEventListener('click', async function () {
    const email = document.getElementById('fp-email').value.trim();
    if (email === '') { say('fp-msg', 'Please enter your email'); return; }

    say('fp-msg', 'Sending OTP...', true);
    const r = await post('/forgot/send-otp', { email: email });

    if (r.ok) {
        say('fp-msg', 'OTP has been sent to your email', true);
        showStep('fp', 2);
    } else {
        say('fp-msg', r.message || 'This email is not registered');
    }
});

document.getElementById('fp-save').addEventListener('click', async function () {
    const email = document.getElementById('fp-email').value.trim();
    const otp = document.getElementById('fp-otp').value.trim();
    const password = document.getElementById('fp-pass').value;

    if (otp === '' || password.length < 6) { say('fp-msg', 'Enter the OTP and a new password of at least 6 characters'); return; }

    const r = await post('/forgot/reset', { email: email, otp: otp, password: password });

    if (r.ok) {
        say('fp-msg', '');
        say('login-msg', 'Password changed. Please log in', true);
        document.getElementById('login-email').value = email;
        goTo('p-login');
    } else {
        say('fp-msg', r.message || 'Incorrect OTP');
    }
});