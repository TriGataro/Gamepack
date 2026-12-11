/**
 * Módulo encargado de la funcionalidad de compartir el sitio web
 * tanto en dispositivos móviles (Web Share API) como en computadores (Portapapeles).
 */
const ShareManager = (() => {
    /**
     * Comparte la URL actual utilizando la API nativa del navegador o copiando al portapapeles.
     * @param {Function} notifyCallback - Función para mostrar un mensaje visual al usuario.
     */
    async function shareSite(notifyCallback) {
        const shareData = {
            title: document.title || "Juegos Web | Trigataro",
            text: "¡Mira esta colección de videojuegos web creados por Trigataro!",
            url: window.location.href
        };

        // En celulares o navegadores compatibles con Web Share API
        if (navigator.share && navigator.canShare && navigator.canShare(shareData)) {
            try {
                await navigator.share(shareData);
                notifyCallback("¡Gracias por compartir la página!");
                return;
            } catch (error) {
                if (error.name === "AbortError") {
                    return;
                }
            }
        }

        // Respaldo principal para computadores: copiar enlace al portapapeles
        try {
            await navigator.clipboard.writeText(window.location.href);
            notifyCallback("¡Enlace copiado al portapapeles!");
        } catch (error) {
            // Respaldo secundario para navegadores o contextos locales sin Clipboard API
            const tempInput = document.createElement("input");
            tempInput.value = window.location.href;
            document.body.appendChild(tempInput);
            tempInput.select();
            document.execCommand("copy");
            document.body.removeChild(tempInput);
            notifyCallback("¡Enlace copiado al portapapeles!");
        }
    }

    return {
        shareSite
    };
})();
