/**
 * AKASHIC — App Shell
 * Assembles the 3-column layout: Sidebar | Main (TopBar + ViewContainer) | Inspector
 */
import { Sidebar } from './components/Sidebar.js';
import { TopBar } from './components/TopBar.js';
import { Inspector } from './components/Inspector.js';
import { route, initRouter } from './router.js';
import { LibraryView } from './views/Library.js';
import { AnimesView } from './views/Animes.js';
import { MoviesView } from './views/Movies.js';
import { AIMetadataView } from './views/AIMetadata.js';
import { HashValidatorView } from './views/HashValidator.js';
import { SettingsView } from './views/Settings.js';

export class App {
    constructor() {
        this.sidebar = null;
        this.topbar = null;
        this.inspector = null;
    }

    mount(rootSelector = '#app') {
        const root = document.querySelector(rootSelector);
        if (!root) return;

        // Build shell structure
        root.innerHTML = `
      <div id="sidebar-root"></div>
      <div class="main-content">
        <div id="topbar-root"></div>
        <div class="view-container" id="view-container"></div>
      </div>
      <div id="inspector-root"></div>
    `;

        // Mount persistent components
        this.sidebar = new Sidebar();
        this.sidebar.mount('#sidebar-root', 'replace');

        this.topbar = new TopBar();
        this.topbar.mount('#topbar-root', 'replace');

        this.inspector = new Inspector();
        this.inspector.mount('#inspector-root', 'replace');

        // Register routes
        route('library', () => new LibraryView());
        route('animes', () => new AnimesView());
        route('movies', () => new MoviesView());
        route('ai-metadata', () => new AIMetadataView());
        route('hash', () => new HashValidatorView());
        route('settings', () => new SettingsView());

        // Initialize router (will mount first view)
        initRouter('#view-container', 'library');
    }
}
