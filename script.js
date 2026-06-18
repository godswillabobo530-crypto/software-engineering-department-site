// Mobile nav toggle (accessible)
const navToggle = document.getElementById('nav-toggle');
const mainNav = document.querySelector('.main-nav');
if (navToggle && mainNav) {
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-controls', 'main-nav');
    mainNav.setAttribute('id', 'main-nav');
    mainNav.setAttribute('aria-hidden', 'true');

    // Overlay element (created/removed dynamically)
    let overlay = null;

    function openNav() {
        mainNav.classList.add('open');
        navToggle.setAttribute('aria-expanded', 'true');
        mainNav.setAttribute('aria-hidden', 'false');

        // create overlay if missing
        if (!document.getElementById('nav-overlay')) {
            overlay = document.createElement('div');
            overlay.id = 'nav-overlay';
            overlay.className = 'nav-overlay';
            document.body.appendChild(overlay);
            // force reflow to enable transition
            void overlay.offsetWidth;
            overlay.classList.add('show');
            overlay.addEventListener('click', closeNav);
        } else {
            overlay = document.getElementById('nav-overlay');
            overlay.classList.add('show');
        }
        // lock body scroll
        document.body.style.overflow = 'hidden';
    }

    function closeNav() {
        mainNav.classList.remove('open');
        navToggle.setAttribute('aria-expanded', 'false');
        mainNav.setAttribute('aria-hidden', 'true');
        if (overlay) {
            overlay.classList.remove('show');
            // remove after transition
            setTimeout(() => {
                if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
                overlay = null;
            }, 300);
        }
        document.body.style.overflow = '';
    }

    navToggle.addEventListener('click', () => {
        const isOpen = mainNav.classList.contains('open');
        if (isOpen) closeNav(); else openNav();
    });

    // Close on Escape
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && mainNav.classList.contains('open')) {
            closeNav();
        }
    });
}

// Highlight active link when clicked and on scroll
// Build main and side navigation automatically from page sections
function buildNav() {
    const mainNavList = document.querySelector('.main-nav ul');
    const sideSubmenu = document.querySelector('.side-nav .sub-menu');
    const secs = document.querySelectorAll('main section[id]');
    if (!mainNavList) return secs;
    // only populate if empty
    if (mainNavList.children.length === 0) {
        secs.forEach(s => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#' + s.id;
            a.textContent = s.querySelector('h2') ? s.querySelector('h2').textContent : s.id;
            li.appendChild(a);
            mainNavList.appendChild(li);
        });
    }
    if (sideSubmenu && sideSubmenu.children.length === 0) {
        secs.forEach(s => {
            const li = document.createElement('li');
            const a = document.createElement('a');
            a.href = '#' + s.id;
            a.textContent = s.querySelector('h2') ? s.querySelector('h2').textContent : s.id;
            li.appendChild(a);
            sideSubmenu.appendChild(li);
        });
    }
    return secs;
}

const sections = buildNav();
const links = document.querySelectorAll('.main-nav a');

links.forEach(link => {
    link.addEventListener('click', (e) => {
        links.forEach(l => l.classList.remove('active'));
        link.classList.add('active');
        // collapse mobile nav after click
        if (window.innerWidth < 700 && mainNav) {
            mainNav.classList.remove('open');
            if (navToggle) navToggle.setAttribute('aria-expanded', 'false');
            mainNav.setAttribute('aria-hidden', 'true');
            // remove overlay if present
            const o = document.getElementById('nav-overlay');
            if (o) {
                o.classList.remove('show');
                setTimeout(() => o.parentNode && o.parentNode.removeChild(o), 300);
            }
            document.body.style.overflow = '';
        }
    });
});

function onScroll() {
    const scrollPos = window.scrollY + 120;
    let currentId = '';
    sections.forEach(s => {
        if (s.offsetTop <= scrollPos && (s.offsetTop + s.offsetHeight) > scrollPos) {
            currentId = s.id;
        }
    });
    if (currentId) {
        links.forEach(l => {
            const isActive = l.getAttribute('href') === '#' + currentId;
            l.classList.toggle('active', isActive);
            l.setAttribute('aria-current', isActive ? 'page' : 'false');
        });
    }
}

window.addEventListener('scroll', onScroll);
window.addEventListener('load', onScroll);

// Simple form handler with feedback toast
const contactForm = document.querySelector('.contact-form');
const toastRoot = document.getElementById('toast');
function showToast(message, timeout = 3500) {
    if (!toastRoot) return;
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = message;
    toastRoot.hidden = false;
    toastRoot.appendChild(t);
    setTimeout(() => {
        t.classList.add('hide');
        t.addEventListener('transitionend', () => t.remove());
    }, timeout);
    setTimeout(() => {
        if (!toastRoot.children.length) toastRoot.hidden = true;
    }, timeout + 400);
}

if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const name = contactForm.querySelector('#name').value.trim();
        const email = contactForm.querySelector('#email').value.trim();
        const message = contactForm.querySelector('#message').value.trim();
        if (!name || !email || !message) {
            showToast('Please complete all required fields.');
            return;
        }
        // Simulate submission
        contactForm.querySelector('button[type="submit"]').disabled = true;
        showToast('Sending message…');
        setTimeout(() => {
            contactForm.reset();
            contactForm.querySelector('button[type="submit"]').disabled = false;
            showToast('Thanks — your message was sent.');
        }, 900);
    });
}

// Side menu toggles (dropdown behavior)
const sideMenu = document.querySelector('.side-menu');
const sideToggle = document.getElementById('side-toggle');
const sideNav = document.getElementById('side-nav');

if (sideMenu && sideToggle && sideNav) {
    // initialize ARIA state from DOM
    const startCollapsed = sideMenu.classList.contains('collapsed');
    sideToggle.setAttribute('aria-expanded', String(!startCollapsed));
    sideNav.setAttribute('aria-hidden', String(startCollapsed));

    sideToggle.addEventListener('click', () => {
        const isCollapsed = sideMenu.classList.toggle('collapsed');
        sideToggle.setAttribute('aria-expanded', String(!isCollapsed));
        sideNav.setAttribute('aria-hidden', String(isCollapsed));
    });

    sideNav.querySelectorAll('.has-children > .menu-item').forEach(btn => {
        btn.addEventListener('click', (e) => {
            const li = btn.parentElement;
            const wasOpen = li.classList.toggle('open');
            btn.setAttribute('aria-expanded', String(wasOpen));
            // close siblings
            li.parentElement.querySelectorAll('.has-children').forEach(sib => {
                if (sib !== li) {
                    sib.classList.remove('open');
                    const b = sib.querySelector('.menu-item');
                    if (b) b.setAttribute('aria-expanded', 'false');
                }
            });
        });
    });

    // handle in-page anchor clicks from side menu without causing default browser jump
    sideNav.querySelectorAll('a[href^="#"]').forEach(a => {
        a.addEventListener('click', (e) => {
            e.preventDefault();
            const hash = a.getAttribute('href');
            if (!hash || hash === '#') return;
            const target = document.querySelector(hash);
            if (!target) return;

            // collapse side menu after click
            if (!sideMenu.classList.contains('collapsed')) {
                sideMenu.classList.add('collapsed');
                sideToggle.setAttribute('aria-expanded', 'false');
                sideNav.setAttribute('aria-hidden', 'true');
            }

            // compute offset to account for fixed header so target doesn't sit under controls
            const header = document.querySelector('.site-header');
            const headerHeight = header ? header.offsetHeight : 0;
            const offset = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

            // update URL without causing a jump, focus target without scrolling, then smooth-scroll
            history.pushState(null, '', hash);
            target.setAttribute('tabindex', '-1');
            target.focus({ preventScroll: true });
            window.scrollTo({ top: offset, behavior: 'smooth' });
        });
    });
}
