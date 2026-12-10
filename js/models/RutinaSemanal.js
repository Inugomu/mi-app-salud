export class RutinaSemanal {
    constructor(metaDiasSemana = 4, diasEntrenados = [], ejercicios = null) {
        this.metaDiasSemana = Number(metaDiasSemana);
        this.diasEntrenados = Array.isArray(diasEntrenados) ? diasEntrenados : [];
        this.ejercicios = ejercicios || [
            {
                id: 'ej1',
                nombre: 'Sentadillas libres o con peso',
                descripcion: '4 series x 12 repeticiones · Baja controlado',
                urlYoutube: '',
                completado: false
            },
            {
                id: 'ej2',
                nombre: 'Flexiones de brazos',
                descripcion: '3 series x 10 repeticiones',
                urlYoutube: '',
                completado: false
            },
            {
                id: 'ej3',
                nombre: 'Plancha abdominal (45 seg)',
                descripcion: '3 series · Mantén el abdomen firme',
                urlYoutube: '',
                completado: false
            },
            {
                id: 'ej4',
                nombre: 'Zancadas alternas',
                descripcion: '3 series x 10 por pierna',
                urlYoutube: '',
                completado: false
            }
        ];
    }

    formatearFecha(fecha) {
        const y = fecha.getFullYear();
        const m = String(fecha.getMonth() + 1).padStart(2, '0');
        const d = String(fecha.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    obtenerSemanaActual() {
        const hoy = new Date();
        const diaSemana = hoy.getDay();
        const diffALunes = diaSemana === 0 ? -6 : 1 - diaSemana;

        const lunes = new Date(hoy);
        lunes.setDate(hoy.getDate() + diffALunes);

        const nombresDias = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
        const hoyISO = this.formatearFecha(hoy);
        const semana = [];

        for (let i = 0; i < 7; i++) {
            const fecha = new Date(lunes);
            fecha.setDate(lunes.getDate() + i);
            const iso = this.formatearFecha(fecha);

            semana.push({
                nombre: nombresDias[i],
                numeroDia: fecha.getDate(),
                fechaISO: iso,
                esHoy: iso === hoyISO,
                entrenado: this.diasEntrenados.includes(iso)
            });
        }
        return semana;
    }

    toggleDia(fechaISO) {
        const indice = this.diasEntrenados.indexOf(fechaISO);
        if (indice > -1) {
            this.diasEntrenados.splice(indice, 1);
        } else {
            this.diasEntrenados.push(fechaISO);
        }
    }

    obtenerProgresoSemanal() {
        const semana = this.obtenerSemanaActual();
        const cumplidos = semana.filter(d => d.entrenado).length;
        return {
            semana,
            cumplidos,
            meta: this.metaDiasSemana
        };
    }

    normalizarUrl(url) {
        const limpio = String(url || '').trim();
        if (!limpio) return '';
        if (/^https?:\/\//i.test(limpio)) return limpio;
        return `https://${limpio}`;
    }

    agregarEjercicio(nombre, descripcion = '', urlYoutube = '') {
        this.ejercicios.push({
            id: 'ej_' + Date.now(),
            nombre: nombre.trim(),
            descripcion: String(descripcion || '').trim(),
            urlYoutube: this.normalizarUrl(urlYoutube),
            completado: false
        });
    }

    toggleEjercicio(id) {
        const ej = this.ejercicios.find(e => e.id === id);
        if (ej) ej.completado = !ej.completado;
    }

    eliminarEjercicio(id) {
        this.ejercicios = this.ejercicios.filter(e => e.id !== id);
    }

    reiniciarChecklist() {
        this.ejercicios.forEach(e => { e.completado = false; });
    }

    static desdeJSON(data) {
        if (!data) return new RutinaSemanal();
        const ejerciciosCompatibles = Array.isArray(data.ejercicios)
            ? data.ejercicios.map(e => ({
                id: e.id,
                nombre: e.nombre,
                descripcion: e.descripcion || '',
                urlYoutube: e.urlYoutube || '',
                completado: Boolean(e.completado)
            }))
            : null;

        return new RutinaSemanal(
            data.metaDiasSemana || 4,
            data.diasEntrenados || [],
            ejerciciosCompatibles
        );
    }
}