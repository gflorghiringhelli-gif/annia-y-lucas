const URL_DESEOS = 'https://script.google.com/macros/s/AKfycbwv2oyNzQcHOOo0jh62NCZKqAfhq7bvqW0d_EUkxu0ljXIyAXgb5XP0Up6WNFfEqAMM/exec';

let yaAbrio = false;
let circulosLimpiados = 0;
let indiceCarrusel = 0;

function activarInvitacion() {
    if (yaAbrio) return;
    yaAbrio = true;

    const contenedorPrincipal = document.getElementById('contenedor-principal');
    const videoSobre = document.getElementById('videoSobre');
    const imgSobre = document.getElementById('imgSobreEstetica');
    const capaBoton = document.getElementById('capa-boton');
    const seccionFinal = document.getElementById('seccion-final');
    const musica = document.getElementById('musicaInvitacion');
    const musicBtn = document.getElementById('music-toggle');

    if (imgSobre) imgSobre.style.opacity = '0';
    if (capaBoton) capaBoton.style.display = 'none';
    if (videoSobre) {
        videoSobre.style.display = 'block';
        videoSobre.currentTime = 0;
        videoSobre.play().catch(() => {});
    }

    if (musica) {
        musica.currentTime = 0;
        musica.play().catch(() => {});
    }
    if (musicBtn) musicBtn.style.display = 'flex';

    setTimeout(() => {
        if (contenedorPrincipal) contenedorPrincipal.style.display = 'none';
        if (seccionFinal) seccionFinal.classList.remove('oculto');

        window.scrollTo(0, 0);
        crearDestellosFondo();
        iniciarCirculosLimpiar();
        iniciarCarrusel();
        iniciarCuentaRegresiva();
        activarAnimacionesScroll();
    }, 2800);
}

function iniciarCirculosLimpiar() {
    const canvases = document.querySelectorAll('.scratch-canvas');
    canvases.forEach(canvas => {
        if (canvas.dataset.iniciado === 'true') return;
        canvas.dataset.iniciado = 'true';

        const ctx = canvas.getContext('2d');
        const w = canvas.width;
        const h = canvas.height;

        const grad = ctx.createLinearGradient(0, 0, w, h);
        grad.addColorStop(0, '#e86f2c');
        grad.addColorStop(0.55, '#d92d79');
        grad.addColorStop(1, '#e6c373');

        ctx.globalCompositeOperation = 'source-over';
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fff3cf';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(w / 2, h / 2, w / 2 - 6, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#ffffff';
        ctx.font = '700 18px Montserrat, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('LIMPIÁ', w / 2, h / 2);

        let limpiando = false;
        let completado = false;

        const obtenerPosicion = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: ((clientX - rect.left) / rect.width) * w,
                y: ((clientY - rect.top) / rect.height) * h
            };
        };

        const borrarTrazo = (e) => {
            if (!limpiando || completado) return;
            e.preventDefault();
            const pos = obtenerPosicion(e);
            ctx.globalCompositeOperation = 'destination-out';
            ctx.beginPath();
            ctx.arc(pos.x, pos.y, 24, 0, Math.PI * 2);
            ctx.fill();
            verificarLimpieza();
        };

        const verificarLimpieza = () => {
            const pixels = ctx.getImageData(0, 0, w, h).data;
            let transparentes = 0;
            let total = 0;
            for (let i = 3; i < pixels.length; i += 16) {
                total++;
                if (pixels[i] === 0) transparentes++;
            }
            if (transparentes / total > 0.45 && !completado) {
                completado = true;
                canvas.classList.add('limpiado');
                circulosLimpiados++;
                if (circulosLimpiados === 3) {
                    const panel = document.getElementById('countdown-deslizable');
                    if (panel) panel.classList.add('deslizado');
                }
            }
        };

        canvas.addEventListener('pointerdown', (e) => { limpiando = true; borrarTrazo(e); });
        window.addEventListener('pointerup', () => { limpiando = false; });
        canvas.addEventListener('pointermove', borrarTrazo);
        canvas.addEventListener('touchstart', (e) => { limpiando = true; borrarTrazo(e); }, { passive: false });
        canvas.addEventListener('touchmove', borrarTrazo, { passive: false });
        canvas.addEventListener('touchend', () => { limpiando = false; });
    });
}

function crearDestellosFondo() {
    const container = document.getElementById('sparkles-container');
    if (!container || container.children.length > 0) return;

    for (let i = 0; i < 42; i++) {
        const dot = document.createElement('span');
        dot.className = 'sparkle';
        const size = (Math.random() * 4.2 + 2).toFixed(1);
        dot.style.width = `${size}px`;
        dot.style.height = `${size}px`;
        dot.style.left = `${(Math.random() * 100).toFixed(2)}%`;
        dot.style.top = `${(Math.random() * 100).toFixed(2)}%`;
        dot.style.setProperty('--dur', `${(Math.random() * 2.8 + 2.2).toFixed(2)}s`);
        dot.style.setProperty('--delay', `${(Math.random() * 3.5).toFixed(2)}s`);
        container.appendChild(dot);
    }
}

function toggleMusic() {
    const musica = document.getElementById('musicaInvitacion');
    const icon = document.querySelector('#music-toggle i');
    if (!musica) return;

    if (musica.paused) {
        musica.play().catch(() => {});
        if (icon) icon.className = 'fa-solid fa-music';
    } else {
        musica.pause();
        if (icon) icon.className = 'fa-solid fa-volume-xmark';
    }
}

function mostrarToast(mensaje) {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.innerText = mensaje;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2500);
}

function copiarAlias() {
    const aliasEl = document.getElementById('aliasTexto');
    const texto = aliasEl ? aliasEl.innerText.trim() : '0992330695';

    const avisar = () => mostrarToast('¡ALIAS 0992330695 COPIADO!');

    if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(texto).then(avisar).catch(avisar);
    } else {
        avisar();
    }
}

function iniciarCarrusel() {
    const track = document.getElementById('carruselTrack');
    const dotsWrap = document.getElementById('carruselDots');
    if (!track || !dotsWrap) return;

    const slides = track.querySelectorAll('.carrusel-slide');
    dotsWrap.innerHTML = '';

    slides.forEach((_, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carrusel-dot' + (idx === 0 ? ' activa' : '');
        dot.addEventListener('click', () => irASlide(idx));
        dotsWrap.appendChild(dot);
    });

    track.addEventListener('scroll', () => {
        const ancho = track.clientWidth || 1;
        indiceCarrusel = Math.round(track.scrollLeft / ancho);
        actualizarDots();
    }, { passive: true });
}

function moverCarrusel(dir) {
    const track = document.getElementById('carruselTrack');
    if (!track) return;
    const total = track.querySelectorAll('.carrusel-slide').length;
    indiceCarrusel = (indiceCarrusel + dir + total) % total;
    irASlide(indiceCarrusel);
}

function irASlide(idx) {
    const track = document.getElementById('carruselTrack');
    if (!track) return;
    indiceCarrusel = idx;
    track.scrollTo({ left: idx * track.clientWidth, behavior: 'smooth' });
    actualizarDots();
}

function actualizarDots() {
    const dots = document.querySelectorAll('#carruselDots .carrusel-dot');
    dots.forEach((dot, i) => dot.classList.toggle('activa', i === indiceCarrusel));
}

async function enviarDeseo(e) {
    e.preventDefault();
    const inputNombre = document.getElementById('deseoNombre');
    const inputMensaje = document.getElementById('deseoMensaje');
    const btn = e.target.querySelector('button[type="submit"]');

    const nombre = (inputNombre ? inputNombre.value.trim() : '') || 'Anónimo';
    const mensaje = inputMensaje ? inputMensaje.value.trim() : '';
    if (!mensaje) return;

    if (btn) {
        btn.disabled = true;
        btn.dataset.textoOriginal = btn.innerText;
        btn.innerText = 'ENVIANDO...';
    }

    const datos = new URLSearchParams();
    datos.append('nombre', nombre);
    datos.append('mensaje', mensaje);

    try {
        await fetch(URL_DESEOS, {
            method: 'POST',
            mode: 'no-cors',
            body: datos
        });

        if (inputNombre) inputNombre.value = '';
        if (inputMensaje) inputMensaje.value = '';

        mostrarToast('¡Deseo enviado!');
    } catch (_) {
        mostrarToast('Error al enviar');
    } finally {
        if (btn) {
            btn.disabled = false;
            btn.innerText = btn.dataset.textoOriginal || 'Enviar Deseo';
        }
    }
}

function abrirLightbox(src) {
    const modal = document.getElementById('lightboxModal');
    const img = document.getElementById('lightboxImg');
    if (modal && img) {
        img.src = src;
        modal.classList.add('activo');
    }
}

function cerrarLightbox() {
    const modal = document.getElementById('lightboxModal');
    if (modal) modal.classList.remove('activo');
}

function activarAnimacionesScroll() {
    const elementos = document.querySelectorAll('.anim-item, .anim-card');
    elementos.forEach((el, idx) => {
        el.style.transitionDelay = `${(idx % 4) * 75}ms`;
    });

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) entry.target.classList.add('visible');
        });
    }, { threshold: 0.1 });

    elementos.forEach(el => {
        observer.observe(el);
        const rect = el.getBoundingClientRect();
        if (rect.top < window.innerHeight * 0.96) el.classList.add('visible');
    });
}

function iniciarCuentaRegresiva() {
    const fechaEvento = new Date('2027-02-06T19:00:00').getTime();

    const tick = () => {
        const distancia = fechaEvento - Date.now();
        if (distancia < 0) return;

        document.getElementById('dias').innerText = Math.floor(distancia / 86400000).toString().padStart(2, '0');
        document.getElementById('horas').innerText = Math.floor((distancia % 86400000) / 3600000).toString().padStart(2, '0');
        document.getElementById('minutos').innerText = Math.floor((distancia % 3600000) / 60000).toString().padStart(2, '0');
        document.getElementById('segundos').innerText = Math.floor((distancia % 60000) / 1000).toString().padStart(2, '0');
    };

    tick();
    setInterval(tick, 1000);
}