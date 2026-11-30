/* ==========================================================
   Portfolio interactions (vanilla JavaScript)
   ========================================================== */
(function () {
    'use strict';

    var root = document.documentElement;
    var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Theme toggle ---------- */
    var themeBtn = document.getElementById('theme-toggle');

    function applyTheme(theme) {
        root.setAttribute('data-theme', theme);
        if (themeBtn) {
            themeBtn.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
        }
        var meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#070B14' : '#F4F6FC');
    }

    applyTheme(root.getAttribute('data-theme') === 'light' ? 'light' : 'dark');

    if (themeBtn) {
        themeBtn.addEventListener('click', function () {
            var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
            applyTheme(next);
            try { localStorage.setItem('theme', next); } catch (e) { /* storage unavailable */ }
        });
    }

    /* ---------- Footer year ---------- */
    var yearEl = document.getElementById('year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ---------- Mobile navigation ---------- */
    var navToggle = document.getElementById('nav-toggle');
    var siteNav = document.getElementById('site-nav');

    function setNav(open) {
        if (!navToggle || !siteNav) return;
        siteNav.classList.toggle('is-open', open);
        navToggle.setAttribute('aria-expanded', String(open));
        navToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    }

    if (navToggle && siteNav) {
        navToggle.addEventListener('click', function () {
            setNav(navToggle.getAttribute('aria-expanded') !== 'true');
        });

        siteNav.addEventListener('click', function (e) {
            if (e.target.closest('a')) setNav(false);
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
                setNav(false);
                navToggle.focus();
            }
        });

        window.matchMedia('(min-width: 961px)').addEventListener('change', function (e) {
            if (e.matches) setNav(false);
        });
    }

    /* ---------- Smooth scrolling ----------
       CSS handles smooth scrolling (and respects reduced motion).
       This also moves focus to the target so keyboard users land in the right place. */
    document.querySelectorAll('a[href^="#"]').forEach(function (link) {
        link.addEventListener('click', function (e) {
            var id = link.getAttribute('href');
            if (id.length < 2) return;
            var target = document.querySelector(id);
            if (!target) return;
            e.preventDefault();
            target.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
            if (history.pushState) history.pushState(null, '', id);
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
        });
    });

    /* ---------- Header shadow + back-to-top visibility ---------- */
    var header = document.getElementById('site-header');
    var backToTop = document.getElementById('back-to-top');
    var ticking = false;

    function onScroll() {
        var y = window.scrollY || window.pageYOffset;
        if (header) header.classList.toggle('is-scrolled', y > 8);
        if (backToTop) backToTop.classList.toggle('is-visible', y > 700);
        ticking = false;
    }

    window.addEventListener('scroll', function () {
        if (!ticking) {
            window.requestAnimationFrame(onScroll);
            ticking = true;
        }
    }, { passive: true });
    onScroll();

    if (backToTop) {
        backToTop.addEventListener('click', function () {
            window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
            var home = document.getElementById('home');
            if (home) { home.setAttribute('tabindex', '-1'); home.focus({ preventScroll: true }); }
        });
    }

    /* ---------- Active section highlighting ---------- */
    var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));
    var sections = navLinks
        .map(function (l) { return document.querySelector(l.getAttribute('href')); })
        .filter(Boolean);

    function setActive(id) {
        navLinks.forEach(function (link) {
            var active = link.getAttribute('href') === '#' + id;
            link.classList.toggle('is-active', active);
            if (active) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    }

    if ('IntersectionObserver' in window && sections.length) {
        var spy = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) setActive(entry.target.id);
            });
        }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
        sections.forEach(function (s) { spy.observe(s); });
    }
    setActive('home');

    /* ---------- Scroll reveal ---------- */
    var revealEls = document.querySelectorAll('.reveal');

    if ('IntersectionObserver' in window && !prefersReducedMotion) {
        var revealObs = new IntersectionObserver(function (entries, obs) {
            entries.forEach(function (entry) {
                if (entry.isIntersecting) {
                    entry.target.classList.add('is-visible');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
        revealEls.forEach(function (el) { revealObs.observe(el); });
    } else {
        revealEls.forEach(function (el) { el.classList.add('is-visible'); });
    }

    /* ---------- Toast + copy email ---------- */
    var toast = document.getElementById('toast');
    var toastTimer;

    function showToast(message) {
        if (!toast) return;
        toast.textContent = message;
        toast.classList.add('is-visible');
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2800);
    }

    var copyBtn = document.getElementById('copy-email');
    var copyLabel = document.getElementById('copy-email-label');
    var EMAIL = 'sirikidevicharanteja@gmail.com';

    function fallbackCopy(text) {
        var helper = document.createElement('textarea');
        helper.value = text;
        helper.setAttribute('readonly', '');
        helper.style.position = 'fixed';
        helper.style.opacity = '0';
        document.body.appendChild(helper);
        helper.select();
        var ok = false;
        try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
        document.body.removeChild(helper);
        return ok;
    }

    function onCopied(ok) {
        if (ok) {
            showToast('Email address copied');
            if (copyLabel) {
                copyLabel.textContent = 'Copied';
                setTimeout(function () { copyLabel.textContent = 'Copy email'; }, 2000);
            }
        } else {
            showToast('Copy failed. Email: ' + EMAIL);
        }
    }

    if (copyBtn) {
        copyBtn.addEventListener('click', function () {
            if (navigator.clipboard && window.isSecureContext) {
                navigator.clipboard.writeText(EMAIL).then(function () { onCopied(true); }, function () { onCopied(fallbackCopy(EMAIL)); });
            } else {
                onCopied(fallbackCopy(EMAIL));
            }
        });
    }

    /* ---------- Project details dialog ---------- */
    var projects = {
        zepto: {
            meta: 'Sep 2026 · Capstone AI/ML platform',
            title: 'Zepto Data & AI Platform',
            sub: 'End-to-end data engineering, machine learning and a GenAI support assistant.',
            repo: 'https://github.com/sirikidevicharanteja-123/zepto-data-ai-capstone',
            modules: [
                { h: 'Data engineering pipeline', p: 'An automated web scraping workflow with systematic data cleaning, currency conversion and structured storage in a normalized SQLite relational database.' },
                { h: 'Machine learning analytics', p: 'Exploratory data analysis, statistical visualizations, feature preprocessing, predictive modeling and model evaluation on the Titanic dataset.' },
                { h: 'GenAI support assistant (RAG)', p: 'A retrieval-augmented generation assistant using ChromaDB vector embeddings, LangGraph orchestration and a FastAPI backend to give context-aware, policy-based responses.' }
            ],
            stack: ['Python', 'LangGraph', 'FastAPI', 'ChromaDB', 'SQLite', 'Scikit-learn', 'pandas']
        },
        tourism: {
            meta: 'Jul – Aug 2025 · Web development',
            title: 'Tourism Hub',
            sub: 'A travel destination exploration website.',
            repo: 'https://github.com/sirikidevicharanteja-123/Tourism-Hub',
            modules: [
                { h: 'Destination exploration experience', p: 'A travel discovery website highlighting popular destinations and key tourist attractions with a clear visual hierarchy.' },
                { h: 'Responsive frontend', p: 'Mobile-first layouts built with semantic HTML, custom CSS and Bootstrap grid components so the site works across devices.' }
            ],
            stack: ['HTML5', 'CSS3', 'Bootstrap', 'Responsive Design']
        }
    };

    var dialog = document.getElementById('project-dialog');
    var lastTrigger = null;

    function el(tag, text) {
        var node = document.createElement(tag);
        node.textContent = text;
        return node;
    }

    function openProject(key, trigger) {
        var data = projects[key];
        if (!data || !dialog) return;

        document.getElementById('dialog-meta').textContent = data.meta;
        document.getElementById('dialog-title').textContent = data.title;
        document.getElementById('dialog-sub').textContent = data.sub;
        document.getElementById('dialog-repo').setAttribute('href', data.repo);

        var modules = document.getElementById('dialog-modules');
        modules.textContent = '';
        data.modules.forEach(function (m) {
            var li = document.createElement('li');
            li.appendChild(el('h4', m.h));
            li.appendChild(el('p', m.p));
            modules.appendChild(li);
        });

        var tags = document.getElementById('dialog-tags');
        tags.textContent = '';
        data.stack.forEach(function (t) { tags.appendChild(el('li', t)); });

        lastTrigger = trigger || null;
        if (typeof dialog.showModal === 'function') {
            dialog.showModal();
        } else {
            dialog.setAttribute('open', '');
        }
    }

    function closeProject() {
        if (!dialog) return;
        if (typeof dialog.close === 'function') dialog.close();
        else dialog.removeAttribute('open');
    }

    document.querySelectorAll('[data-project]').forEach(function (btn) {
        btn.addEventListener('click', function () { openProject(btn.getAttribute('data-project'), btn); });
    });

    if (dialog) {
        var closeBtn = document.getElementById('dialog-close');
        if (closeBtn) closeBtn.addEventListener('click', closeProject);

        // Click on the backdrop (outside the dialog box) closes it
        dialog.addEventListener('click', function (e) {
            var r = dialog.getBoundingClientRect();
            var outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
            if (outside) closeProject();
        });

        // Return focus to the button that opened the dialog
        dialog.addEventListener('close', function () {
            if (lastTrigger) lastTrigger.focus();
        });
    }
})();
