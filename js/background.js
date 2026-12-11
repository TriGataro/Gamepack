/**
 * Módulo factorizado para renderizar un fondo animado de partículas conectadas
 * que reaccionan suavemente al movimiento del cursor o toque en pantalla,
 * adaptándose a los colores del tema activo.
 */
const BackgroundAnimator = (() => {
    let canvas = null;
    let ctx = null;
    let particles = [];
    let animationFrameId = null;
    const pointer = { x: null, y: null, radius: 135 };

    /**
     * Obtiene los colores actuales desde las variables CSS del tema activo.
     * @returns {{ primary: string, secondary: string, line: string }}
     */
    function getThemeColors() {
        const styles = getComputedStyle(document.documentElement);
        const theme = document.documentElement.getAttribute("data-theme") || "dark";
        return {
            primary: styles.getPropertyValue("--accent-primary").trim() || "#9d4edd",
            secondary: styles.getPropertyValue("--accent-secondary").trim() || "#00f5d4",
            line: theme === "dark" ? "rgba(0, 245, 212, 0.16)" : "rgba(108, 43, 217, 0.14)"
        };
    }

    /**
     * Ajusta el tamaño del canvas al viewport considerando el pixel ratio.
     */
    function resizeCanvas() {
        if (!canvas || !ctx) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = Math.floor(window.innerWidth * dpr);
        canvas.height = Math.floor(window.innerHeight * dpr);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    /**
     * Crea el conjunto de partículas según el ancho de pantalla para mantener buen rendimiento.
     */
    function createParticles() {
        const area = window.innerWidth * window.innerHeight;
        const count = Math.min(75, Math.max(24, Math.floor(area / 18000)));
        particles = [];

        for (let i = 0; i < count; i++) {
            particles.push({
                x: Math.random() * window.innerWidth,
                y: Math.random() * window.innerHeight,
                vx: (Math.random() - 0.5) * 0.75,
                vy: (Math.random() - 0.5) * 0.75,
                radius: 1.8 + Math.random() * 2.4,
                useSecondary: i % 3 === 0
            });
        }
    }

    /**
     * Dibuja un fotograma de partículas y líneas de conexión cercanas.
     */
    function renderFrame() {
        if (!canvas || !ctx) return;

        const width = window.innerWidth;
        const height = window.innerHeight;
        const colors = getThemeColors();

        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            const p = particles[i];

            p.x += p.vx;
            p.y += p.vy;

            // Rebote suave en los bordes de la pantalla
            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            // Repulsión/atracción sutil cerca del puntero o toque
            if (pointer.x !== null && pointer.y !== null) {
                const dx = p.x - pointer.x;
                const dy = p.y - pointer.y;
                const dist = Math.hypot(dx, dy);
                if (dist < pointer.radius && dist > 0) {
                    const force = (pointer.radius - dist) / pointer.radius;
                    p.x += (dx / dist) * force * 1.4;
                    p.y += (dy / dist) * force * 1.4;
                }
            }

            // Dibuja la partícula
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            ctx.fillStyle = p.useSecondary ? colors.secondary : colors.primary;
            ctx.globalAlpha = 0.72;
            ctx.fill();

            // Conecta partículas cercanas
            for (let j = i + 1; j < particles.length; j++) {
                const p2 = particles[j];
                const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
                if (dist < 125) {
                    ctx.beginPath();
                    ctx.moveTo(p.x, p.y);
                    ctx.lineTo(p2.x, p2.y);
                    ctx.strokeStyle = colors.line;
                    ctx.globalAlpha = 1 - dist / 125;
                    ctx.lineWidth = 1;
                    ctx.stroke();
                }
            }
        }

        ctx.globalAlpha = 1;
        animationFrameId = window.requestAnimationFrame(renderFrame);
    }

    /**
     * Inicializa el canvas y los eventos de interacción y redimensionamiento.
     */
    function init() {
        canvas = document.getElementById("bg-particles-canvas");
        if (!canvas) return;

        ctx = canvas.getContext("2d");
        if (!ctx) return;

        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        resizeCanvas();
        createParticles();

        if (prefersReducedMotion) {
            renderFrame();
            if (animationFrameId) {
                window.cancelAnimationFrame(animationFrameId);
            }
            return;
        }

        window.addEventListener("resize", () => {
            resizeCanvas();
            createParticles();
        });

        window.addEventListener("pointermove", (event) => {
            pointer.x = event.clientX;
            pointer.y = event.clientY;
        }, { passive: true });

        window.addEventListener("pointerleave", () => {
            pointer.x = null;
            pointer.y = null;
        });

        renderFrame();
    }

    return {
        init
    };
})();
