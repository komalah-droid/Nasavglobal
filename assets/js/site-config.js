/**
 * AGENSI PEKERJAAN NASAV GLOBAL SDN. BHD.
 * 3D Home Feature Toggle
 *
 * Change ENABLE_3D_HOME from false to true to call back (restore) the
 * interactive 3D Neighborhood Home as the main landing page and show
 * "3D Home" in the navigation bar.
 */
const ENABLE_3D_HOME = false;

window.NASAV_ENABLE_3D_HOME = ENABLE_3D_HOME;

if (ENABLE_3D_HOME) {
  const path = window.location.pathname;
  if ((path.endsWith('/') || path.endsWith('/index.html')) && !window.location.search.includes('view=agency')) {
    window.location.replace('home-3d.html');
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (ENABLE_3D_HOME) {
    document.querySelectorAll('[data-3d-nav]').forEach((el) => {
      el.style.display = '';
    });
    document.querySelectorAll('.nav-menu a[href="index.html"]').forEach((link) => {
      link.setAttribute('href', 'agency.html');
    });
  }
});
