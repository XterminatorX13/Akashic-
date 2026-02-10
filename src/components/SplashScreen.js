/**
 * AKASHIC — Splash Screen
 * Full-screen vignette intro with logo animation.
 * Fades out after content loads.
 */

export function initSplashScreen() {
    const splash = document.createElement('div');
    splash.id = 'splash';
    splash.className = 'splash';
    splash.innerHTML = `
    <div class="splash__vignette"></div>
    <div class="splash__content">
      <div class="splash__icon">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" width="48" height="48">
          <ellipse cx="12" cy="5" rx="9" ry="3"/>
          <path d="M3 5V19A9 3 0 0 0 21 19V5"/>
          <path d="M3 12A9 3 0 0 0 21 12"/>
        </svg>
      </div>
      <div class="splash__title">Akashic</div>
      <div class="splash__subtitle">Media Manager</div>
      <div class="splash__loader">
        <div class="splash__loader-fill"></div>
      </div>
    </div>
    <div class="splash__version">Alpha v0.1.0</div>
  `;

    document.body.prepend(splash);

    // Fade out after a delay
    setTimeout(() => {
        splash.classList.add('splash--hide');
        setTimeout(() => splash.remove(), 800);
    }, 1800);
}
