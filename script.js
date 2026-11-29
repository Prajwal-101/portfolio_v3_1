// =====================================================================
// Prajwal Suryavanshi — Portfolio v3 (vanilla JS, no libraries)
// =====================================================================

const $ = (s, c = document) => c.querySelector(s);
const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
const EMAIL = 'prajwalsuryavanshi0@gmail.com';
const CV = 'Prajwal_Suryavanshi.pdf';

const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    sget(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } },
    sset(k, v) { try { sessionStorage.setItem(k, v); } catch (e) { /* ignore */ } }
};

/* ---------------- Toast ---------------- */
let toastTimer;
function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove('show'), 2200);
}

/* ---------------- Theme ---------------- */
const Theme = (() => {
    const root = document.documentElement;
    const btn = $('#theme-toggle');
    const listeners = [];
    const apply = (t) => {
        root.setAttribute('data-theme', t);
        btn.innerHTML = t === 'dark' ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        $('meta[name="theme-color"]').setAttribute('content', t === 'dark' ? '#0b0b0c' : '#f3f1ea');
        listeners.forEach((fn) => fn(t));
    };
    const toggle = () => {
        const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        apply(next);
        store.set('theme', next);
        return next;
    };
    apply(store.get('theme') || 'dark');
    btn.addEventListener('click', toggle);
    return { toggle, onChange: (fn) => listeners.push(fn) };
})();

/* ---------------- Loader ---------------- */
(function loader() {
    const el = $('#loader');
    const count = $('#loader-count');
    const bar = $('#loader-bar');
    const finish = () => {
        el.classList.add('done');
        document.body.classList.add('ready');
        setTimeout(() => el.remove(), 1200);
    };
    if (reduceMotion || store.sget('seen')) { el.style.transition = 'none'; finish(); return; }
    store.sset('seen', '1');

    const dur = 1300, start = performance.now();
    const step = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const e = 1 - Math.pow(1 - p, 3);
        count.textContent = Math.round(e * 100);
        bar.style.width = (e * 100) + '%';
        if (p < 1) requestAnimationFrame(step); else setTimeout(finish, 150);
    };
    requestAnimationFrame(step);
})();

/* ---------------- Cursor + magnetic ---------------- */
(function cursor() {
    if (!finePointer || reduceMotion) return;
    const dot = $('#cursor-dot'), ring = $('#cursor-ring');
    let x = innerWidth / 2, y = innerHeight / 2, rx = x, ry = y;

    addEventListener('mousemove', (e) => {
        x = e.clientX; y = e.clientY;
        dot.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%)`;
        document.body.classList.add('cursor-on');
    }, { passive: true });
    document.addEventListener('mouseleave', () => document.body.classList.remove('cursor-on'));

    const loop = () => {
        rx += (x - rx) * 0.18; ry += (y - ry) * 0.18;
        ring.style.transform = `translate(${rx}px, ${ry}px) translate(-50%, -50%)`;
        requestAnimationFrame(loop);
    };
    loop();

    const hoverSel = 'a, button, [data-tilt], input, textarea, .node';
    document.addEventListener('mouseover', (e) => { if (e.target.closest(hoverSel)) document.body.classList.add('cursor-hover'); });
    document.addEventListener('mouseout', (e) => { if (e.target.closest(hoverSel)) document.body.classList.remove('cursor-hover'); });

    $$('[data-magnetic]').forEach((el) => {
        el.addEventListener('mousemove', (e) => {
            const r = el.getBoundingClientRect();
            const mx = e.clientX - r.left - r.width / 2;
            const my = e.clientY - r.top - r.height / 2;
            el.style.transform = `translate(${mx * 0.25}px, ${my * 0.35}px)`;
        });
        el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
})();

/* ---------------- Nav: scrolled / hide / progress / active ---------------- */
(function nav() {
    const navEl = $('#nav');
    const progress = $('#progress');
    let lastY = scrollY, ticking = false;

    const update = () => {
        const y = scrollY;
        navEl.classList.toggle('scrolled', y > 20);
        const menuOpen = $('#menu').classList.contains('open');
        navEl.classList.toggle('hidden', !menuOpen && y > 500 && y > lastY + 4);
        if (y < lastY - 4 || y < 500) navEl.classList.remove('hidden');
        lastY = y;
        const max = document.documentElement.scrollHeight - innerHeight;
        progress.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
        ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();

    const links = $$('.nav-pill a');
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (!en.isIntersecting) return;
            links.forEach((l) => l.classList.toggle('active', l.getAttribute('href') === '#' + en.target.id));
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach((s) => io.observe(s));
})();

/* ---------------- Mobile menu ---------------- */
const Menu = (() => {
    const btn = $('#menu-toggle'), menu = $('#menu');
    const set = (open) => {
        menu.classList.toggle('open', open);
        menu.setAttribute('aria-hidden', String(!open));
        btn.setAttribute('aria-expanded', String(open));
        btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
        document.body.classList.toggle('no-scroll', open);
    };
    btn.addEventListener('click', () => set(!menu.classList.contains('open')));
    $$('a', menu).forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('resize', () => { if (innerWidth >= 1024) set(false); });
    return { close: () => set(false) };
})();

/* ---------------- Clock (Bangalore) ---------------- */
(function clock() {
    const el = $('#clock');
    const fmt = new Intl.DateTimeFormat('en-IN', { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'Asia/Kolkata' });
    const tick = () => { el.textContent = fmt.format(new Date()); };
    tick(); setInterval(tick, 15000);
})();

/* ---------------- Hero canvas: distributed-systems network ---------------- */
(function heroCanvas() {
    const canvas = $('#hero-canvas');
    const ctx = canvas.getContext('2d');
    let w, h, dpr, nodes = [], running = true, color = '200,255,61', lineColor = '255,255,255';
    const mouse = { x: -9999, y: -9999 };

    const readColors = () => {
        const light = document.documentElement.getAttribute('data-theme') === 'light';
        color = light ? '74,115,0' : '200,255,61';
        lineColor = light ? '18,18,18' : '255,255,255';
    };
    Theme.onChange(() => { readColors(); if (reduceMotion) draw(); });
    readColors();

    const resize = () => {
        dpr = Math.min(devicePixelRatio || 1, 2);
        w = canvas.clientWidth; h = canvas.clientHeight;
        canvas.width = w * dpr; canvas.height = h * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        const count = Math.min(90, Math.floor((w * h) / 16000));
        nodes = Array.from({ length: count }, () => ({
            x: Math.random() * w, y: Math.random() * h,
            vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
            r: Math.random() * 1.6 + 0.6,
            hub: Math.random() < 0.08
        }));
        if (reduceMotion) draw();
    };

    const draw = () => {
        ctx.clearRect(0, 0, w, h);
        const maxD = Math.min(150, w / 6);
        for (let i = 0; i < nodes.length; i++) {
            const a = nodes[i];
            for (let j = i + 1; j < nodes.length; j++) {
                const b = nodes[j];
                const dx = a.x - b.x, dy = a.y - b.y, d = Math.hypot(dx, dy);
                if (d < maxD) {
                    ctx.strokeStyle = `rgba(${lineColor},${(1 - d / maxD) * 0.12})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
                }
            }
            const md = Math.hypot(a.x - mouse.x, a.y - mouse.y);
            if (md < 180) {
                ctx.strokeStyle = `rgba(${color},${(1 - md / 180) * 0.6})`;
                ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
            }
            ctx.fillStyle = a.hub ? `rgba(${color},0.9)` : `rgba(${lineColor},0.45)`;
            ctx.beginPath(); ctx.arc(a.x, a.y, a.hub ? a.r + 1.4 : a.r, 0, Math.PI * 2); ctx.fill();
        }
    };

    const step = () => {
        if (!running) return;
        for (const n of nodes) {
            n.x += n.vx; n.y += n.vy;
            if (n.x < 0 || n.x > w) n.vx *= -1;
            if (n.y < 0 || n.y > h) n.vy *= -1;
            const dx = mouse.x - n.x, dy = mouse.y - n.y, d = Math.hypot(dx, dy);
            if (d < 180 && d > 1) { n.x += dx / d * 0.25; n.y += dy / d * 0.25; }
        }
        draw();
        requestAnimationFrame(step);
    };

    const hero = $('#home');
    hero.addEventListener('pointermove', (e) => {
        const r = canvas.getBoundingClientRect();
        mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
    });
    hero.addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });

    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(resize, 150); });
    resize();
    if (reduceMotion) return;

    new IntersectionObserver(([en]) => {
        const was = running; running = en.isIntersecting && !document.hidden;
        if (running && !was) step();
    }).observe(hero);
    document.addEventListener('visibilitychange', () => {
        const was = running; running = !document.hidden;
        if (running && !was) step();
    });
    step();
})();

/* ---------------- Scramble text ---------------- */
function scramble(el) {
    if (reduceMotion || el.dataset.done) return;
    el.dataset.done = '1';
    const final = el.textContent;
    el.setAttribute('aria-label', final);
    const chars = '!<>-_\\/[]{}=+*^?#01';
    const dur = 750, start = performance.now();
    const frame = (now) => {
        const p = Math.min((now - start) / dur, 1);
        const revealed = Math.floor(final.length * p);
        let out = '';
        for (let i = 0; i < final.length; i++) {
            const c = final[i];
            out += i < revealed || c === ' ' ? c : chars[(Math.random() * chars.length) | 0];
        }
        el.textContent = out;
        if (p < 1) requestAnimationFrame(frame); else el.textContent = final;
    };
    requestAnimationFrame(frame);
}

/* ---------------- Count-up ---------------- */
function countUp(el) {
    const target = parseFloat(el.dataset.count);
    const dec = parseInt(el.dataset.dec || '0', 10);
    const pre = el.dataset.pre || '', suf = el.dataset.suf || '';
    const fmt = (n) => pre + n.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + suf;
    if (reduceMotion) { el.textContent = fmt(target); return; }
    const dur = 1500, start = performance.now();
    const f = (now) => {
        const p = Math.min((now - start) / dur, 1);
        el.textContent = fmt(target * (1 - Math.pow(1 - p, 4)));
        if (p < 1) requestAnimationFrame(f);
    };
    requestAnimationFrame(f);
}

/* ---------------- Reveal on scroll ---------------- */
(function reveal() {
    const io = new IntersectionObserver((entries) => {
        entries.forEach((en) => {
            if (!en.isIntersecting) return;
            const el = en.target;
            const sibs = Array.from(el.parentElement.children).filter((c) => c.hasAttribute('data-reveal'));
            el.style.transitionDelay = Math.min(sibs.indexOf(el), 6) * 70 + 'ms';
            el.classList.add('in');
            $$('[data-scramble]', el).forEach(scramble);
            $$('[data-count]', el).forEach(countUp);
            if (el.matches('[data-count]')) countUp(el);
            io.unobserve(el);
        });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    $$('[data-reveal]').forEach((el) => io.observe(el));
})();

/* ---------------- Tilt + spotlight ---------------- */
(function tiltSpot() {
    $$('[data-spotlight]').forEach((el) => {
        el.addEventListener('pointermove', (e) => {
            const r = el.getBoundingClientRect();
            el.style.setProperty('--mx', (e.clientX - r.left) + 'px');
            el.style.setProperty('--my', (e.clientY - r.top) + 'px');
        });
    });
    if (!finePointer || reduceMotion) return;
    $$('[data-tilt]').forEach((el) => {
        el.addEventListener('mousemove', (e) => {
            const r = el.getBoundingClientRect();
            const px = (e.clientX - r.left) / r.width - 0.5;
            const py = (e.clientY - r.top) / r.height - 0.5;
            el.style.transform = `perspective(900px) rotateX(${-py * 6}deg) rotateY(${px * 8}deg) translateY(-4px)`;
        });
        el.addEventListener('mouseleave', () => { el.style.transform = ''; });
    });
})();

/* ---------------- Stack cards: scale back as next card covers them ---------------- */
(function stackScale() {
    if (reduceMotion) return;
    const cards = $$('.stack-card');
    let ticking = false;
    const update = () => {
        cards.forEach((c, i) => {
            const next = cards[i + 1];
            if (!next) return;
            const cr = c.getBoundingClientRect(), nr = next.getBoundingClientRect();
            const overlap = Math.min(Math.max((cr.bottom - nr.top) / cr.height, 0), 1);
            c.style.transform = `scale(${1 - overlap * 0.05})`;
            c.style.filter = `brightness(${1 - overlap * 0.25})`;
        });
        ticking = false;
    };
    addEventListener('scroll', () => { if (!ticking) { requestAnimationFrame(update); ticking = true; } }, { passive: true });
    update();
})();

/* ---------------- Skills tabs ---------------- */
(function skills() {
    const DATA = [
        { key: 'cloud', icon: 'fa-brands fa-aws', name: 'Cloud (AWS)', blurb: 'Where my services live and scale.',
          items: ['Lambda', 'EC2', 'API Gateway', 'SQS', 'SNS', 'S3', 'SSM Parameter Store', 'CloudWatch', 'Athena'] },
        { key: 'backend', icon: 'fa-solid fa-server', name: 'Backend', blurb: 'How I design and build services.',
          items: ['FastAPI', 'REST API Design', 'SQLAlchemy', 'Microservices', 'Event-Driven Architecture'] },
        { key: 'design', icon: 'fa-solid fa-diagram-project', name: 'System Design', blurb: 'Patterns that keep systems correct under load.',
          items: ['Scalability', 'Idempotency', 'Retries', 'Distributed Locking', 'Caching', 'Rate Limiting', 'Distributed Systems'] },
        { key: 'lang', icon: 'fa-solid fa-code', name: 'Languages', blurb: 'Python every day; the rest when the problem calls for it.',
          items: ['Python', 'SQL', 'C++', 'Java'] },
        { key: 'db', icon: 'fa-solid fa-database', name: 'Databases', blurb: 'Modelling data and making queries fast.',
          items: ['MySQL', 'MongoDB', 'Query Optimization', 'Indexing', 'Schema Design'] },
        { key: 'devops', icon: 'fa-solid fa-screwdriver-wrench', name: 'DevOps & Tooling', blurb: 'Shipping safely and seeing what happens in prod.',
          items: ['Docker', 'Git / GitHub', 'CI/CD Pipelines', 'pytest', 'Redash', 'JIRA'] },
        { key: 'cs', icon: 'fa-solid fa-brain', name: 'CS Fundamentals', blurb: 'The foundations under everything else.',
          items: ['Data Structures & Algorithms', 'OOP', 'DBMS', 'Operating Systems', 'Design Patterns'] }
    ];
    const tabs = $('#skill-tabs'), panel = $('#skill-panel');
    tabs.innerHTML = DATA.map((d, i) => `
        <button class="skill-tab${i === 0 ? ' active' : ''}" role="tab" aria-selected="${i === 0}" data-i="${i}">
            <i class="${d.icon}"></i><span>${d.name}</span><span class="count">${String(d.items.length).padStart(2, '0')}</span>
        </button>`).join('');
    const show = (i) => {
        const d = DATA[i];
        $$('.skill-tab', tabs).forEach((t, j) => { t.classList.toggle('active', j === i); t.setAttribute('aria-selected', String(j === i)); });
        panel.innerHTML = `<h3>${d.name}</h3><p>${d.blurb}</p><div class="skill-chips">${
            d.items.map((s, k) => `<span class="skill-chip" style="animation-delay:${k * 45}ms">${s.replace('&', '&amp;')}</span>`).join('')}</div>`;
    };
    $$('.skill-tab', tabs).forEach((t) => t.addEventListener('click', () => show(+t.dataset.i)));
    show(0);
    window.__SKILLS = DATA;
})();

/* ---------------- Project filters ---------------- */
(function filters() {
    const btns = $$('.filter'), cards = $$('.proj');
    btns.forEach((b) => b.addEventListener('click', () => {
        btns.forEach((x) => x.classList.toggle('active', x === b));
        const f = b.dataset.filter;
        cards.forEach((c) => {
            const show = f === 'all' || c.dataset.cat === f;
            c.classList.toggle('hide', !show);
            if (show && !reduceMotion) c.animate([{ opacity: 0, transform: 'translateY(16px)' }, { opacity: 1, transform: 'none' }], { duration: 450, easing: 'cubic-bezier(0.22,1,0.36,1)' });
        });
    }));
})();

/* ---------------- Clipboard ---------------- */
function copyEmail() {
    const done = () => toast('Email copied to clipboard ✓');
    if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(EMAIL).then(done, () => toast(EMAIL));
    } else {
        const ta = document.createElement('textarea');
        ta.value = EMAIL; document.body.appendChild(ta); ta.select();
        try { document.execCommand('copy'); done(); } catch (e) { toast(EMAIL); }
        ta.remove();
    }
}
$('#copy-email').addEventListener('click', copyEmail);

/* ---------------- Command palette ---------------- */
(function palette() {
    const dlg = $('#cmdk'), input = $('#cmdk-input'), list = $('#cmdk-list');
    const go = (id) => () => $(id).scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    const ITEMS = [
        { label: 'About', icon: 'fa-user', grp: 'Go to', run: go('#about') },
        { label: 'Experience', icon: 'fa-briefcase', grp: 'Go to', run: go('#work') },
        { label: 'Skills', icon: 'fa-layer-group', grp: 'Go to', run: go('#skills') },
        { label: 'Research', icon: 'fa-book-open', grp: 'Go to', run: go('#research') },
        { label: 'Projects', icon: 'fa-folder-open', grp: 'Go to', run: go('#projects') },
        { label: 'Contact', icon: 'fa-envelope', grp: 'Go to', run: go('#contact') },
        { label: 'Open CV', icon: 'fa-file-lines', grp: 'Action', run: () => window.open(CV, '_blank', 'noopener') },
        { label: 'Copy email', icon: 'fa-copy', grp: 'Action', run: copyEmail },
        { label: 'Toggle theme', icon: 'fa-circle-half-stroke', grp: 'Action', run: () => Theme.toggle() },
        { label: 'GitHub', icon: 'fa-code-branch', grp: 'Link', run: () => window.open('https://github.com/Prajwal-101', '_blank', 'noopener') },
        { label: 'LinkedIn', icon: 'fa-link', grp: 'Link', run: () => window.open('https://www.linkedin.com/in/prajwalsuryavanshi/', '_blank', 'noopener') }
    ];
    let filtered = ITEMS, active = 0, lastFocus = null;

    const render = () => {
        if (!filtered.length) { list.innerHTML = '<li class="cmdk-empty">No results</li>'; return; }
        list.innerHTML = filtered.map((it, i) => `
            <li class="cmdk-item${i === active ? ' active' : ''}" role="option" aria-selected="${i === active}" data-i="${i}">
                <i class="fa-solid ${it.icon}"></i><span>${it.label}</span><span class="grp">${it.grp}</span>
            </li>`).join('');
        const a = list.children[active]; if (a) a.scrollIntoView({ block: 'nearest' });
    };
    const open = () => {
        lastFocus = document.activeElement;
        Menu.close();
        dlg.hidden = false; document.body.classList.add('no-scroll');
        input.value = ''; filtered = ITEMS; active = 0; render();
        setTimeout(() => input.focus(), 10);
    };
    const close = () => {
        dlg.hidden = true; document.body.classList.remove('no-scroll');
        if (lastFocus) lastFocus.focus({ preventScroll: true });
    };
    const exec = (i) => { const it = filtered[i]; if (!it) return; close(); setTimeout(it.run, 50); };

    $('#cmdk-open').addEventListener('click', open);
    dlg.addEventListener('click', (e) => {
        if (e.target.closest('[data-close]')) close();
        const item = e.target.closest('.cmdk-item'); if (item) exec(+item.dataset.i);
    });
    list.addEventListener('mousemove', (e) => {
        const item = e.target.closest('.cmdk-item');
        if (item && +item.dataset.i !== active) { active = +item.dataset.i; render(); }
    });
    input.addEventListener('input', () => {
        const q = input.value.toLowerCase().trim();
        filtered = ITEMS.filter((it) => (it.label + ' ' + it.grp).toLowerCase().includes(q));
        active = 0; render();
    });
    input.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); active = (active + 1) % Math.max(filtered.length, 1); render(); }
        if (e.key === 'ArrowUp') { e.preventDefault(); active = (active - 1 + filtered.length) % Math.max(filtered.length, 1); render(); }
        if (e.key === 'Enter') { e.preventDefault(); exec(active); }
    });
    document.addEventListener('keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); dlg.hidden ? open() : close(); }
        if (e.key === 'Escape') { if (!dlg.hidden) close(); else Menu.close(); }
    });
    if (!/Mac|iPhone|iPad/.test(navigator.platform)) $('.cmdk-btn kbd').textContent = 'Ctrl K';
})();

/* ---------------- Contact form → Google Sheet + email ---------------- */
(function contact() {
    const scriptURL = 'https://script.google.com/macros/s/AKfycbzBgC7pnMJmLsQfBcgRm163-WibQ0AphAVrUOl0fc3j-x4fYIPPYXAL6junkEa8Kq4H/exec';
    const form = $('#contact-form'), msg = $('#form-msg'), btn = $('#submit-btn');
    const show = (t, c) => { msg.textContent = t; msg.className = 'form-msg' + (c ? ' ' + c : ''); };

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        btn.disabled = true; btn.querySelector('span').textContent = 'Sending…';
        show('');
        fetch(scriptURL, { method: 'POST', body: new FormData(form) })
            .then((r) => { if (!r.ok) throw new Error('network'); return r.json().catch(() => ({ result: 'success' })); })
            .then((d) => {
                if (d.result !== 'success') throw new Error(d.error || 'script');
                show("Thanks! Your message is in — I'll get back to you soon.", 'ok');
                form.reset();
            })
            .catch(() => show(`Something went wrong. Please email me at ${EMAIL}.`, 'err'))
            .finally(() => {
                btn.disabled = false; btn.querySelector('span').textContent = 'Send message';
                setTimeout(() => show(''), 7000);
            });
    });
})();

/* ---------------- Footer year ---------------- */
$('#year').textContent = new Date().getFullYear();
window.__portfolioReady = true;
