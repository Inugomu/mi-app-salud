import { Ayuno } from './models/Ayuno.js';
import { DiarioNutricional, TIEMPOS_COMIDA } from './models/DiarioNutricional.js';
import { RutinaSemanal } from './models/RutinaSemanal.js';
import { Mascota, CATALOGO_ACCESORIOS } from './models/Mascota.js';
import { PerfilObjetivo } from './models/PerfilObjetivo.js';
import { StorageService } from './services/StorageService.js';

const CLAVE_AYUNO = 'app_salud_ayuno';
const CLAVE_NUTRICION = 'app_salud_nutricion';
const CLAVE_RUTINA = 'app_salud_rutina';
const CLAVE_MASCOTA = 'app_salud_mascota';
const CLAVE_OBJETIVO = 'app_salud_objetivo';
const CLAVE_ORDEN_WIDGETS = 'app_salud_orden_widgets';

class AppController {
    constructor() {
        this.ayuno = Ayuno.desdeJSON(StorageService.obtener(CLAVE_AYUNO));
        this.nutricion = DiarioNutricional.desdeJSON(StorageService.obtener(CLAVE_NUTRICION));
        this.rutina = RutinaSemanal.desdeJSON(StorageService.obtener(CLAVE_RUTINA));
        this.mascota = Mascota.desdeJSON(StorageService.obtener(CLAVE_MASCOTA));
        this.objetivo = PerfilObjetivo.desdeJSON(StorageService.obtener(CLAVE_OBJETIVO));

        this.ordenWidgets = StorageService.obtener(CLAVE_ORDEN_WIDGETS) || ['ayuno', 'nutricion', 'entreno'];
        this.modoOrdenActivo = false;
        this.petDrawerAbierto = false;
        this.fotoTemporalBase64 = null;

        this.html5QrScanner = null;

        this.offsetSemanasHistorial = 0;
        this.fechaSeleccionadaHistorial = this.nutricion.obtenerFechaHoy();

        this.cachearDOM();
        this.aplicarOrdenWidgets();
        this.vincularEventos();
        this.actualizarTodo();
        this.iniciarReloj();
    }

    cachearDOM() {
        this.navBtns = document.querySelectorAll('.nav-btn');
        this.vistas = document.querySelectorAll('.vista');
        this.rachaBadge = document.getElementById('racha-badge');
        this.monedasBadge = document.getElementById('monedas-badge');

        // Escenario BitePal Hero + Cajón Expandible
        this.heroPetNombre = document.getElementById('hero-pet-nombre');
        this.heroHearts = document.getElementById('hero-hearts');
        this.btnTogglePetDrawer = document.getElementById('btn-toggle-pet-drawer');
        this.btnCerrarPetDrawer = document.getElementById('btn-cerrar-pet-drawer');
        this.petDrawer = document.getElementById('pet-drawer');
        this.petDrawerTitulo = document.getElementById('pet-drawer-titulo');
        this.btnOrdenarWidgets = document.getElementById('btn-ordenar-widgets');
        this.bannerModoOrden = document.getElementById('banner-modo-orden');
        this.btnListoOrden = document.getElementById('btn-listo-orden');
        this.widgetsContainer = document.getElementById('widgets-container');

        // Mascota
        this.mascotaHeroContainer = document.getElementById('mascota-hero-container');
        this.mascotaMensaje = document.getElementById('mascota-mensaje');
        this.mascotaNivelTexto = document.getElementById('mascota-nivel-texto');
        this.mascotaXpFill = document.getElementById('mascota-xp-fill');
        this.inputNombreMascota = document.getElementById('input-nombre-mascota');
        this.btnGuardarNombreMascota = document.getElementById('btn-guardar-nombre-mascota');
        this.pelajeBtns = document.querySelectorAll('.pelaje-btn');
        this.listaMisionesMascota = document.getElementById('lista-misiones-mascota');
        this.gridTiendaAccesorios = document.getElementById('grid-tienda-accesorios');
        this.tiendaFeedback = document.getElementById('tienda-feedback');

        // Ayuno
        this.btnToggle = document.getElementById('btn-toggle-ayuno');
        this.selectMeta = document.getElementById('meta-horas');
        this.txtTiempo = document.getElementById('tiempo-transcurrido');
        this.txtPorcentaje = document.getElementById('texto-porcentaje');
        this.badgeEstado = document.getElementById('estado-badge');
        this.ringProgress = document.getElementById('ring-progress-circle');
        this.etapaBadge = document.getElementById('etapa-badge');
        this.horaInicioRing = document.getElementById('hora-inicio-ring');
        this.horaF1Ring = document.getElementById('hora-f1-ring');
        this.horaF2Ring = document.getElementById('hora-f2-ring');
        this.horaF3Ring = document.getElementById('hora-f3-ring');
        this.horaFinRing = document.getElementById('hora-fin-ring');
        this.inputHoraInicio = document.getElementById('input-hora-inicio');
        this.inputHoraFin = document.getElementById('input-hora-fin');
        this.tagDiaFin = document.getElementById('tag-dia-fin');

        // Nutrición por gramos + tiempos de comida + Escáner
        this.bigKcalConsumidas = document.getElementById('big-kcal-consumidas');
        this.btnQuickAddFood = document.getElementById('btn-quick-add-food');
        this.kcalRestantes = document.getElementById('kcal-restantes');
        this.txtCalorias = document.getElementById('txt-calorias');
        this.barraCalorias = document.getElementById('barra-calorias');
        this.txtProteina = document.getElementById('txt-proteina');
        this.barraProteina = document.getElementById('barra-proteina');

        this.previewCalculoComida = document.getElementById('preview-calculo-comida');
        this.selectAlimento = document.getElementById('select-alimento');
        this.inputCantidad = document.getElementById('input-cantidad');
        this.selectModoCantidad = document.getElementById('select-modo-cantidad');
        this.selectTiempoComida = document.getElementById('select-tiempo-comida');
        this.btnSumarComida = document.getElementById('btn-sumar-comida');

        this.resumenComidasPill = document.getElementById('resumen-comidas-pill');
        this.contenedorTiemposComida = document.getElementById('contenedor-tiempos-comida');

        this.badgeDespensaCount = document.getElementById('badge-despensa-count');
        this.listaPlanSugerido = document.getElementById('lista-plan-sugerido');

        this.btnToggleCompra = document.getElementById('btn-toggle-compra');
        this.panelCompraRapida = document.getElementById('panel-compra-rapida');
        this.selectCompraAlimento = document.getElementById('select-compra-alimento');
        this.inputCompraCantidad = document.getElementById('input-compra-cantidad');
        this.btnSumarCompra = document.getElementById('btn-sumar-compra');
        this.listaBodega = document.getElementById('lista-bodega');
        this.formNuevoAlimento = document.getElementById('form-nuevo-alimento');

        this.btnAbrirEscaner = document.getElementById('btn-abrir-escaner');
        this.btnCerrarEscaner = document.getElementById('btn-cerrar-escaner');
        this.scannerCameraArea = document.getElementById('scanner-camera-area');
        this.inputBarcodeManual = document.getElementById('input-barcode-manual');
        this.btnBuscarBarcode = document.getElementById('btn-buscar-barcode');
        this.scannerStatus = document.getElementById('scanner-status');

        // Rutina
        this.homeBadgeSemana = document.getElementById('home-badge-semana');
        this.homeEntrenoEstado = document.getElementById('home-entreno-estado');
        this.btnHomeToggleEntreno = document.getElementById('btn-home-toggle-entreno');
        this.badgeSemana = document.getElementById('badge-semana');
        this.gridSemana = document.getElementById('grid-semana');
        this.listaEjercicios = document.getElementById('lista-ejercicios');
        this.btnResetRutina = document.getElementById('btn-reset-rutina');
        this.formNuevoEjercicio = document.getElementById('form-nuevo-ejercicio');
        this.inputEjercicio = document.getElementById('input-ejercicio');
        this.inputEjercicioDesc = document.getElementById('input-ejercicio-desc');
        this.inputEjercicioUrl = document.getElementById('input-ejercicio-url');

        // Progreso y Objetivo
        this.objTituloTipo = document.getElementById('obj-titulo-tipo');
        this.btnEditarObjetivo = document.getElementById('btn-editar-objetivo');
        this.formConfigObjetivo = document.getElementById('form-config-objetivo');
        this.objPesoInicial = document.getElementById('obj-peso-inicial');
        this.objPesoActual = document.getElementById('obj-peso-actual');
        this.objPesoMeta = document.getElementById('obj-peso-meta');
        this.objTextoBajado = document.getElementById('obj-texto-bajado');
        this.objTextoFaltante = document.getElementById('obj-texto-faltante');
        this.objBarraProgreso = document.getElementById('obj-barra-progreso');
        this.objImcActual = document.getElementById('obj-imc-actual');
        this.objCatActual = document.getElementById('obj-cat-actual');
        this.objImcMeta = document.getElementById('obj-imc-meta');
        this.objCatMeta = document.getElementById('obj-cat-meta');

        this.statDiasRegistrados = document.getElementById('stat-dias-registrados');
        this.statPromKcal = document.getElementById('stat-prom-kcal');
        this.statPromProt = document.getElementById('stat-prom-prot');
        this.statSugKcal = document.getElementById('stat-sug-kcal');
        this.statSugProt = document.getElementById('stat-sug-prot');
        this.btnAplicarMetasSugeridas = document.getElementById('btn-aplicar-metas-sugeridas');

        this.formNuevoAvance = document.getElementById('form-nuevo-avance');
        this.avanceFotoInput = document.getElementById('avance-foto-input');
        this.avanceFotoLabel = document.getElementById('avance-foto-label');
        this.listaRegistrosProgreso = document.getElementById('lista-registros-progreso');

        // Historial
        this.btnSemanaPrev = document.getElementById('btn-semana-prev');
        this.btnSemanaNext = document.getElementById('btn-semana-next');
        this.historialMesTitulo = document.getElementById('historial-mes-titulo');
        this.historialStrip = document.getElementById('historial-strip');
        this.historialFechaTitulo = document.getElementById('historial-fecha-titulo');
        this.histAyunoEstado = document.getElementById('hist-ayuno-estado');
        this.histAyunoDetalle = document.getElementById('hist-ayuno-detalle');
        this.histKcalBadge = document.getElementById('hist-kcal-badge');
        this.histProtTexto = document.getElementById('hist-prot-texto');
        this.histRestanteTexto = document.getElementById('hist-restante-texto');
        this.histListaComidas = document.getElementById('hist-lista-comidas');
        this.btnHistToggleEntreno = document.getElementById('btn-hist-toggle-entreno');
        this.histEntrenoTexto = document.getElementById('hist-entreno-texto');
    }

    togglePetDrawer(forzar = null) {
        this.petDrawerAbierto = forzar !== null ? forzar : !this.petDrawerAbierto;
        this.petDrawer.classList.toggle('oculto', !this.petDrawerAbierto);
        this.btnTogglePetDrawer.classList.toggle('active', this.petDrawerAbierto);
    }

    cambiarPestana(targetId) {
        if (targetId !== 'vista-comidas') this.detenerEscaner();
        if (this.petDrawerAbierto) this.togglePetDrawer(false);

        this.navBtns.forEach(b => b.classList.toggle('active', b.dataset.target === targetId));
        this.vistas.forEach(v => v.classList.toggle('oculto', v.id !== targetId));

        if (targetId === 'vista-historial') this.actualizarVistaHistorial();
        if (targetId === 'vista-progreso') this.actualizarVistaProgreso();
    }

    aplicarOrdenWidgets() {
        this.ordenWidgets.forEach(id => {
            const widget = this.widgetsContainer.querySelector(`[data-widget-id="${id}"]`);
            if (widget) this.widgetsContainer.appendChild(widget);
        });
    }

    moverWidget(widgetId, direccion) {
        const idx = this.ordenWidgets.indexOf(widgetId);
        const nuevoIdx = idx + direccion;
        if (idx === -1 || nuevoIdx < 0 || nuevoIdx >= this.ordenWidgets.length) return;

        const temp = this.ordenWidgets[idx];
        this.ordenWidgets[idx] = this.ordenWidgets[nuevoIdx];
        this.ordenWidgets[nuevoIdx] = temp;

        StorageService.guardar(CLAVE_ORDEN_WIDGETS, this.ordenWidgets);
        this.aplicarOrdenWidgets();
    }

    toggleModoOrden(activar) {
        this.modoOrdenActivo = activar;
        this.btnOrdenarWidgets.classList.toggle('active', activar);
        this.bannerModoOrden.classList.toggle('oculto', !activar);
        document.querySelectorAll('.widget-move-controls').forEach(ctrl => {
            ctrl.classList.toggle('oculto', !activar);
        });
    }

    actualizarPreviewComida() {
        if (!this.selectAlimento || !this.previewCalculoComida) return;
        const id = this.selectAlimento.value;
        const cant = Number(this.inputCantidad.value) || 0;
        const modo = this.selectModoCantidad.value;
        const calc = this.nutricion.calcularNutrientes(id, cant, modo);
        this.previewCalculoComida.textContent = `${calc.calorias} kcal · ${calc.proteina}g P`;
    }

    procesarFotoComprimida(file) {
        return new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = (e) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const maxW = 520;
                    const scale = Math.min(1, maxW / img.width);
                    canvas.width = img.width * scale;
                    canvas.height = img.height * scale;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    resolve(canvas.toDataURL('image/jpeg', 0.72));
                };
                img.src = e.target.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // Escáner universal compatible con Safari iPhone (html5-qrcode)
    async iniciarEscaner() {
        if (typeof window.Html5Qrcode === 'undefined') {
            this.scannerStatus.textContent = 'No cargó la librería de cámara. Escribe el código manualmente.';
            return;
        }

        try {
            this.scannerCameraArea.classList.remove('oculto');
            this.scannerStatus.textContent = 'Solicitando permiso de cámara...';

            if (this.html5QrScanner) {
                await this.detenerEscaner();
                this.scannerCameraArea.classList.remove('oculto');
            }

            this.html5QrScanner = new window.Html5Qrcode('html5-qr-reader');
            await this.html5QrScanner.start(
                { facingMode: 'environment' },
                { fps: 10, qrbox: { width: 250, height: 140 } },
                (codigoLeido) => {
                    this.detenerEscaner();
                    this.inputBarcodeManual.value = codigoLeido;
                    this.consultarProductoOpenFoodFacts(codigoLeido);
                },
                () => {}
            );
            this.scannerStatus.textContent = 'Enfoca el código de barras del producto...';
        } catch (err) {
            this.scannerCameraArea.classList.add('oculto');
            this.scannerStatus.textContent = 'Permiso de cámara denegado o no disponible. Verifica Ajustes > Safari > Cámara.';
        }
    }

    async detenerEscaner() {
        if (this.html5QrScanner) {
            try {
                await this.html5QrScanner.stop();
                this.html5QrScanner.clear();
            } catch (e) {}
            this.html5QrScanner = null;
        }
        if (this.scannerCameraArea) {
            this.scannerCameraArea.classList.add('oculto');
        }
    }

    async consultarProductoOpenFoodFacts(codigo) {
        const limpio = String(codigo || '').trim();
        if (!limpio) return;

        this.scannerStatus.textContent = `Buscando producto ${limpio}...`;
        try {
            const resp = await fetch(`https://world.openfoodfacts.org/api/v2/product/${limpio}.json`);
            const data = await resp.json();

            if (data.status === 1 && data.product) {
                const prod = data.product;
                const nutr = prod.nutriments || {};
                const nombre = prod.product_name_es || prod.product_name || 'Producto escaneado';
                const marca = prod.brands ? ` (${prod.brands.split(',')[0]})` : '';
                const kcal = Math.round(nutr['energy-kcal_100g'] || nutr['energy-kcal'] || 0);
                const prot = Number((nutr['proteins_100g'] || nutr['proteins'] || 0).toFixed(1));

                document.getElementById('food-nombre').value = `${nombre}${marca}`;
                document.getElementById('food-porcion').value = '100g';
                document.getElementById('food-kcal').value = kcal;
                document.getElementById('food-prot').value = prot;

                this.scannerStatus.textContent = `✓ Encontrado: ${nombre} (valores por 100g). Guarda abajo.`;
            } else {
                this.scannerStatus.textContent = 'No apareció en la base pública. Ingrésalo manualmente abajo.';
            }
        } catch (error) {
            this.scannerStatus.textContent = 'Sin conexión para buscar el código. Puedes escribirlo abajo.';
        }
    }

    generarSVGMofusand(estado) {
        const esNaranja = this.mascota.pelaje === 'naranja';
        const colorPelaje = esNaranja ? '#D89A5B' : '#8C7A6B';
        const colorRaya = esNaranja ? '#B57336' : '#5E4F43';
        const acc = this.mascota.accesorioEquipado;
        const llevaGorritoCerrado = ['frutilla', 'conejo', 'taiyaki', 'tiburon', 'manzana', 'flan'].includes(acc);

        let capuchaFondo = '';
        if (acc === 'tiburon') {
            capuchaFondo = `
                <path d="M40 94C35 56 48 22 80 22C112 22 125 56 120 94C128 102 132 112 124 118C114 124 104 116 100 114H60C52 116 40 114 40 94Z" fill="#6D95AA" stroke="#2D2926" stroke-width="2.3"/>
                <path d="M119 88L139 76L133 98L141 110L119 106Z" fill="#6D95AA" stroke="#2D2926" stroke-width="2.3" stroke-linejoin="round"/>
            `;
        } else if (acc === 'conejo') {
            capuchaFondo = `
                <path d="M58 32C54 10 66 6 72 26" fill="#FFFFFF" stroke="#2D2926" stroke-width="2.3" stroke-linecap="round"/>
                <path d="M88 32C92 10 104 6 98 26" fill="#FFFFFF" stroke="#2D2926" stroke-width="2.3" stroke-linecap="round"/>
                <path d="M62 28C60 15 66 13 69 25" fill="#F8C8DC"/>
                <path d="M90 28C92 15 98 13 95 25" fill="#F8C8DC"/>
            `;
        }

        const cuerpoSVG = `
            <g>
                <path d="M52 78C44 92 44 114 52 124C60 132 100 132 108 124C116 114 116 92 108 78Z" fill="${colorPelaje}" stroke="#2D2926" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M47 94H57M46 105H56M103 94H113M104 105H114" stroke="${colorRaya}" stroke-width="2.2" stroke-linecap="round"/>
                <ellipse cx="80" cy="105" rx="22" ry="21" fill="#FFFFFF"/>

                <path d="M53 121C51 129 56 134 64 134C71 134 74 129 72 122" fill="#FFFFFF" stroke="#2D2926" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M59 133V129M65 133V129" stroke="#2D2926" stroke-width="1.5" stroke-linecap="round"/>

                <path d="M88 122C86 129 89 134 96 134C104 134 109 129 107 121" fill="#FFFFFF" stroke="#2D2926" stroke-width="2.2" stroke-linecap="round"/>
                <path d="M95 133V129M101 133V129" stroke="#2D2926" stroke-width="1.5" stroke-linecap="round"/>

                <path d="M49 86C56 85 68 88 68 95C68 101 58 102 51 98" fill="${colorPelaje}" stroke="#2D2926" stroke-width="2.1" stroke-linecap="round"/>
                <ellipse cx="64" cy="94" rx="6.5" ry="5.5" fill="#FFFFFF" stroke="#2D2926" stroke-width="1.8"/>

                <path d="M111 86C104 85 92 88 92 95C92 101 102 102 109 98" fill="${colorPelaje}" stroke="#2D2926" stroke-width="2.1" stroke-linecap="round"/>
                <ellipse cx="96" cy="94" rx="6.5" ry="5.5" fill="#FFFFFF" stroke="#2D2926" stroke-width="1.8"/>
            </g>
        `;

        const cabezaSVG = !llevaGorritoCerrado
            ? `
              <g>
                <path d="M47 60C46 51 49 44 53 39L49 21L66 32C75 30 85 30 94 32L111 21L107 39C111 44 114 51 113 60C113 75 98 83 80 83C62 83 47 75 47 60Z" fill="${colorPelaje}" stroke="#2D2926" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M54 37L51 25L63 32Z" fill="#F7C5CC"/>
                <path d="M106 37L109 25L97 32Z" fill="#F7C5CC"/>
                <path d="M48 54H54M49 61H55M106 54H112M105 61H111" stroke="${colorRaya}" stroke-width="1.8" stroke-linecap="round"/>
                <path d="M80 44L61 61C57 65 58 75 68 80C75 82 85 82 92 80C102 75 103 65 99 61L80 44Z" fill="#FFFFFF"/>
                <path d="M77 33V39M83 33V39" stroke="${colorRaya}" stroke-width="1.8" stroke-linecap="round"/>
              </g>
            `
            : `
              <g>
                <ellipse cx="80" cy="58" rx="33" ry="26" fill="${colorPelaje}" stroke="#2D2926" stroke-width="2.3"/>
                <path d="M80 44L61 61C57 65 58 75 68 80C75 82 85 82 92 80C102 75 103 65 99 61L80 44Z" fill="#FFFFFF"/>
              </g>
            `;

        let accesorioFrontal = '';
        if (acc === 'frutilla') {
            accesorioFrontal = `
                <path d="M45 60C44 34 59 23 80 23C101 23 116 34 115 60C109 44 97 39 80 39C63 39 51 44 45 60Z" fill="#D9433E" stroke="#2D2926" stroke-width="2.3"/>
                <circle cx="63" cy="31" r="1.5" fill="#FCE7B2"/><circle cx="80" cy="28" r="1.5" fill="#FCE7B2"/><circle cx="97" cy="31" r="1.5" fill="#FCE7B2"/>
                <circle cx="54" cy="40" r="1.5" fill="#FCE7B2"/><circle cx="106" cy="40" r="1.5" fill="#FCE7B2"/>
                <path d="M72 23L80 15L88 23L80 26Z" fill="#5D9C49" stroke="#2D2926" stroke-width="1.8"/>
            `;
        } else if (acc === 'conejo') {
            accesorioFrontal = `
                <path d="M46 60C45 36 60 27 80 27C100 27 115 36 114 60C108 45 96 40 80 40C64 40 52 45 46 60Z" fill="#FFFFFF" stroke="#2D2926" stroke-width="2.3"/>
                <circle cx="75" cy="33" r="1.4" fill="#2D2926"/><circle cx="85" cy="33" r="1.4" fill="#2D2926"/>
                <path d="M78 35L82 38M82 35L78 38" stroke="#2D2926" stroke-width="1.4" stroke-linecap="round"/>
            `;
        } else if (acc === 'taiyaki') {
            accesorioFrontal = `
                <path d="M44 60C42 34 59 23 80 23C100 23 114 33 116 53L131 44L127 59L133 68L115 62C109 45 97 40 80 40C63 40 51 45 44 60Z" fill="#C99862" stroke="#2D2926" stroke-width="2.3" stroke-linejoin="round"/>
                <circle cx="57" cy="35" r="2" fill="#2D2926"/>
            `;
        } else if (acc === 'tiburon') {
            accesorioFrontal = `
                <path d="M45 59C45 34 60 23 80 23C100 23 115 34 115 59L109 48L102 55L96 46L88 54L80 45L72 54L64 46L58 55L51 48Z" fill="#6D95AA" stroke="#2D2926" stroke-width="2.2" stroke-linejoin="round"/>
                <circle cx="103" cy="35" r="2.1" fill="#2D2926"/>
            `;
        } else if (acc === 'manzana') {
            accesorioFrontal = `
                <path d="M46 50C47 31 62 26 80 29C98 26 113 31 114 50C101 41 59 41 46 50Z" fill="#D93832" stroke="#2D2926" stroke-width="2.3"/>
                <path d="M80 29V19" stroke="#5C3A21" stroke-width="2.3" stroke-linecap="round"/>
                <path d="M80 21C88 14 98 16 96 23C90 26 83 24 80 21Z" fill="#62A844" stroke="#2D2926" stroke-width="1.7"/>
            `;
        } else if (acc === 'flan') {
            accesorioFrontal = `
                <path d="M50 48L56 24H104L110 48C94 42 66 42 50 48Z" fill="#F6D56E" stroke="#2D2926" stroke-width="2.3" stroke-linejoin="round"/>
                <path d="M56 24H104L106 32C97 29 91 35 85 31C78 28 72 35 64 31C58 28 56 32 54 32Z" fill="#6B3E26" stroke="#2D2926" stroke-width="1.9"/>
                <path d="M71 23C71 17 89 17 89 23Z" fill="#FFFFFF" stroke="#2D2926" stroke-width="1.7"/>
                <circle cx="80" cy="16" r="3.4" fill="#D93832" stroke="#2D2926" stroke-width="1.4"/>
            `;
        } else if (acc === 'lentes') {
            accesorioFrontal = `
                <circle cx="67" cy="60" r="9.2" fill="rgba(255,255,255,0.22)" stroke="#C94A38" stroke-width="2.3"/>
                <circle cx="93" cy="60" r="9.2" fill="rgba(255,255,255,0.22)" stroke="#C94A38" stroke-width="2.3"/>
                <path d="M76.2 60H83.8" stroke="#C94A38" stroke-width="2.3"/>
            `;
        }

        return `
        <svg viewBox="0 0 160 148" fill="none" xmlns="http://www.w3.org/2000/svg">
            ${capuchaFondo}
            ${cuerpoSVG}
            ${cabezaSVG}

            <g style="transform-origin: 80px 60px; transform: scaleY(${estado.ojosScaleY}); transition: transform 0.3s ease;">
                <circle cx="67" cy="60" r="5.4" fill="#2D2926"/>
                <circle cx="93" cy="60" r="5.4" fill="#2D2926"/>
                <circle cx="65.2" cy="58.2" r="1.9" fill="#FFFFFF"/>
                <circle cx="91.2" cy="58.2" r="1.9" fill="#FFFFFF"/>
            </g>

            <g opacity="${estado.mejillas ? '0.85' : '0.35'}">
                <ellipse cx="58" cy="67" rx="4" ry="2.2" fill="#F5A3B7"/>
                <ellipse cx="102" cy="67" rx="4" ry="2.2" fill="#F5A3B7"/>
            </g>

            <path d="M78.2 64.5L81.8 64.5L80 66.8Z" fill="#F291A3"/>
            <path d="M76.5 70L80 67L83.5 70M77.5 67L82.5 70" stroke="#2D2926" stroke-width="1.6" stroke-linecap="round"/>

            ${accesorioFrontal}
        </svg>`;
    }

    escaparHTML(texto) {
        return String(texto || '')
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;');
    }

    vincularEventos() {
        this.btnTogglePetDrawer.addEventListener('click', () => this.togglePetDrawer());
        this.btnCerrarPetDrawer.addEventListener('click', () => this.togglePetDrawer(false));

        this.btnQuickAddFood.addEventListener('click', () => this.cambiarPestana('vista-comidas'));

        this.btnOrdenarWidgets.addEventListener('click', () => {
            this.cambiarPestana('vista-inicio');
            this.toggleModoOrden(!this.modoOrdenActivo);
        });

        this.btnListoOrden.addEventListener('click', () => this.toggleModoOrden(false));

        document.querySelectorAll('.btn-move').forEach(btn => {
            btn.addEventListener('click', () => {
                const widget = btn.closest('.floating-widget');
                if (widget) {
                    this.moverWidget(widget.dataset.widgetId, Number(btn.dataset.dir));
                }
            });
        });

        this.mascotaHeroContainer.addEventListener('click', () => {
            const respuesta = this.mascota.acariciar();
            StorageService.guardar(CLAVE_MASCOTA, this.mascota);
            this.actualizarMascota();
            this.mascotaMensaje.textContent = respuesta;
        });

        this.btnGuardarNombreMascota.addEventListener('click', () => {
            this.mascota.cambiarNombre(this.inputNombreMascota.value);
            this.guardarYActualizar();
        });

        this.inputNombreMascota.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                this.mascota.cambiarNombre(this.inputNombreMascota.value);
                this.guardarYActualizar();
            }
        });

        this.pelajeBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.mascota.cambiarPelaje(btn.dataset.pelaje);
                this.guardarYActualizar();
            });
        });

        this.navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.cambiarPestana(btn.dataset.target);
            });
        });

        // Iniciar / Terminar Ayuno
        this.btnToggle.addEventListener('click', () => {
            if (this.ayuno.activo) {
                this.ayuno.terminar();
                this.mascota.ganarRecompensa(30, 20);
            } else {
                this.ayuno.metaHoras = Number(this.selectMeta.value) || 16;
                this.ayuno.iniciar(this.inputHoraInicio.value);
            }
            this.guardarYActualizar();
        });

        this.selectMeta.addEventListener('change', (e) => {
            this.ayuno.cambiarMetaHoras(e.target.value);
            this.guardarYActualizar();
        });

        this.inputHoraInicio.addEventListener('change', (e) => {
            this.ayuno.establecerHoraInicio(e.target.value);
            this.guardarYActualizar();
        });

        this.inputHoraFin.addEventListener('change', (e) => {
            this.ayuno.establecerHoraFin(e.target.value);
            this.guardarYActualizar();
        });

        // Nutrición por gramos/porción + tiempos de comida
        this.selectAlimento.addEventListener('change', () => this.actualizarPreviewComida());
        this.inputCantidad.addEventListener('input', () => this.actualizarPreviewComida());
        this.selectModoCantidad.addEventListener('change', () => {
            this.inputCantidad.value = this.selectModoCantidad.value === 'gramos' ? 100 : 1;
            this.actualizarPreviewComida();
        });

        this.btnSumarComida.addEventListener('click', () => {
            const id = this.selectAlimento.value;
            const cant = Number(this.inputCantidad.value) || 0;
            const modo = this.selectModoCantidad.value;
            const tiempo = this.selectTiempoComida.value;

            if (cant > 0) {
                this.nutricion.registrarComidaHoy(id, cant, modo, tiempo);
                this.mascota.ganarRecompensa(10, 5);
                this.inputCantidad.value = modo === 'gramos' ? 100 : 1;
                this.guardarYActualizar();
            }
        });

        this.btnToggleCompra.addEventListener('click', () => {
            this.panelCompraRapida.classList.toggle('oculto');
        });

        this.btnSumarCompra.addEventListener('click', () => {
            const id = this.selectCompraAlimento.value;
            const cant = Number(this.inputCompraCantidad.value) || 1;
            if (id && cant > 0) {
                this.nutricion.ajustarStock(id, cant);
                this.inputCompraCantidad.value = 1;
                this.guardarYActualizar();
            }
        });

        this.btnAbrirEscaner.addEventListener('click', () => this.iniciarEscaner());
        this.btnCerrarEscaner.addEventListener('click', () => this.detenerEscaner());

        this.btnBuscarBarcode.addEventListener('click', () => {
            this.consultarProductoOpenFoodFacts(this.inputBarcodeManual.value);
        });

        this.formNuevoAlimento.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('food-nombre').value.trim();
            const porcion = document.getElementById('food-porcion').value.trim() || '100g';
            const stock = Number(document.getElementById('food-stock').value) || 1;
            const kcal = document.getElementById('food-kcal').value;
            const prot = document.getElementById('food-prot').value;

            this.nutricion.agregarAlCatalogo(nombre, porcion, kcal, prot, stock);
            this.formNuevoAlimento.reset();
            document.getElementById('food-porcion').value = '100g';
            document.getElementById('food-stock').value = 1;
            this.inputBarcodeManual.value = '';
            this.scannerStatus.textContent = `✓ Guardado (${stock} unid.) en tu bodega.`;
            this.guardarYActualizar();
        });

        // Rutina con descripción y YouTube
        this.btnHomeToggleEntreno.addEventListener('click', () => {
            const hoyISO = this.nutricion.obtenerFechaHoy();
            const yaEstaba = this.rutina.diasEntrenados.includes(hoyISO);
            this.rutina.toggleDia(hoyISO);
            if (!yaEstaba) this.mascota.ganarRecompensa(25, 15);
            this.guardarYActualizar();
        });

        this.btnResetRutina.addEventListener('click', () => {
            this.rutina.reiniciarChecklist();
            this.guardarYActualizar();
        });

        this.formNuevoEjercicio.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = this.inputEjercicio.value.trim();
            const descripcion = this.inputEjercicioDesc.value.trim();
            const urlYoutube = this.inputEjercicioUrl.value.trim();

            if (nombre) {
                this.rutina.agregarEjercicio(nombre, descripcion, urlYoutube);
                this.formNuevoEjercicio.reset();
                this.guardarYActualizar();
            }
        });

        // Progreso y Objetivo
        this.btnEditarObjetivo.addEventListener('click', () => {
            this.formConfigObjetivo.classList.toggle('oculto');
        });

        this.formConfigObjetivo.addEventListener('submit', (e) => {
            e.preventDefault();
            this.objetivo.actualizarConfiguracion({
                tipoObjetivo: document.getElementById('input-obj-tipo').value,
                pesoInicial: document.getElementById('input-obj-inicial').value,
                pesoActual: document.getElementById('input-obj-actual').value,
                pesoMeta: document.getElementById('input-obj-meta').value,
                estaturaCm: document.getElementById('input-obj-estatura').value,
                edad: document.getElementById('input-obj-edad').value,
                cinturaCm: document.getElementById('input-obj-cintura').value,
                pechoCm: document.getElementById('input-obj-pecho').value
            });
            this.formConfigObjetivo.classList.add('oculto');
            this.guardarYActualizar();
        });

        this.btnAplicarMetasSugeridas.addEventListener('click', () => {
            const stats = this.objetivo.obtenerEstadisticasObjetivo();
            this.nutricion.actualizarMetas(stats.kcalSugeridas, stats.proteinaSugerida);
            this.btnAplicarMetasSugeridas.textContent = '✓ Metas aplicadas a tu plan diario';
            setTimeout(() => {
                this.btnAplicarMetasSugeridas.textContent = 'Aplicar calorías y proteína sugeridas a mi plan';
            }, 2200);
            this.guardarYActualizar();
        });

        this.avanceFotoInput.addEventListener('change', async (e) => {
            const file = e.target.files[0];
            if (file) {
                this.avanceFotoLabel.textContent = 'Procesando foto...';
                this.fotoTemporalBase64 = await this.procesarFotoComprimida(file);
                this.avanceFotoLabel.textContent = `✓ Foto lista (${file.name})`;
            }
        });

        this.formNuevoAvance.addEventListener('submit', (e) => {
            e.preventDefault();
            const peso = document.getElementById('avance-peso').value;
            const cintura = document.getElementById('avance-cintura').value;
            const pecho = document.getElementById('avance-pecho').value;
            const nota = document.getElementById('avance-nota').value;

            this.objetivo.registrarAvance({
                peso,
                cintura,
                pecho,
                nota,
                fotoBase64: this.fotoTemporalBase64
            });

            this.mascota.ganarRecompensa(35, 25);
            this.formNuevoAvance.reset();
            this.fotoTemporalBase64 = null;
            this.avanceFotoLabel.textContent = '📷 Seleccionar o tomar foto de progreso';
            this.guardarYActualizar();
        });

        // Historial
        this.btnSemanaPrev.addEventListener('click', () => {
            this.offsetSemanasHistorial -= 1;
            this.actualizarVistaHistorial();
        });

        this.btnSemanaNext.addEventListener('click', () => {
            this.offsetSemanasHistorial += 1;
            this.actualizarVistaHistorial();
        });

        this.btnHistToggleEntreno.addEventListener('click', () => {
            const yaEstaba = this.rutina.diasEntrenados.includes(this.fechaSeleccionadaHistorial);
            this.rutina.toggleDia(this.fechaSeleccionadaHistorial);
            if (!yaEstaba) this.mascota.ganarRecompensa(25, 15);
            this.guardarYActualizar();
        });
    }

    guardarYActualizar() {
        StorageService.guardar(CLAVE_AYUNO, this.ayuno);
        StorageService.guardar(CLAVE_NUTRICION, this.nutricion);
        StorageService.guardar(CLAVE_RUTINA, this.rutina);
        StorageService.guardar(CLAVE_MASCOTA, this.mascota);
        StorageService.guardar(CLAVE_OBJETIVO, this.objetivo);
        this.actualizarTodo();
    }

    actualizarTodo() {
        this.actualizarRacha();
        this.actualizarMascota();
        this.actualizarVistaAyuno();
        this.actualizarVistaNutricion();
        this.actualizarVistaRutina();
        this.actualizarVistaProgreso();
        this.actualizarVistaHistorial();
    }

    actualizarMascota() {
        const hoyISO = this.nutricion.obtenerFechaHoy();
        const resumenNut = this.nutricion.obtenerResumenHoy();
        const entrenoHoy = this.rutina.diasEntrenados.includes(hoyISO);

        const contextoDia = {
            ayunoProgreso: this.ayuno.obtenerProgreso(),
            resumenNutricion: resumenNut,
            entrenoHoy
        };

        const estado = this.mascota.evaluarEstado(contextoDia);
        const svgHTML = this.generarSVGMofusand(estado);

        this.mascotaHeroContainer.innerHTML = svgHTML;
        this.mascotaMensaje.textContent = estado.mensaje;

        this.heroPetNombre.textContent = this.mascota.nombre;
        if (this.petDrawerTitulo) {
            this.petDrawerTitulo.textContent = `🐱 ${this.mascota.nombre}`;
        }

        const corazonesLlenos = Math.min(4, Math.max(1,
            1 +
            (resumenNut.comidas.length > 0 ? 1 : 0) +
            (resumenNut.porcentajeProteina >= 75 ? 1 : 0) +
            (entrenoHoy || contextoDia.ayunoProgreso.activo ? 1 : 0)
        ));
        this.heroHearts.innerHTML = Array.from({ length: 4 }, (_, i) =>
            `<span>${i < corazonesLlenos ? '❤️' : '🤍'}</span>`
        ).join('');

        this.mascotaNivelTexto.textContent = `Nv. ${estado.nivel} · ${estado.etapa}`;
        this.mascotaXpFill.style.width = `${estado.xpEnNivel}%`;
        this.monedasBadge.textContent = `🐟 ${this.mascota.monedas}`;

        if (document.activeElement !== this.inputNombreMascota) {
            this.inputNombreMascota.value = this.mascota.tieneNombrePersonalizado() ? this.mascota.nombre : "";
            this.inputNombreMascota.placeholder = "Ponme un nombre cute...";
        }

        this.pelajeBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.pelaje === this.mascota.pelaje);
        });

        const misiones = this.mascota.obtenerMisionesHoy(contextoDia);
        this.listaMisionesMascota.innerHTML = misiones.map(m => {
            let textoBtn = 'Pendiente';
            if (m.reclamada) textoBtn = '✓ Listo';
            else if (m.completada) textoBtn = `Reclamar +${m.recompensaMonedas} 🐟`;

            return `
                <li>
                    <div>
                        <strong>${m.titulo}</strong><br>
                        <small class="muted-text">+${m.recompensaXP} XP · +${m.recompensaMonedas} 🐟</small>
                    </div>
                    <button class="btn-reclamar" data-mision="${m.id}" ${(!m.completada || m.reclamada) ? 'disabled' : ''}>
                        ${textoBtn}
                    </button>
                </li>
            `;
        }).join('');

        this.listaMisionesMascota.querySelectorAll('.btn-reclamar').forEach(btn => {
            btn.addEventListener('click', () => {
                if (this.mascota.reclamarMision(btn.dataset.mision, contextoDia)) {
                    this.guardarYActualizar();
                }
            });
        });

        this.gridTiendaAccesorios.innerHTML = CATALOGO_ACCESORIOS.map(item => {
            const comprado = this.mascota.accesoriosComprados.includes(item.id);
            const equipado = this.mascota.accesorioEquipado === item.id;
            let etiquetaPrecio = `🐟 ${item.precio}`;
            if (equipado) etiquetaPrecio = '✓ Equipado';
            else if (comprado) etiquetaPrecio = 'Equipar';

            return `
                <div class="tienda-item ${equipado ? 'equipado' : ''}" data-acc="${item.id}">
                    <span class="tienda-emoji">${item.emoji}</span>
                    <span class="tienda-nombre">${item.nombre}</span>
                    <span class="tienda-precio-tag">${etiquetaPrecio}</span>
                </div>
            `;
        }).join('');

        this.gridTiendaAccesorios.querySelectorAll('.tienda-item').forEach(card => {
            card.addEventListener('click', () => {
                const res = this.mascota.comprarOEquipar(card.dataset.acc);
                this.tiendaFeedback.textContent = res.mensaje;
                this.guardarYActualizar();
            });
        });
    }

    actualizarRacha() {
        const diasUnicos = new Set([
            ...this.ayuno.historial.map(a => a.fechaISO),
            ...Object.keys(this.nutricion.registrosPorDia).filter(f => (this.nutricion.registrosPorDia[f] || []).length > 0),
            ...this.rutina.diasEntrenados
        ]);
        if (this.ayuno.activo) diasUnicos.add(this.nutricion.obtenerFechaHoy());
        this.rachaBadge.textContent = `🔥 ${diasUnicos.size}`;
    }

    actualizarVistaAyuno() {
        const progreso = this.ayuno.obtenerProgreso();
        this.selectMeta.value = this.ayuno.metaHoras;

        this.txtTiempo.textContent = progreso.textoPrincipal;
        this.txtPorcentaje.textContent = progreso.textoSubtitulo;
        this.etapaBadge.textContent = progreso.etapa;

        if (document.activeElement !== this.inputHoraInicio) {
            this.inputHoraInicio.value = progreso.inicioInput24;
        }
        if (document.activeElement !== this.inputHoraFin) {
            this.inputHoraFin.value = progreso.finInput24;
        }
        this.tagDiaFin.textContent = progreso.esMananaFin ? '(mañana)' : '(hoy)';

        const [h0, h1, h2, h3, h4] = progreso.horasMarcas;
        this.horaInicioRing.textContent = h0;
        this.horaF1Ring.textContent = h1;
        this.horaF2Ring.textContent = h2;
        this.horaF3Ring.textContent = h3;
        this.horaFinRing.textContent = h4;

        const perimetro = 628.3;
        const offset = perimetro - (progreso.porcentaje / 100) * perimetro;
        this.ringProgress.style.strokeDashoffset = offset;

        if (this.ayuno.activo) {
            this.btnToggle.textContent = 'Terminar ayuno';
            this.btnToggle.classList.add('detener');
            this.badgeEstado.textContent = 'Ayunando';
            this.badgeEstado.classList.add('peach');
        } else {
            this.btnToggle.textContent = 'Iniciar ayuno';
            this.btnToggle.classList.remove('detener');
            this.badgeEstado.textContent = 'Listo';
            this.badgeEstado.classList.remove('peach');
        }
    }

    actualizarVistaNutricion() {
        const resumen = this.nutricion.obtenerResumenHoy();

        if (this.bigKcalConsumidas) {
            this.bigKcalConsumidas.textContent = resumen.caloriasConsumidas;
        }
        this.kcalRestantes.textContent = `${resumen.caloriasRestantes} kcal libres`;
        this.txtCalorias.textContent = `${resumen.caloriasConsumidas} / ${this.nutricion.metaCalorias} kcal`;
        this.barraCalorias.style.width = `${resumen.porcentajeCalorias}%`;

        this.txtProteina.textContent = `${resumen.proteinaConsumida} / ${this.nutricion.metaProteina} g`;
        this.barraProteina.style.width = `${resumen.porcentajeProteina}%`;

        if (this.resumenComidasPill) {
            this.resumenComidasPill.textContent = `${resumen.caloriasConsumidas} kcal · ${resumen.proteinaConsumida}g P`;
        }

        const valorPrevio = this.selectAlimento.value;
        const opcionesCatalogo = this.nutricion.catalogo.map(a => {
            const stock = this.nutricion.obtenerStock(a.id);
            return `<option value="${a.id}">${a.nombre} (${a.calorias} kcal / ${a.porcionTexto} · Stock: ${stock})</option>`;
        }).join('');

        this.selectAlimento.innerHTML = opcionesCatalogo;
        if (valorPrevio && this.nutricion.catalogo.some(a => a.id === valorPrevio)) {
            this.selectAlimento.value = valorPrevio;
        }
        if (this.selectCompraAlimento) {
            this.selectCompraAlimento.innerHTML = opcionesCatalogo;
        }
        this.actualizarPreviewComida();

        // Renderizar comidas agrupadas por Desayuno, Almuerzo, Once y Snacks
        this.contenedorTiemposComida.innerHTML = TIEMPOS_COMIDA.map(t => {
            const itemsTiempo = resumen.comidas.filter(c => (c.tiempo || 'almuerzo') === t.id);
            const subtotalKcal = itemsTiempo.reduce((acc, c) => acc + c.calorias, 0);
            const subtotalProt = Number(itemsTiempo.reduce((acc, c) => acc + c.proteina, 0).toFixed(1));

            const listaHTML = itemsTiempo.length === 0
                ? `<li class="muted-text" style="font-size: 0.78rem; padding: 2px 4px;">Sin registros en ${t.nombre.toLowerCase()}</li>`
                : itemsTiempo.map(c => `
                    <li class="comida-registrada-row">
                        <div>
                            <strong style="font-size: 0.84rem;">${this.escaparHTML(c.nombre)}</strong>
                            <small class="muted-text" style="display: block; font-size: 0.74rem;">
                                ${this.escaparHTML(c.porcion)} · ${c.calorias} kcal · ${c.proteina}g P
                            </small>
                        </div>
                        <div class="comida-row-acciones">
                            <select class="select-mover-tiempo" data-reg-id="${c.registroId}" title="Mover a otra comida">
                                ${TIEMPOS_COMIDA.map(opt =>
                                    `<option value="${opt.id}" ${opt.id === t.id ? 'selected' : ''}>${opt.icono} ${opt.nombre}</option>`
                                ).join('')}
                            </select>
                            <button type="button" class="btn-delete" data-id="${c.registroId}" title="Eliminar y devolver a bodega">✕</button>
                        </div>
                    </li>
                `).join('');

            return `
                <div class="tiempo-comida-grupo">
                    <div class="tiempo-grupo-header">
                        <span class="tiempo-grupo-titulo">${t.icono} ${t.nombre}</span>
                        <span class="tiempo-grupo-kcal">${subtotalKcal} kcal · ${subtotalProt}g P</span>
                    </div>
                    <ul class="lista-tiempo-items">${listaHTML}</ul>
                </div>
            `;
        }).join('');

        this.contenedorTiemposComida.querySelectorAll('.select-mover-tiempo').forEach(sel => {
            sel.addEventListener('change', () => {
                this.nutricion.moverComidaTiempo(sel.dataset.regId, sel.value);
                this.guardarYActualizar();
            });
        });

        this.contenedorTiemposComida.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                this.nutricion.eliminarComidaHoy(btn.dataset.id);
                this.guardarYActualizar();
            });
        });

        // Bodega
        const totalUnidades = this.nutricion.catalogo.reduce((sum, a) => sum + this.nutricion.obtenerStock(a.id), 0);
        this.badgeDespensaCount.textContent = `${totalUnidades} unid. en stock`;

        this.listaBodega.innerHTML = this.nutricion.catalogo.map(item => {
            const stock = this.nutricion.obtenerStock(item.id);
            return `
                <li class="bodega-item ${stock === 0 ? 'agotado' : ''}">
                    <div class="bodega-info">
                        <strong>${this.escaparHTML(item.nombre)}</strong>
                        <small>${this.escaparHTML(item.porcionTexto)} · ${item.calorias} kcal · ${item.proteina}g P</small>
                    </div>
                    <div class="bodega-controls">
                        <button type="button" class="btn-stock minus" data-id="${item.id}" data-delta="-1" title="Usar 1">−</button>
                        <span class="stock-pill ${stock === 0 ? 'cero' : ''}">${stock}</span>
                        <button type="button" class="btn-stock plus" data-id="${item.id}" data-delta="1" title="Agregar 1">+</button>
                        <button type="button" class="btn-delete-bodega" data-id="${item.id}" title="Eliminar producto de la bodega">✕</button>
                    </div>
                </li>
            `;
        }).join('');

        this.listaBodega.querySelectorAll('.btn-stock').forEach(btn => {
            btn.addEventListener('click', () => {
                this.nutricion.ajustarStock(btn.dataset.id, Number(btn.dataset.delta));
                this.guardarYActualizar();
            });
        });

        this.listaBodega.querySelectorAll('.btn-delete-bodega').forEach(btn => {
            btn.addEventListener('click', () => {
                this.nutricion.eliminarDelCatalogo(btn.dataset.id);
                this.guardarYActualizar();
            });
        });

        const menus = this.nutricion.generarMenusConDespensa();
        if (menus.length === 0) {
            this.listaPlanSugerido.innerHTML = `
                <li><span class="muted-text">Tu bodega está en 0. Suma unidades en "Mi Bodega" o agrega tu compra abajo.</span></li>
            `;
        } else {
            this.listaPlanSugerido.innerHTML = menus.map((menu, idx) => `
                <li class="plan-comida-row">
                    <div class="plan-comida-info">
                        <div class="plan-plate-badge">🍱</div>
                        <div class="plan-comida-texto">
                            <strong>${this.escaparHTML(menu.titulo)}</strong>
                            <small>${menu.kcal} kcal · ${menu.proteina}g prot</small>
                            <span class="plan-tag-mini">${menu.etiqueta}</span>
                        </div>
                    </div>
                    <button type="button" class="btn-add-plan" data-menu-idx="${idx}">+ Comer</button>
                </li>
            `).join('');

            this.listaPlanSugerido.querySelectorAll('.btn-add-plan').forEach(btn => {
                btn.addEventListener('click', () => {
                    const menuElegido = menus[Number(btn.dataset.menuIdx)];
                    if (menuElegido) {
                        const tiempoActual = this.selectTiempoComida ? this.selectTiempoComida.value : 'almuerzo';
                        this.nutricion.registrarMenuCompletoHoy(menuElegido.items, tiempoActual);
                        this.mascota.ganarRecompensa(15, 8);
                        this.guardarYActualizar();
                    }
                });
            });
        }
    }

    actualizarVistaRutina() {
        const progreso = this.rutina.obtenerProgresoSemanal();
        const hoyISO = this.nutricion.obtenerFechaHoy();
        const entrenoHoy = this.rutina.diasEntrenados.includes(hoyISO);

        this.badgeSemana.textContent = `${progreso.cumplidos} / ${progreso.meta} días`;
        if (this.homeBadgeSemana) {
            this.homeBadgeSemana.textContent = `${progreso.cumplidos} / ${progreso.meta} días`;
            this.homeEntrenoEstado.textContent = entrenoHoy
                ? '✓ ¡Entrenamiento de hoy completado!'
                : 'Aún no marcas el entrenamiento de hoy';
            this.btnHomeToggleEntreno.textContent = entrenoHoy ? 'Completado ✓' : 'Marcar hoy ✓';
        }

        this.gridSemana.innerHTML = progreso.semana.map(dia => `
            <button type="button" class="dia-btn ${dia.esHoy ? 'hoy' : ''} ${dia.entrenado ? 'entrenado' : ''}" data-fecha="${dia.fechaISO}">
                <span>${dia.nombre}</span>
                <strong>${dia.numeroDia}</strong>
                <span>${dia.entrenado ? '✓' : '·'}</span>
            </button>
        `).join('');

        this.gridSemana.querySelectorAll('.dia-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const yaEstaba = this.rutina.diasEntrenados.includes(btn.dataset.fecha);
                this.rutina.toggleDia(btn.dataset.fecha);
                if (!yaEstaba) this.mascota.ganarRecompensa(25, 15);
                this.guardarYActualizar();
            });
        });

        this.listaEjercicios.innerHTML = this.rutina.ejercicios.map(ej => {
            const nombreSeguro = this.escaparHTML(ej.nombre);
            const descSegura = this.escaparHTML(ej.descripcion);
            const urlSegura = ej.urlYoutube ? this.escaparHTML(ej.urlYoutube) : '';

            return `
                <li class="ejercicio-card-row">
                    <label class="ejercicio-item ${ej.completado ? 'completado' : ''}">
                        <input type="checkbox" data-id="${ej.id}" ${ej.completado ? 'checked' : ''}>
                        <div class="ejercicio-texto-box">
                            <span class="ejercicio-titulo">${nombreSeguro}</span>
                            ${descSegura ? `<small class="ejercicio-desc">${descSegura}</small>` : ''}
                        </div>
                    </label>
                    <div class="ejercicio-acciones">
                        ${urlSegura ? `<a href="${urlSegura}" target="_blank" rel="noopener noreferrer" class="btn-youtube-chip" title="Abrir tutorial en YouTube">▶ Video</a>` : ''}
                        <button type="button" class="btn-delete" data-id="${ej.id}" title="Eliminar ejercicio">✕</button>
                    </div>
                </li>
            `;
        }).join('');

        this.listaEjercicios.querySelectorAll('input[type="checkbox"]').forEach(chk => {
            chk.addEventListener('change', () => {
                this.rutina.toggleEjercicio(chk.dataset.id);
                this.guardarYActualizar();
            });
        });

        this.listaEjercicios.querySelectorAll('.btn-delete').forEach(btn => {
            btn.addEventListener('click', () => {
                this.rutina.eliminarEjercicio(btn.dataset.id);
                this.guardarYActualizar();
            });
        });
    }

    actualizarVistaProgreso() {
        const stats = this.objetivo.obtenerEstadisticasObjetivo();
        const promedios = this.nutricion.obtenerPromediosHistoricos();

        this.objTituloTipo.textContent = `🎯 ${this.objetivo.tipoObjetivo}`;
        this.objPesoInicial.textContent = `${this.objetivo.pesoInicial} kg`;
        this.objPesoActual.textContent = `${this.objetivo.pesoActual} kg`;
        this.objPesoMeta.textContent = `${this.objetivo.pesoMeta} kg`;

        this.objTextoBajado.textContent = `${stats.bajadoHastaAhora} kg bajados`;
        this.objTextoFaltante.textContent = `Faltan ${stats.faltante} kg (${stats.porcentajeProgreso}%)`;
        this.objBarraProgreso.style.width = `${stats.porcentajeProgreso}%`;

        this.objImcActual.textContent = stats.imcActual;
        this.objCatActual.textContent = stats.categoriaActual;
        this.objImcMeta.textContent = stats.imcMeta;
        this.objCatMeta.textContent = stats.categoriaMeta;

        document.getElementById('input-obj-tipo').value = this.objetivo.tipoObjetivo;
        document.getElementById('input-obj-inicial').value = this.objetivo.pesoInicial;
        document.getElementById('input-obj-actual').value = this.objetivo.pesoActual;
        document.getElementById('input-obj-meta').value = this.objetivo.pesoMeta;
        document.getElementById('input-obj-estatura').value = this.objetivo.estaturaCm;
        document.getElementById('input-obj-edad').value = this.objetivo.edad;
        document.getElementById('input-obj-cintura').value = this.objetivo.cinturaCm;
        document.getElementById('input-obj-pecho').value = this.objetivo.pechoCm;

        this.statDiasRegistrados.textContent = `${promedios.diasRegistrados} días`;
        this.statPromKcal.textContent = `${promedios.promedioKcal} kcal`;
        this.statPromProt.textContent = `${promedios.promedioProteina}g proteína/día`;
        this.statSugKcal.textContent = `${stats.kcalSugeridas} kcal`;
        this.statSugProt.textContent = `${stats.proteinaSugerida}g proteína/día`;

        if (this.objetivo.registros.length === 0) {
            this.listaRegistrosProgreso.innerHTML = `<p class="muted-text">Aún no guardas registros de peso o fotos. ¡Agrega el primero arriba!</p>`;
        } else {
            this.listaRegistrosProgreso.innerHTML = this.objetivo.registros.map(reg => `
                <div class="evolucion-card">
                    <div class="evolucion-header">
                        <div>
                            <strong>${reg.peso} kg</strong> <span class="pill-tag peach" style="margin-left: 6px;">IMC ${reg.imc}</span>
                            <br><small class="muted-text">${reg.fechaTexto} · Cintura ${reg.cintura}cm · Pecho ${reg.pecho}cm</small>
                        </div>
                        <button type="button" class="btn-delete" data-prog-id="${reg.id}" title="Eliminar registro">✕</button>
                    </div>
                    ${reg.nota ? `<p style="font-size: 0.82rem;">${this.escaparHTML(reg.nota)}</p>` : ''}
                    ${reg.foto ? `<img src="${reg.foto}" alt="Foto progreso" class="evolucion-foto">` : ''}
                </div>
            `).join('');

            this.listaRegistrosProgreso.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.objetivo.eliminarRegistro(btn.dataset.progId);
                    this.guardarYActualizar();
                });
            });
        }
    }

    actualizarVistaHistorial() {
        const base = new Date();
        base.setDate(base.getDate() + this.offsetSemanasHistorial * 7);
        const diaSemana = base.getDay();
        const diffALunes = diaSemana === 0 ? -6 : 1 - diaSemana;
        const lunes = new Date(base);
        lunes.setDate(base.getDate() + diffALunes);

        const letras = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];
        this.historialMesTitulo.textContent = lunes.toLocaleDateString('es-CL', { month: 'long', year: 'numeric' });

        let stripHTML = '';
        for (let i = 0; i < 7; i++) {
            const d = new Date(lunes);
            d.setDate(lunes.getDate() + i);
            const fechaISO = this.rutina.formatearFecha(d);

            const tieneAyuno = this.ayuno.obtenerAyunosPorFecha(fechaISO).length > 0;
            const tieneComida = (this.nutricion.registrosPorDia[fechaISO] || []).length > 0;
            const tieneEntreno = this.rutina.diasEntrenados.includes(fechaISO);
            const tieneAlgo = tieneAyuno || tieneComida || tieneEntreno;
            const seleccionado = fechaISO === this.fechaSeleccionadaHistorial;

            stripHTML += `
                <button type="button" class="hist-day-btn ${seleccionado ? 'seleccionado' : ''}" data-fecha="${fechaISO}">
                    <span class="hist-day-letter">${letras[i]}</span>
                    <span class="hist-day-circle ${tieneAlgo ? 'con-datos' : ''}">${d.getDate()}</span>
                    <div class="hist-dots">
                        <span class="dot ${tieneAyuno ? 'activo-ayuno' : ''}"></span>
                        <span class="dot ${tieneComida ? 'activo-comida' : ''}"></span>
                        <span class="dot ${tieneEntreno ? 'activo-entreno' : ''}"></span>
                    </div>
                </button>
            `;
        }
        this.historialStrip.innerHTML = stripHTML;

        this.historialStrip.querySelectorAll('.hist-day-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                this.fechaSeleccionadaHistorial = btn.dataset.fecha;
                this.actualizarVistaHistorial();
            });
        });

        const [y, m, day] = this.fechaSeleccionadaHistorial.split('-').map(Number);
        const fechaObj = new Date(y, m - 1, day);
        this.historialFechaTitulo.textContent = fechaObj.toLocaleDateString('es-CL', { day: 'numeric', month: 'long', year: 'numeric' });

        const ayunosDia = this.ayuno.obtenerAyunosPorFecha(this.fechaSeleccionadaHistorial);
        if (ayunosDia.length === 0) {
            this.histAyunoEstado.textContent = 'Sin registro';
            this.histAyunoEstado.className = 'pill-tag';
            this.histAyunoDetalle.innerHTML = `<p class="muted-text">No hay ayunos registrados en esta fecha.</p>`;
        } else {
            const principal = ayunosDia[0];
            this.histAyunoEstado.textContent = principal.enCurso ? 'En curso' : (principal.completado ? 'Completado' : 'Parcial');
            this.histAyunoEstado.className = 'pill-tag peach';

            this.histAyunoDetalle.innerHTML = ayunosDia.map(a => `
                <div class="hist-ayuno-row">
                    <div>
                        <strong>${a.protocolo}</strong><br>
                        <small class="muted-text">Inicio: ${a.inicioTexto}</small>
                    </div>
                    <div style="text-align: right;">
                        <strong>${a.duracionTexto}</strong><br>
                        <small style="color: #16A34A; font-weight: 700;">${a.enCurso ? 'Activo' : (a.completado ? '✓ Meta' : 'Terminado')}</small>
                    </div>
                </div>
            `).join('');
        }

        const resumenNut = this.nutricion.obtenerResumenPorFecha(this.fechaSeleccionadaHistorial);
        this.histKcalBadge.textContent = `${resumenNut.caloriasConsumidas} / ${this.nutricion.metaCalorias} kcal`;
        this.histProtTexto.textContent = `${resumenNut.proteinaConsumida} / ${this.nutricion.metaProteina} g`;
        this.histRestanteTexto.textContent = `${resumenNut.caloriasRestantes} kcal`;

        if (resumenNut.comidas.length === 0) {
            this.histListaComidas.innerHTML = `<li><span class="muted-text">Sin comidas registradas este día.</span></li>`;
        } else {
            this.histListaComidas.innerHTML = resumenNut.comidas.map(c => `
                <li>
                    <div>
                        <strong>${this.escaparHTML(c.nombre)}</strong> <small class="muted-text">(${this.escaparHTML(c.porcion)})</small>
                    </div>
                    <strong>${c.calorias} kcal · ${c.proteina}g P</strong>
                </li>
            `).join('');
        }

        const entrenoEseDia = this.rutina.diasEntrenados.includes(this.fechaSeleccionadaHistorial);
        this.histEntrenoTexto.textContent = entrenoEseDia
            ? '✓ Entrenamiento completado este día'
            : 'Sin entrenamiento marcado este día';
        this.btnHistToggleEntreno.textContent = entrenoEseDia ? 'Quitar marca' : 'Marcar entrenado';
    }

    iniciarReloj() {
        setInterval(() => {
            this.actualizarVistaAyuno();
        }, 1000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AppController();
});