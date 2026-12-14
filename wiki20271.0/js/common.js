const navbar = document.getElementById('navbar');
const mobileButton = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const mobileViewport = matchMedia('(max-width: 767px)');

function setMobileMenu(open, returnFocus = false) {
    mobileMenu.hidden = !open;
    mobileButton.setAttribute('aria-expanded', String(open));
    if (returnFocus) mobileButton.focus();
}

setMobileMenu(false);
navbar.classList.add('ready');
mobileButton.addEventListener('click', () => setMobileMenu(mobileMenu.hidden));
mobileViewport.addEventListener('change', () => setMobileMenu(false));

mobileMenu.addEventListener('click', event => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;
    const section = document.getElementById(link.hash.slice(1));
    setMobileMenu(false);
    if (section) {
        section.tabIndex = -1;
        section.focus({ preventScroll: true });
    }
});

navbar.addEventListener('keydown', event => {
    if (event.key !== 'Escape') return;
    if (mobileViewport.matches && !mobileMenu.hidden) {
        setMobileMenu(false, true);
        return;
    }
    const dropdown = event.target.closest('.dropdown-container');
    if (dropdown) {
        dropdown.dataset.dismissed = '';
        dropdown.querySelector('a').focus();
    }
});

for (const dropdown of navbar.querySelectorAll('.dropdown-container')) {
    dropdown.addEventListener('focusout', event => {
        if (!dropdown.contains(event.relatedTarget)) delete dropdown.dataset.dismissed;
    });
    dropdown.addEventListener('pointerenter', () => delete dropdown.dataset.dismissed);
    dropdown.addEventListener('keydown', event => {
        if (event.key === 'ArrowDown') {
            delete dropdown.dataset.dismissed;
            dropdown.querySelector('.dropdown-menu a').focus();
            event.preventDefault();
        }
    });
}

const figureDialog = document.querySelector('.figure-dialog');
if (figureDialog && typeof figureDialog.showModal === 'function') {
    const largeImage = figureDialog.querySelector('img');
    const caption = figureDialog.querySelector('p');
    document.addEventListener('click', event => {
        const link = event.target.closest('.figure-zoom');
        if (!link || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        largeImage.src = link.href;
        largeImage.alt = link.querySelector('img').alt;
        caption.textContent = link.closest('figure').querySelector('figcaption').textContent;
        figureDialog.showModal();
    });
}
