/* ================================================
   PORTFOLIO — Rajesh Gunasekar
   ================================================ */

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---- LOADER: phase 1 (terminal) → phase 2 (iPhone) ---- */

function showPhone() {
    const terminal = document.getElementById('loader-terminal');
    const phone    = document.getElementById('loader-phone');
    if (!terminal || !phone) return;

    // Fade terminal out
    terminal.style.transition = 'opacity .4s ease, transform .4s ease';
    terminal.style.opacity    = '0';
    terminal.style.transform  = 'scale(.95) translateY(-12px)';

    setTimeout(() => {
        terminal.style.display = 'none';
        phone.style.display    = 'flex';

        // Double rAF so the display change is painted before transition fires
        requestAnimationFrame(() => requestAnimationFrame(() => {
            phone.classList.add('show');

            const icon = document.getElementById('launch-icon');
            let launched = false;

            function trigger() {
                if (launched) return;
                launched = true;
                clearTimeout(auto);
                doLaunch();
            }

            icon.addEventListener('click', trigger, { once: true });
            // Auto-launch after 3.5 s if user hasn't tapped
            const auto = setTimeout(trigger, 3500);
        }));
    }, 420);
}

function doLaunch() {
    const icon  = document.getElementById('launch-icon');
    const flash = document.getElementById('launch-flash');
    const loader = document.getElementById('loader');
    if (!icon) return;

    // 1. Icon bursts
    icon.classList.add('launching');

    // 2. Flash the brand gradient across the screen
    setTimeout(() => {
        if (flash) flash.classList.add('on');

        // 3. While screen is white: swap out the loader
        setTimeout(() => {
            loader?.classList.add('out');
            // 4. Fade flash back out, revealing the portfolio
            if (flash) {
                flash.classList.remove('on');
                flash.classList.add('off');
                setTimeout(() => flash.remove(), 500);
            }
            startHeroTyping();
            countStats();
        }, 160);
    }, 260);
}

(function () {
    const body = document.getElementById('loader-body');
    if (!body) return;

    const LINES = [
        { prompt: '$ ', text: 'swift build',               speed: 55 },
        { prompt: '',   text: 'Compiling Rajesh.swift ...', speed: 14, muted: true,   prePause: 40  },
        { prompt: '',   text: 'Build complete ✓  (0.4s)',   speed: 30, success: true, prePause: 240 },
        { prompt: '$ ', text: 'launching portfolio',        speed: 48, prePause: 140 },
    ];

    if (reduced) {
        document.getElementById('loader')?.classList.add('out');
        setTimeout(() => { startHeroTyping(); countStats(); }, 100);
        return;
    }

    let current = 0;

    function typeLine(data, done) {
        const row = document.createElement('span');
        row.className = 'lt-line';

        if (data.prompt) {
            const p = document.createElement('span');
            p.className = 'lt-prompt';
            p.textContent = data.prompt;
            row.appendChild(p);
        }

        const t   = document.createElement('span');
        t.className = data.success ? 'lt-success' : data.muted ? 'lt-muted' : 'lt-cmd';
        row.appendChild(t);

        const cur = document.createElement('span');
        cur.className = 'lt-blink';
        row.appendChild(cur);

        body.appendChild(row);

        let i = 0;
        const iv = setInterval(() => {
            t.textContent = data.text.slice(0, ++i);
            if (i >= data.text.length) {
                clearInterval(iv);
                cur.remove();
                done();
            }
        }, data.speed);
    }

    function next() {
        if (current >= LINES.length) {
            // Terminal done → transition to iPhone home screen
            setTimeout(showPhone, 400);
            return;
        }
        const line = LINES[current++];
        setTimeout(() => typeLine(line, next), line.prePause || 0);
    }

    next();
})();

/* ---- PARTICLES (cursor-reactive) ---- */
(function () {
    const canvas = document.getElementById('particles');
    if (!canvas) return;
    const ctx  = canvas.getContext('2d');
    let pts    = [];
    let mouse  = { x: -9999, y: -9999 };

    function resize() {
        canvas.width  = window.innerWidth;
        canvas.height = window.innerHeight;
    }

    class Pt {
        constructor() { this.reset(true); }
        reset(init = false) {
            this.x  = Math.random() * canvas.width;
            this.y  = init ? Math.random() * canvas.height : (Math.random() > .5 ? -4 : canvas.height + 4);
            this.r  = Math.random() * 1.4 + 0.3;
            this.vx = (Math.random() - .5) * 0.28;
            this.vy = (Math.random() - .5) * 0.28;
            this.a  = Math.random() * 0.45 + 0.08;
            this.c  = Math.random() > .55 ? '0,122,255' : '88,86,214';
        }
        tick() {
            const dx = this.x - mouse.x, dy = this.y - mouse.y;
            const d  = Math.sqrt(dx * dx + dy * dy);
            if (d < 110 && d > 0) {
                const f = (110 - d) / 110 * 0.55;
                this.x += (dx / d) * f;
                this.y += (dy / d) * f;
            }
            this.x += this.vx;
            this.y += this.vy;
            if (this.x < -10 || this.x > canvas.width + 10 || this.y < -10 || this.y > canvas.height + 10) {
                this.reset();
            }
        }
        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.r, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${this.c},${this.a})`;
            ctx.fill();
        }
    }

    function build() {
        const n = Math.min(Math.floor((canvas.width * canvas.height) / 11000), 130);
        pts = Array.from({ length: n }, () => new Pt());
    }

    function links() {
        for (let i = 0; i < pts.length; i++) {
            for (let j = i + 1; j < pts.length; j++) {
                const dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
                const d  = Math.sqrt(dx * dx + dy * dy);
                if (d < 110) {
                    ctx.beginPath();
                    ctx.moveTo(pts[i].x, pts[i].y);
                    ctx.lineTo(pts[j].x, pts[j].y);
                    ctx.strokeStyle = `rgba(0,122,255,${(1 - d / 110) * 0.07})`;
                    ctx.lineWidth   = 0.5;
                    ctx.stroke();
                }
            }
        }
    }

    function frame() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        pts.forEach(p => { p.tick(); p.draw(); });
        links();
        requestAnimationFrame(frame);
    }

    resize(); build(); frame();
    window.addEventListener('resize', () => { resize(); build(); });
    window.addEventListener('mousemove', e => { mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });
})();

/* ---- NAVIGATION ---- */
(function () {
    const nav    = document.getElementById('nav');
    const burger = document.getElementById('burger');
    const drawer = document.getElementById('drawer');
    const links  = document.querySelectorAll('.nav-links a');

    window.addEventListener('scroll', () => {
        nav.classList.toggle('scrolled', window.scrollY > 50);
        updateActive();
    }, { passive: true });

    burger?.addEventListener('click', () => {
        const open = burger.classList.toggle('open');
        drawer?.classList.toggle('open', open);
        burger.setAttribute('aria-expanded', String(open));
    });

    drawer?.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
        burger.classList.remove('open');
        drawer.classList.remove('open');
    }));

    function updateActive() {
        const y   = window.scrollY + 120;
        const ids = ['hero','about','skills','projects','experience','contact'];
        let cur   = ids[0];
        ids.forEach(id => { const el = document.getElementById(id); if (el && el.offsetTop <= y) cur = id; });
        links.forEach(a => a.classList.toggle('active', a.getAttribute('href') === `#${cur}`));
    }

    updateActive();
})();

/* ---- THEME TOGGLE ---- */
(function () {
    const btn  = document.getElementById('theme-btn');
    const root = document.documentElement;

    btn?.addEventListener('click', () => {
        root.classList.add('theme-switching');
        setTimeout(() => root.classList.remove('theme-switching'), 350);
        const isLight = root.getAttribute('data-theme') === 'light';
        if (isLight) { root.removeAttribute('data-theme'); localStorage.setItem('theme', 'dark'); }
        else         { root.setAttribute('data-theme', 'light'); localStorage.setItem('theme', 'light'); }
    });
})();

/* ---- SCROLL ANIMATIONS ---- */
(function () {
    const obs = new IntersectionObserver(
        entries => entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); }),
        { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
    );
    document.querySelectorAll('.fade-up').forEach(el => obs.observe(el));
})();

/* ---- HERO TYPING ---- */
function startHeroTyping() {
    const firstEl = document.getElementById('typed-first');
    const lastEl  = document.getElementById('typed-last');
    const roleEl  = document.getElementById('hero-typed');

    if (reduced) {
        if (firstEl) firstEl.textContent = 'Rajesh';
        if (lastEl)  lastEl.textContent  = 'Gunasekar';
        if (roleEl)  roleEl.textContent  = 'Senior iOS Developer';
        return;
    }

    function typeInto(el, text, speed, onDone) {
        if (!el) { onDone?.(); return; }
        const cursor = document.createElement('span');
        cursor.className = 'type-cursor';
        el.appendChild(cursor);
        let i = 0;
        const iv = setInterval(() => {
            cursor.insertAdjacentText('beforebegin', text[i]);
            if (++i >= text.length) {
                clearInterval(iv);
                cursor.remove();
                onDone?.();
            }
        }, speed);
    }

    // Sequence: first name → last name → role
    typeInto(firstEl, 'Rajesh', 95, () => {
        setTimeout(() => {
            typeInto(lastEl, 'Gunasekar', 80, () => {
                setTimeout(() => {
                    if (!roleEl) return;
                    const cursor = document.createElement('span');
                    cursor.className = 'type-cursor';
                    roleEl.appendChild(cursor);
                    const text = 'Senior iOS Developer';
                    let i = 0;
                    const iv = setInterval(() => {
                        cursor.insertAdjacentText('beforebegin', text[i]);
                        if (++i >= text.length) {
                            clearInterval(iv);
                            setTimeout(() => cursor.classList.add('done'), 2000);
                        }
                    }, 55);
                }, 180);
            });
        }, 120);
    });
}

/* ---- STATS COUNTER ---- */
function countStats() {
    document.querySelectorAll('.stat-val[data-count]').forEach((el, idx) => {
        const target = parseFloat(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const dec    = parseInt(el.dataset.dec || '0');

        if (reduced) { el.textContent = (dec > 0 ? target.toFixed(dec) : target) + suffix; return; }

        setTimeout(() => {
            const dur   = 1500;
            const start = performance.now();
            function tick(now) {
                const p  = Math.min((now - start) / dur, 1);
                const e4 = 1 - Math.pow(1 - p, 4);
                const v  = target * e4;
                el.textContent = (dec > 0 ? v.toFixed(dec) : Math.round(v)) + suffix;
                if (p < 1) requestAnimationFrame(tick);
            }
            requestAnimationFrame(tick);
        }, idx * 130);
    });
}

/* ---- 3D IPHONE TILT ---- */
(function () {
    if (reduced) return;

    document.querySelectorAll('.proj-card').forEach(card => {
        const phone = card.querySelector('.iphone');
        if (!phone) return;

        card.addEventListener('mousemove', e => {
            const r = card.getBoundingClientRect();
            const x = (e.clientX - r.left) / r.width  - 0.5;
            const y = (e.clientY - r.top)  / r.height - 0.5;
            phone.style.transition = 'transform 0.1s ease';
            phone.style.transform  = `perspective(520px) rotateY(${x * 20}deg) rotateX(${y * -13}deg) scale(1.05)`;
        });

        card.addEventListener('mouseleave', () => {
            phone.style.transition = 'transform 0.55s cubic-bezier(.23,1,.32,1)';
            phone.style.transform  = 'perspective(520px) rotateY(0deg) rotateX(0deg) scale(1)';
        });
    });
})();

/* ---- MAGNETIC BUTTONS ---- */
(function () {
    if (reduced) return;

    document.querySelectorAll('.hero-actions .btn').forEach(btn => {
        btn.addEventListener('mousemove', e => {
            const r = btn.getBoundingClientRect();
            const x = (e.clientX - r.left - r.width  / 2) * 0.18;
            const y = (e.clientY - r.top  - r.height / 2) * 0.28;
            btn.style.transition = 'transform 0.1s ease, box-shadow 0.25s ease';
            btn.style.transform  = `translate(${x}px, ${y - 2}px)`;
        });
        btn.addEventListener('mouseleave', () => {
            btn.style.transition = 'transform 0.5s cubic-bezier(.23,1,.32,1), box-shadow 0.25s ease';
            btn.style.transform  = '';
        });
    });
})();

/* ---- HERO SPOTLIGHT ---- */
(function () {
    if (reduced) return;

    const hero = document.getElementById('hero');
    if (!hero) return;

    const spot = document.createElement('div');
    spot.className = 'hero-spotlight';
    hero.prepend(spot);

    hero.addEventListener('mousemove', e => {
        const r = hero.getBoundingClientRect();
        spot.style.setProperty('--mx', `${e.clientX - r.left}px`);
        spot.style.setProperty('--my', `${e.clientY - r.top}px`);
        hero.classList.add('lit');
    }, { passive: true });

    hero.addEventListener('mouseleave', () => hero.classList.remove('lit'));
})();

/* ---- PROFILE IMAGE TILT ---- */
(function () {
    if (reduced) return;
    const wrap  = document.querySelector('.about-img-wrap');
    const frame = document.querySelector('.about-img-frame');
    if (!wrap || !frame) return;

    wrap.addEventListener('mousemove', e => {
        const r = frame.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width  / 2) / (r.width  / 2);
        const y = (e.clientY - r.top  - r.height / 2) / (r.height / 2);
        frame.style.transition = 'transform 0.1s ease';
        frame.style.transform  = `perspective(700px) rotateX(${y * -6}deg) rotateY(${x * 8}deg) scale(1.02)`;
    });

    wrap.addEventListener('mouseleave', () => {
        frame.style.transition = 'transform 0.65s cubic-bezier(.23,1,.32,1)';
        frame.style.transform  = '';
    });
})();

/* ---- SMOOTH SCROLL ---- */
document.querySelectorAll('a[href^="#"]').forEach(a => {
    a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) { e.preventDefault(); target.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
    });
});
