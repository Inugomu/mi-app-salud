import { Alimento } from './Alimento.js';

export class DiarioNutricional {
    constructor(metaCalorias = 1200, metaProteina = 90, catalogo = null, registrosPorDia = {}) {
        this.metaCalorias = Number(metaCalorias);
        this.metaProteina = Number(metaProteina);
        this.catalogo = catalogo || this.obtenerCatalogoInicial();
        this.registrosPorDia = registrosPorDia;
    }

    obtenerFechaHoy() {
        const hoy = new Date();
        const year = hoy.getFullYear();
        const month = String(hoy.getMonth() + 1).padStart(2, '0');
        const day = String(hoy.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    obtenerCatalogoInicial() {
        return [
            new Alimento(null, "Pechuga de pollo cocida", "100g", 165, 31),
            new Alimento(null, "Arroz blanco cocido", "130g", 170, 3.5),
            new Alimento(null, "Huevo entero", "1 unidad", 75, 6.3),
            new Alimento(null, "Atún en agua (drenado)", "1 lata chica (100g)", 110, 24),
            new Alimento(null, "Ensalada verde con tomate", "1 plato", 45, 1.5)
        ];
    }

    agregarAlCatalogo(nombre, porcionTexto, calorias, proteina) {
        const nuevo = new Alimento(null, nombre, porcionTexto, calorias, proteina);
        this.catalogo.push(nuevo);
        return nuevo;
    }

    eliminarDelCatalogo(id) {
        this.catalogo = this.catalogo.filter(item => item.id !== id);
    }

    registrarComidaHoy(alimentoId, cantidad = 1) {
        const alimento = this.catalogo.find(a => a.id === alimentoId);
        if (!alimento) return;

        const fecha = this.obtenerFechaHoy();
        if (!this.registrosPorDia[fecha]) {
            this.registrosPorDia[fecha] = [];
        }

        this.registrosPorDia[fecha].push({
            registroId: crypto.randomUUID(),
            nombre: alimento.nombre,
            porcion: `${cantidad} x ${alimento.porcionTexto}`,
            calorias: Math.round(alimento.calorias * cantidad),
            proteina: Number((alimento.proteina * cantidad).toFixed(1))
        });
    }

    eliminarComidaHoy(registroId) {
        const fecha = this.obtenerFechaHoy();
        if (!this.registrosPorDia[fecha]) return;
        this.registrosPorDia[fecha] = this.registrosPorDia[fecha].filter(r => r.registroId !== registroId);
    }

    obtenerResumenHoy() {
        const fecha = this.obtenerFechaHoy();
        const comidas = this.registrosPorDia[fecha] || [];

        const caloriasConsumidas = comidas.reduce((acc, item) => acc + item.calorias, 0);
        const proteinaConsumida = Number(comidas.reduce((acc, item) => acc + item.proteina, 0).toFixed(1));

        return {
            comidas,
            caloriasConsumidas,
            caloriasRestantes: Math.max(0, this.metaCalorias - caloriasConsumidas),
            porcentajeCalorias: Math.min(100, Math.round((caloriasConsumidas / this.metaCalorias) * 100)),
            proteinaConsumida,
            porcentajeProteina: Math.min(100, Math.round((proteinaConsumida / this.metaProteina) * 100))
        };
    }

    static desdeJSON(data) {
        if (!data) return new DiarioNutricional();
        const catalogo = (data.catalogo || []).map(item => Alimento.desdeJSON(item));
        return new DiarioNutricional(
            data.metaCalorias || 1200,
            data.metaProteina || 90,
            catalogo.length ? catalogo : null,
            data.registrosPorDia || {}
        );
    }
}