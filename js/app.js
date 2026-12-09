import { Ayuno } from './models/Ayuno.js';
import { DiarioNutricional } from './models/DiarioNutricional.js';
import { StorageService } from './services/StorageService.js';

const CLAVE_AYUNO = 'app_salud_ayuno';
const CLAVE_NUTRICION = 'app_salud_nutricion';

class AppController {
    constructor() {
        this.ayuno = Ayuno.desdeJSON(StorageService.obtener(CLAVE_AYUNO));
        this.nutricion = DiarioNutricional.desdeJSON(StorageService.obtener(CLAVE_NUTRICION));

        this.cachearDOM();
        this.vincularEventos();
        this.actualizarTodo();
        this.iniciarReloj();
    }

    cachearDOM() {
        // Navegación
        this.navBtns = document.querySelectorAll('.nav-btn');
        this.vistas = document.querySelectorAll('.vista');

        // Ayuno
        this.btnToggle = document.getElementById('btn-toggle-ayuno');
        this.selectMeta = document.getElementById('meta-horas');
        this.txtTiempo = document.getElementById('tiempo-transcurrido');
        this.barraProgreso = document.getElementById('barra-progreso');
        this.txtPorcentaje = document.getElementById('texto-porcentaje');
        this.badgeEstado = document.getElementById('estado-badge');
        this.panelEditar = document.getElementById('panel-editar');
        this.inputInicio = document.getElementById('input-inicio');

        // Nutrición
        this.kcalRestantes = document.getElementById('kcal-restantes');
        this.txtCalorias = document.getElementById('txt-calorias');
        this.barraCalorias = document.getElementById('barra-calorias');
        this.txtProteina = document.getElementById('txt-proteina');
        this.barraProteina = document.getElementById('barra-proteina');
        this.selectAlimento = document.getElementById('select-alimento');
        this.inputCantidad = document.getElementById('input-cantidad');
        this.btnSumarComida = document.getElementById('btn-sumar-comida');
        this.listaComidasHoy = document.getElementById('lista-comidas-hoy');
        this.formNuevoAlimento = document.getElementById('form-nuevo-alimento');
    }

    vincularEventos() {
        // Cambio de pestañas
        this.navBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                this.vistas.forEach(v => v.classList.add('oculto'));
                document.getElementById(btn.dataset.target).classList.remove('oculto');
            });
        });

        // Eventos Ayuno
        this.btnToggle.addEventListener('click', () => {
            if (this.ayuno.activo) {
                this.ayuno.terminar();
            } else {
                this.ayuno.metaHoras = Number(this.selectMeta.value);
                this.ayuno.iniciar();
            }
            this.guardarYActualizar();
        });

        this.selectMeta.addEventListener('change', (e) => {
            this.ayuno.metaHoras = Number(e.target.value);
            this.guardarYActualizar();
        });

        this.inputInicio.addEventListener('change', (e) => {
            if (e.target.value) {
                this.ayuno.editarInicio(e.target.value);
                this.guardarYActualizar();
            }
        });

        // Eventos Nutrición
        this.btnSumarComida.addEventListener('click', () => {
            const id = this.selectAlimento.value;
            const cant = Number(this.inputCantidad.value) || 1;
            this.nutricion.registrarComidaHoy(id, cant);
            this.inputCantidad.value = 1;
            this.guardarYActualizar();
        });

        this.formNuevoAlimento.addEventListener('submit', (e) => {
            e.preventDefault();
            const nombre = document.getElementById('food-nombre').value.trim();
            const porcion = document.getElementById('food-porcion').value.trim();
            const kcal = document.getElementById('food-kcal').value;
            const prot = document.getElementById('food-prot').value;

            this.nutricion.agregarAlCatalogo(nombre, porcion, kcal, prot);
            this.formNuevoAlimento.reset();
            this.guardarYActualizar();
        });
    }

    guardarYActualizar() {
        StorageService.guardar(CLAVE_AYUNO, this.ayuno);
        StorageService.guardar(CLAVE_NUTRICION, this.nutricion);
        this.actualizarTodo();
    }

    actualizarTodo() {
        this.actualizarVistaAyuno();
        this.actualizarVistaNutricion();
    }

    actualizarVistaAyuno() {
        const progreso = this.ayuno.obtenerProgreso();
        this.selectMeta.value = this.ayuno.metaHoras;
        this.txtTiempo.textContent = progreso.textoTiempo;
        this.barraProgreso.style.width = `${progreso.porcentaje}%`;
        this.txtPorcentaje.textContent = `${progreso.porcentaje}% de tu meta (${this.ayuno.metaHoras}h)`;

        if (this.ayuno.activo) {
            this.btnToggle.textContent = 'Terminar Ayuno';
            this.btnToggle.style.background = '#ef4444';
            this.badgeEstado.textContent = 'Ayunando';
            this.badgeEstado.classList.add('activo');
            this.panelEditar.classList.remove('oculto');
        } else {
            this.btnToggle.textContent = 'Iniciar Ayuno';
            this.btnToggle.style.background = '';
            this.badgeEstado.textContent = 'Ventana de comida';
            this.badgeEstado.classList.remove('activo');
            this.panelEditar.classList.add('oculto');
        }
    }

    actualizarVistaNutricion() {
        const resumen = this.nutricion.obtenerResumenHoy();

        this.kcalRestantes.textContent = `${resumen.caloriasRestantes} kcal libres`;
        this.txtCalorias.textContent = `${resumen.caloriasConsumidas} / ${this.nutricion.metaCalorias} kcal`;
        this.barraCalorias.style.width = `${resumen.porcentajeCalorias}%`;

        this.txtProteina.textContent = `${resumen.proteinaConsumida} / ${this.nutricion.metaProteina} g`;
        this.barraProteina.style.width = `${resumen.porcentajeProteina}%`;

        // Poblar selector de catálogo
        this.selectAlimento.innerHTML = this.nutricion.catalogo.map(a =>
            `<option value="${a.id}">${a.nombre} (${a.porcionTexto} • ${a.calorias} kcal | ${a.proteina}g P)</option>`
        ).join('');

        // Poblar comidas registradas hoy
        if (resumen.comidas.length === 0) {
            this.listaComidasHoy.innerHTML = `<li><span style="color: var(--muted)">Aún no registras comidas hoy.</span></li>`;
        } else {
            this.listaComidasHoy.innerHTML = resumen.comidas.map(c => `
                <li>
                    <div>
                        <strong>${c.nombre}</strong> <small style="color: var(--muted)">(${c.porcion})</small><br>
                        <small>${c.calorias} kcal • ${c.proteina}g proteína</small>
                    </div>
                    <button class="btn-delete" data-id="${c.registroId}">✕</button>
                </li>
            `).join('');

            this.listaComidasHoy.querySelectorAll('.btn-delete').forEach(btn => {
                btn.addEventListener('click', () => {
                    this.nutricion.eliminarComidaHoy(btn.dataset.id);
                    this.guardarYActualizar();
                });
            });
        }
    }

    iniciarReloj() {
        setInterval(() => {
            if (this.ayuno.activo) this.actualizarVistaAyuno();
        }, 1000);
    }
}

document.addEventListener('DOMContentLoaded', () => {
    new AppController();
});