export class PerfilObjetivo {
    constructor(data = {}) {
        this.tipoObjetivo = data.tipoObjetivo || 'Pérdida de grasa';
        this.pesoInicial = Number(data.pesoInicial) || 60;
        this.pesoActual = Number(data.pesoActual) || 60;
        this.pesoMeta = Number(data.pesoMeta) || 50;
        this.estaturaCm = Number(data.estaturaCm) || 162;
        this.edad = Number(data.edad) || 20;
        this.actividad = Number(data.actividad) || 1.375; // Ligera/Moderada
        this.cinturaCm = Number(data.cinturaCm) || 78;
        this.pechoCm = Number(data.pechoCm) || 90;
        this.registros = Array.isArray(data.registros) ? data.registros : [];
    }

    calcularIMC(pesoKg) {
        const alturaM = this.estaturaCm / 100;
        if (!alturaM || alturaM <= 0) return 0;
        return Number((pesoKg / (alturaM * alturaM)).toFixed(1));
    }

    obtenerCategoriaIMC(imc) {
        if (imc < 18.5) return 'Bajo peso';
        if (imc < 25) return 'Peso saludable';
        if (imc < 30) return 'Sobrepeso';
        return 'Obesidad';
    }

    obtenerEstadisticasObjetivo() {
        const imcActual = this.calcularIMC(this.pesoActual);
        const imcMeta = this.calcularIMC(this.pesoMeta);

        const totalABajar = Math.max(0, Number((this.pesoInicial - this.pesoMeta).toFixed(1)));
        const bajadoHastaAhora = Math.max(0, Number((this.pesoInicial - this.pesoActual).toFixed(1)));
        const faltante = Math.max(0, Number((this.pesoActual - this.pesoMeta).toFixed(1)));

        let porcentajeProgreso = 0;
        if (totalABajar > 0) {
            porcentajeProgreso = Math.min(100, Math.max(0, Math.round((bajadoHastaAhora / totalABajar) * 100)));
        } else if (this.pesoActual <= this.pesoMeta) {
            porcentajeProgreso = 100;
        }

        // Cálculo TMB Mifflin-St Jeor (femenino) + ajuste según objetivo
        const tmb = (10 * this.pesoActual) + (6.25 * this.estaturaCm) - (5 * this.edad) - 161;
        const mantenimiento = Math.round(tmb * this.actividad);

        let kcalSugeridas = mantenimiento;
        if (this.tipoObjetivo === 'Pérdida de grasa') {
            kcalSugeridas = Math.max(1150, mantenimiento - 400);
        } else if (this.tipoObjetivo === 'Recomposición corporal') {
            kcalSugeridas = Math.max(1200, mantenimiento - 200);
        } else if (this.tipoObjetivo === 'Aumento muscular') {
            kcalSugeridas = mantenimiento + 250;
        }

        const proteinaSugerida = Math.round(this.pesoActual * 1.6);

        return {
            imcActual,
            categoriaActual: this.obtenerCategoriaIMC(imcActual),
            imcMeta,
            categoriaMeta: this.obtenerCategoriaIMC(imcMeta),
            totalABajar,
            bajadoHastaAhora,
            faltante,
            porcentajeProgreso,
            kcalSugeridas,
            proteinaSugerida
        };
    }

    actualizarConfiguracion({ tipoObjetivo, pesoInicial, pesoActual, pesoMeta, estaturaCm, edad, actividad, cinturaCm, pechoCm }) {
        this.tipoObjetivo = tipoObjetivo || this.tipoObjetivo;
        this.pesoInicial = Number(pesoInicial) || this.pesoInicial;
        this.pesoActual = Number(pesoActual) || this.pesoActual;
        this.pesoMeta = Number(pesoMeta) || this.pesoMeta;
        this.estaturaCm = Number(estaturaCm) || this.estaturaCm;
        this.edad = Number(edad) || this.edad;
        this.actividad = Number(actividad) || this.actividad;
        this.cinturaCm = Number(cinturaCm) || this.cinturaCm;
        this.pechoCm = Number(pechoCm) || this.pechoCm;
    }

    registrarAvance({ peso, cintura, pecho, nota, fotoBase64 }) {
        const hoy = new Date();
        const fechaTexto = hoy.toLocaleDateString('es-CL', { day: 'numeric', month: 'short', year: 'numeric' });

        if (peso) this.pesoActual = Number(peso);
        if (cintura) this.cinturaCm = Number(cintura);
        if (pecho) this.pechoCm = Number(pecho);

        const nuevoRegistro = {
            id: 'prog_' + Date.now(),
            fechaTexto,
            peso: this.pesoActual,
            cintura: this.cinturaCm,
            pecho: this.pechoCm,
            imc: this.calcularIMC(this.pesoActual),
            nota: (nota || '').trim(),
            foto: fotoBase64 || null
        };

        this.registros.unshift(nuevoRegistro);
        return nuevoRegistro;
    }

    eliminarRegistro(id) {
        this.registros = this.registros.filter(r => r.id !== id);
    }

    static desdeJSON(data) {
        return new PerfilObjetivo(data || {});
    }
}