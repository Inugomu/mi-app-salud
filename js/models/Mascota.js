export const NOMBRE_POR_DEFECTO = "Ponme nombre 🐾";

export const CATALOGO_ACCESORIOS = [
    { id: 'ninguno', nombre: 'Sin gorrito', precio: 0, emoji: '🐱', desc: 'Orejas atigradas al natural' },
    { id: 'lentes', nombre: 'Lentes de lectura', precio: 25, emoji: '👓', desc: 'Para estudiar bien enfocado' },
    { id: 'manzana', nombre: 'Gorrito Manzana', precio: 40, emoji: '🍎', desc: 'Fresco y vitaminado' },
    { id: 'frutilla', nombre: 'Gorrito Frutilla', precio: 55, emoji: '🍓', desc: 'Dulce y saludable' },
    { id: 'conejo', nombre: 'Capucha Conejito', precio: 70, emoji: '🐰', desc: 'Orejas largas esponjosas' },
    { id: 'taiyaki', nombre: 'Gorrito Taiyaki', precio: 85, emoji: '🐟', desc: 'Pastelito japonés crujiente' },
    { id: 'flan', nombre: 'Gorrito Flan', precio: 100, emoji: '🍮', desc: 'Con cremita y cereza arriba' },
    { id: 'tiburon', nombre: 'Capucha Tiburón', precio: 130, emoji: '🦈', desc: 'Modo depredador de metas' }
];

export class Mascota {
    constructor({
        nombre = NOMBRE_POR_DEFECTO,
        pelaje = "gris",
        xp = 0,
        monedas = 40,
        accesorioEquipado = "ninguno",
        accesoriosComprados = ["ninguno"],
        misionesReclamadas = {},
        cariciasHoy = 0,
        fechaUltimaCaricia = null
    } = {}) {
        this.nombre = nombre || NOMBRE_POR_DEFECTO;
        this.pelaje = pelaje; // 'gris' | 'naranja'
        this.xp = Number(xp);
        this.monedas = Number(monedas);
        this.accesorioEquipado = accesorioEquipado;
        this.accesoriosComprados = Array.isArray(accesoriosComprados) ? accesoriosComprados : ["ninguno"];
        this.misionesReclamadas = misionesReclamadas || {};
        this.cariciasHoy = Number(cariciasHoy);
        this.fechaUltimaCaricia = fechaUltimaCaricia;
    }

    tieneNombrePersonalizado() {
        return this.nombre !== NOMBRE_POR_DEFECTO && this.nombre.trim() !== "";
    }

    obtenerFechaHoy() {
        const hoy = new Date();
        const y = hoy.getFullYear();
        const m = String(hoy.getMonth() + 1).padStart(2, '0');
        const d = String(hoy.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    ganarRecompensa(xp, monedas = 0) {
        this.xp = Math.max(0, this.xp + Number(xp));
        this.monedas = Math.max(0, this.monedas + Number(monedas));
    }

    cambiarNombre(nuevoNombre) {
        if (nuevoNombre && nuevoNombre.trim()) {
            this.nombre = nuevoNombre.trim().slice(0, 18);
        } else {
            this.nombre = NOMBRE_POR_DEFECTO;
        }
    }

    cambiarPelaje(color) {
        if (color === 'gris' || color === 'naranja') {
            this.pelaje = color;
        }
    }

    comprarOEquipar(accesorioId) {
        const item = CATALOGO_ACCESORIOS.find(a => a.id === accesorioId);
        if (!item) return { ok: false, mensaje: "Accesorio no encontrado" };

        const apodo = this.tieneNombrePersonalizado() ? this.nombre : "Tu gatito";

        if (this.accesoriosComprados.includes(accesorioId)) {
            this.accesorioEquipado = accesorioId;
            return { ok: true, mensaje: `¡${apodo} ahora usa: ${item.nombre}!` };
        }

        if (this.monedas < item.precio) {
            return { ok: false, mensaje: `Te faltan ${item.precio - this.monedas} 🐟` };
        }

        this.monedas -= item.precio;
        this.accesoriosComprados.push(accesorioId);
        this.accesorioEquipado = accesorioId;
        return { ok: true, mensaje: `¡Compraste y equipaste ${item.nombre}!` };
    }

    acariciar() {
        const hoy = this.obtenerFechaHoy();
        if (this.fechaUltimaCaricia !== hoy) {
            this.fechaUltimaCaricia = hoy;
            this.cariciasHoy = 0;
        }

        if (this.cariciasHoy < 3) {
            this.cariciasHoy += 1;
            this.ganarRecompensa(5, 3);
            return `¡Purrr! +5 XP y +3 🐟`;
        }

        const frases = [
            "¡Ya me llenaste de mimos por hoy! ✨",
            "Un vasito de agua nos hace bien 💧",
            "Paso a paso, sin culpa 🐾",
            "¡Me encanta mi gorrito nuevo!"
        ];
        return frases[Math.floor(Math.random() * frases.length)];
    }

    obtenerMisionesHoy({ ayunoProgreso, resumenNutricion, entrenoHoy }) {
        const hoy = this.obtenerFechaHoy();
        const reclamadasHoy = this.misionesReclamadas[hoy] || [];

        return [
            {
                id: 'primera_comida',
                titulo: 'Registrar al menos 1 comida hoy',
                recompensaMonedas: 15,
                recompensaXP: 15,
                completada: resumenNutricion.comidas.length >= 1,
                reclamada: reclamadasHoy.includes('primera_comida')
            },
            {
                id: 'meta_proteina',
                titulo: 'Alcanzar 80% de tu meta de proteína',
                recompensaMonedas: 30,
                recompensaXP: 25,
                completada: resumenNutricion.porcentajeProteina >= 80,
                reclamada: reclamadasHoy.includes('meta_proteina')
            },
            {
                id: 'ayuno_activo',
                titulo: 'Mantener un ayuno activo o completado hoy',
                recompensaMonedas: 25,
                recompensaXP: 20,
                completada: ayunoProgreso.activo || ayunoProgreso.porcentaje >= 90,
                reclamada: reclamadasHoy.includes('ayuno_activo')
            },
            {
                id: 'entreno_dia',
                titulo: 'Completar el entrenamiento de hoy',
                recompensaMonedas: 35,
                recompensaXP: 30,
                completada: entrenoHoy,
                reclamada: reclamadasHoy.includes('entreno_dia')
            }
        ];
    }

    reclamarMision(misionId, contextoDia) {
        const hoy = this.obtenerFechaHoy();
        const misiones = this.obtenerMisionesHoy(contextoDia);
        const mision = misiones.find(m => m.id === misionId);

        if (!mision || !mision.completada || mision.reclamada) return false;

        if (!this.misionesReclamadas[hoy]) {
            this.misionesReclamadas[hoy] = [];
        }
        this.misionesReclamadas[hoy].push(misionId);
        this.ganarRecompensa(mision.recompensaXP, mision.recompensaMonedas);
        return true;
    }

    obtenerNivelInfo() {
        const nivel = Math.floor(this.xp / 100) + 1;
        const xpEnNivel = this.xp % 100;

        let etapa = "Gatito Bebé";
        if (nivel >= 3 && nivel < 6) etapa = "Gatito Explorador";
        if (nivel >= 6 && nivel < 10) etapa = "Guardián Zen";
        if (nivel >= 10) etapa = "Maestro Mofusand";

        return { nivel, xpTotal: this.xp, xpEnNivel, etapa };
    }

    evaluarEstado({ ayunoProgreso, resumenNutricion, entrenoHoy }) {
        const { porcentajeCalorias, porcentajeProteina, caloriasConsumidas } = resumenNutricion;
        const nivelInfo = this.obtenerNivelInfo();

        if (porcentajeCalorias > 115) {
            return {
                ...nivelInfo,
                animo: "empachado",
                mensaje: "Uff, pancita llena... ¡mañana retomamos suave!",
                ojosScaleY: "0.65",
                mejillas: true
            };
        }

        if (porcentajeProteina >= 85 && entrenoHoy) {
            return {
                ...nivelInfo,
                animo: "radiante",
                mensaje: "¡Proteína + entreno listos! Qué orgullo ✨",
                ojosScaleY: "1.08",
                mejillas: true
            };
        }

        if (ayunoProgreso.activo && ayunoProgreso.porcentaje >= 75) {
            return {
                ...nivelInfo,
                animo: "zen",
                mensaje: "¡Recta final del ayuno! Qué disciplina 🔥",
                ojosScaleY: "0.75",
                mejillas: false
            };
        }

        if (ayunoProgreso.activo) {
            return {
                ...nivelInfo,
                animo: "ayunando",
                mensaje: `Ayunando juntos (${ayunoProgreso.porcentaje}%). ¡Toma agüita!`,
                ojosScaleY: "1",
                mejillas: false
            };
        }

        if (porcentajeProteina >= 90) {
            return {
                ...nivelInfo,
                animo: "feliz",
                mensaje: "¡Meta de proteína cumplida! Me siento fuerte 💪",
                ojosScaleY: "1",
                mejillas: true
            };
        }

        if (caloriasConsumidas === 0 && !entrenoHoy) {
            const saludo = this.tieneNombrePersonalizado()
                ? `¡Hola! Soy ${this.nombre}, ¿empezamos el día?`
                : "¡Aún no tengo nombre! Ponme uno en Mascota 🐾";
            return {
                ...nivelInfo,
                animo: "esperando",
                mensaje: saludo,
                ojosScaleY: "1",
                mejillas: false
            };
        }

        return {
            ...nivelInfo,
            animo: "bien",
            mensaje: "Vamos súper bien hoy, paso a paso 🐾",
            ojosScaleY: "1",
            mejillas: false
        };
    }

    static desdeJSON(data) {
        if (!data) return new Mascota();
        return new Mascota(data);
    }
}