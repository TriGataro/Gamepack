/**
 * Script principal que inicializa la interfaz, renderiza los botones animados
 * desde PROJECTS (data.js) y gestiona los temas, fondo y eventos de usuario.
 */

/**
 * Muestra una notificación temporal (toast) en pantalla.
 * @param {string} message - Texto a mostrar en la notificación.
 */
function showToast(message) {
    const toast = document.getElementById("toast-notification");
    if (!toast) return;

    toast.textContent = message;
    toast.classList.add("show");

    window.clearTimeout(toast.hideTimeout);
    toast.hideTimeout = window.setTimeout(() => {
        toast.classList.remove("show");
    }, 3000);
}

/**
 * Aplica el tema visual seleccionado al documento y actualiza los botones activos.
 * @param {string} theme - Identificador del tema ('dark', 'light', 'sepia').
 */
function applyTheme(theme) {
    document.documentElement.setAttribute("data-theme", theme);

    const themeButtons = document.querySelectorAll(".theme-btn");
    themeButtons.forEach((btn) => {
        const isCurrent = btn.dataset.themeValue === theme;
        btn.classList.toggle("active", isCurrent);
        btn.setAttribute("aria-pressed", String(isCurrent));
    });
}

/**
 * Abre un cuadro de diálogo preguntando al usuario qué hacer
 * cuando localStorage no está disponible para guardar su preferencia.
 * @param {string} pendingTheme - Tema que el usuario intentó seleccionar.
 */
function askUserOnStorageFailure(pendingTheme) {
    const modal = document.getElementById("storage-modal");
    const btnSessionOnly = document.getElementById("btn-session-only");
    const btnDefaultTheme = document.getElementById("btn-default-theme");

    if (!modal || typeof modal.showModal !== "function") {
        showToast("No se pudo guardar en localStorage; el tema se mantendrá solo en esta sesión.");
        return;
    }

    modal.showModal();

    btnSessionOnly.onclick = () => {
        applyTheme(pendingTheme);
        modal.close();
        showToast("Tema aplicado solo para esta sesión.");
    };

    btnDefaultTheme.onclick = () => {
        applyTheme("dark");
        modal.close();
        showToast("Se restableció el tema predeterminado.");
    };
}

/**
 * Inicializa los controles de selección de temas de colores.
 */
function initThemeSelector() {
    const savedTheme = StorageManager.loadThemePreference() || "dark";
    applyTheme(savedTheme);

    const themeButtons = document.querySelectorAll(".theme-btn");
    themeButtons.forEach((button) => {
        button.addEventListener("click", () => {
            const selectedTheme = button.dataset.themeValue;
            applyTheme(selectedTheme);

            const saved = StorageManager.saveThemePreference(selectedTheme);
            if (!saved) {
                askUserOnStorageFailure(selectedTheme);
            }
        });
    });
}

/**
 * Renderiza los botones animados de cada proyecto visible desde data.js.
 */
function renderProjectButtons() {
    const container = document.getElementById("projects-container");
    if (!container || typeof PROJECTS === "undefined") return;

    container.innerHTML = "";

    const visibleProjects = PROJECTS.filter((project) => project.visible);

    visibleProjects.forEach((project, index) => {
        // Crea el enlace principal con apariencia de tarjeta/botón animado
        const buttonLink = document.createElement("a");
        buttonLink.href = project.link;
        buttonLink.target = "_blank";
        buttonLink.rel = "noopener noreferrer";
        buttonLink.className = "project-btn-card";
        buttonLink.dataset.index = String(index + 1);
        buttonLink.setAttribute("aria-label", `Jugar ${project.name}: ${project.description}`);

        // Encabezado del botón con el nombre del juego
        const header = document.createElement("div");
        header.className = "project-btn-header";

        const title = document.createElement("h2");
        title.className = "project-title";
        title.textContent = project.name;

        header.appendChild(title);

        // Descripción del juego
        const description = document.createElement("p");
        description.className = "project-description";
        description.textContent = project.description;

        // Barra inferior de llamada a la acción animada
        const cta = document.createElement("span");
        cta.className = "project-cta";
        cta.innerHTML = `<span>Jugar ahora</span><span class="btn-arrow" aria-hidden="true">➔</span>`;

        buttonLink.appendChild(header);
        buttonLink.appendChild(description);
        buttonLink.appendChild(cta);

        container.appendChild(buttonLink);
    });
}

/**
 * Configura la animación simple del logo al hacer clic.
 */
function initLogoAnimation() {
    const logoLink = document.getElementById("logo-link");
    const logoImg = document.getElementById("site-logo");

    if (!logoLink || !logoImg) return;

    logoLink.addEventListener("click", () => {
        logoImg.classList.remove("logo-animate-click");
        // Fuerza el reflujo para reiniciar la animación en clics consecutivos
        void logoImg.offsetWidth;
        logoImg.classList.add("logo-animate-click");
    });
}

/**
 * Configura el botón de compartir para dispositivos móviles y de escritorio.
 */
function initShareButton() {
    const shareBtn = document.getElementById("share-btn");
    if (!shareBtn) return;

    shareBtn.addEventListener("click", () => {
        ShareManager.shareSite(showToast);
    });
}

// Inicializa todos los módulos cuando el DOM está listo
document.addEventListener("DOMContentLoaded", () => {
    initThemeSelector();
    BackgroundAnimator.init();
    renderProjectButtons();
    initLogoAnimation();
    initShareButton();
});
