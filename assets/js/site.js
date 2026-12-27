const menuToggle = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#site-nav');
const compactLayout = window.matchMedia('(max-width: 48rem)');

function showMenu(isOpen) {
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  navigation.hidden = compactLayout.matches && !isOpen;
}

function updateNavigation() {
  const focusIsInNav = navigation.contains(document.activeElement);
  const focusIsOnToggle = document.activeElement === menuToggle;
  menuToggle.hidden = !compactLayout.matches;
  showMenu(false);

  if (compactLayout.matches && focusIsInNav) {
    menuToggle.focus();
  }
  if (!compactLayout.matches && focusIsOnToggle) {
    navigation.querySelector('a').focus();
  }
}

menuToggle.addEventListener('click', () => {
  showMenu(menuToggle.getAttribute('aria-expanded') === 'false');
});

navigation.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (!link || !compactLayout.matches) return;

  const section = document.getElementById(link.hash.slice(1));
  if (section) {
    section.tabIndex = -1;
    section.focus({ preventScroll: true });
  }
  showMenu(false);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menuToggle.focus();
  }
});

compactLayout.addEventListener('change', updateNavigation);
updateNavigation();
