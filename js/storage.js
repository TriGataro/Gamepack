/**
 * Módulo encargado de gestionar el almacenamiento en localStorage
 * con manejo de errores y consulta al usuario cuando no está disponible.
 */
const StorageManager = (() => {
    const STORAGE_KEY = "trigataro_theme_preference";

    /**
     * Intenta leer el tema guardado desde localStorage de forma segura.
     * @returns {string|null} El tema guardado o null si no existe o falla.
     */
    function loadThemePreference() {
        try {
            return window.localStorage.getItem(STORAGE_KEY);
        } catch (error) {
            return null;
        }
    }

    /**
     * Intenta guardar el tema seleccionado en localStorage.
     * @param {string} theme - Nombre del tema ('dark', 'light', 'sepia').
     * @returns {boolean} True si se guardó correctamente, false si ocurrió un error.
     */
    function saveThemePreference(theme) {
        try {
            window.localStorage.setItem(STORAGE_KEY, theme);
            return true;
        } catch (error) {
            return false;
        }
    }

    return {
        loadThemePreference,
        saveThemePreference
    };
})();
