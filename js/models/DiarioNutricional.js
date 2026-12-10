import { Alimento } from './Alimento.js';

export class DiarioNutricional {
    constructor(metaCalorias = 1200, metaProteina = 90, catalogo = null, registrosPorDia = {}, inventario = null) {
        this.metaCalorias = Number(metaCalorias);
        this.metaProteina = Number(metaProteina);
        this.catalogo = catalogo || this.cargarCatalogoBase();
        this.registrosPorDia = registrosPorDia;

        if (inventario && typeof inventario === 'object' && !Array.isArray(inventario)) {
            this.inventario = inventario;
        } else {
            this.inventario = {};
            this.catalogo.forEach(a => {
                this.inventario[a.id] = 2;
            });
        }
    }

    cargarCatalogoBase() {
        return [
            new Alimento('a1', 'Pechuga de pollo', '150g', 240, 45),
            new Alimento('a2', 'Huevo entero', '2 unidades', 150, 12.6),
            new Alimento('a3', 'Atún al agua', '1 lata (120g)', 130, 28),
            new Alimento('a4', 'Proteína de soja texturizada', '50g seco', 165, 25),
            new Alimento('a5', 'Carne molida magra', '150g', 280, 32),
            new Alimento('a6', 'Yogurt proteico / natural', '1 unidad (150g)', 110, 12),
            new Alimento('a7', 'Ensalada (lechuga, tomate, brócoli)', '1 plato grande', 65, 3),
            new Alimento('a8', 'Pan integral / marraqueta', '1 unidad (100g)', 245, 8)
        ];
    }

    actualizarMetas(kcal, proteina) {
        if (Number(kcal) > 0) this.metaCalorias = Number(kcal);
        if (Number(proteina) > 0) this.metaProteina = Number(proteina);
    }

    obtenerFechaHoy() {
        const hoy = new Date();
        const y = hoy.getFullYear();
        const m = String(hoy.getMonth() + 1).padStart(2, '0');
        const d = String(hoy.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    agregarAlCatalogo(nombre, porcionTexto, calorias, proteina, stockInicial = 1) {
        const id = 'food_' + Date.now();
        const nuevo = new Alimento(id, nombre, porcionTexto, calorias, proteina);
        this.catalogo.push(nuevo);
        this.inventario[id] = Math.max(0, Number(stockInicial) || 0);
        return nuevo;
    }

    obtenerStock(alimentoId) {
        return Number(this.inventario[alimentoId] || 0);
    }

    ajustarStock(alimentoId, delta) {
        const actual = this.obtenerStock(alimentoId);
        const nuevo = Math.max(0, Number((actual + delta).toFixed(2)));
        this.inventario[alimentoId] = nuevo;
        return nuevo;
    }

    eliminarDelCatalogo(alimentoId) {
        this.catalogo = this.catalogo.filter(a => a.id !== alimentoId);
        delete this.inventario[alimentoId];
    }

    registrarComidaHoy(alimentoId, cantidad = 1) {
        const hoy = this.obtenerFechaHoy();
        if (!this.registrosPorDia[hoy]) {
            this.registrosPorDia[hoy] = [];
        }

        const alimento = this.catalogo.find(a => a.id === alimentoId);
        if (!alimento) return null;

        const cantNum = Number(cantidad) || 1;
        const registro = {
            registroId: 'reg_' + Date.now() + Math.random().toString(16).slice(2, 6),
            alimentoId: alimento.id,
            cantidad: cantNum,
            nombre: alimento.nombre,
            porcion: `${cantNum} x ${alimento.porcionTexto}`,
            calorias: Math.round(alimento.calorias * cantNum),
            proteina: Number((alimento.proteina * cantNum).toFixed(1))
        };

        this.registrosPorDia[hoy].push(registro);

        if (this.obtenerStock(alimento.id) > 0) {
            this.ajustarStock(alimento.id, -cantNum);
        }

        return registro;
    }

    registrarMenuCompletoHoy(items) {
        items.forEach(item => {
            this.registrarComidaHoy(item.id, 1);
        });
    }

    eliminarComidaHoy(registroId) {
        const hoy = this.obtenerFechaHoy();
        if (!this.registrosPorDia[hoy]) return;

        const registro = this.registrosPorDia[hoy].find(r => r.registroId === registroId);
        if (registro && registro.alimentoId) {
            this.ajustarStock(registro.alimentoId, Number(registro.cantidad) || 1);
        }

        this.registrosPorDia[hoy] = this.registrosPorDia[hoy].filter(r => r.registroId !== registroId);
    }

    obtenerResumenPorFecha(fechaISO) {
        const comidas = this.registrosPorDia[fechaISO] || [];
        const caloriasConsumidas = comidas.reduce((sum, item) => sum + item.calorias, 0);
        const proteinaConsumida = Number(comidas.reduce((sum, item) => sum + item.proteina, 0).toFixed(1));

        return {
            comidas,
            caloriasConsumidas,
            caloriasRestantes: Math.max(0, this.metaCalorias - caloriasConsumidas),
            proteinaConsumida,
            proteinaRestante: Math.max(0, Number((this.metaProteina - proteinaConsumida).toFixed(1))),
            porcentajeCalorias: Math.min(100, Math.round((caloriasConsumidas / this.metaCalorias) * 100)),
            porcentajeProteina: Math.min(100, Math.round((proteinaConsumida / this.metaProteina) * 100))
        };
    }

    obtenerResumenHoy() {
        return this.obtenerResumenPorFecha(this.obtenerFechaHoy());
    }

    obtenerPromediosHistoricos() {
        const diasConRegistro = Object.keys(this.registrosPorDia).filter(
            fecha => (this.registrosPorDia[fecha] || []).length > 0
        );

        if (diasConRegistro.length === 0) {
            return { diasRegistrados: 0, promedioKcal: 0, promedioProteina: 0 };
        }

        let sumaKcal = 0;
        let sumaProt = 0;

        diasConRegistro.forEach(fecha => {
            const comidas = this.registrosPorDia[fecha];
            sumaKcal += comidas.reduce((acc, c) => acc + c.calorias, 0);
            sumaProt += comidas.reduce((acc, c) => acc + c.proteina, 0);
        });

        return {
            diasRegistrados: diasConRegistro.length,
            promedioKcal: Math.round(sumaKcal / diasConRegistro.length),
            promedioProteina: Number((sumaProt / diasConRegistro.length).toFixed(1))
        };
    }

    generarMenusConDespensa() {
        const disponibles = this.catalogo.filter(a => this.obtenerStock(a.id) > 0);
        if (disponibles.length === 0) return [];

        const resumen = this.obtenerResumenHoy();
        const kcalLimite = resumen.caloriasRestantes > 120 ? resumen.caloriasRestantes : this.metaCalorias;

        const fuertesProteina = disponibles.filter(a => a.proteina >= 12);
        const acompanamientos = disponibles.filter(a => a.proteina < 12);

        const menus = [];

        if (fuertesProteina.length > 0 && acompanamientos.length > 0) {
            for (const prot of fuertesProteina) {
                for (const acomp of acompanamientos) {
                    const kcalTotal = prot.calorias + acomp.calorias;
                    const protTotal = Number((prot.proteina + acomp.proteina).toFixed(1));

                    if (kcalTotal <= kcalLimite) {
                        menus.push({
                            titulo: `${prot.nombre} + ${acomp.nombre}`,
                            detalle: `${prot.porcionTexto} + ${acomp.porcionTexto}`,
                            kcal: kcalTotal,
                            proteina: protTotal,
                            items: [prot, acomp],
                            etiqueta: protTotal >= 25 ? 'Alto en proteína 💪' : 'Plato balanceado 🥗'
                        });
                    }
                }
            }
        }

        if (menus.length < 3) {
            for (const item of disponibles) {
                if (item.calorias <= kcalLimite && !menus.some(m => m.items.length === 1 && m.items[0].id === item.id)) {
                    menus.push({
                        titulo: item.nombre,
                        detalle: `Stock: ${this.obtenerStock(item.id)} · ${item.porcionTexto}`,
                        kcal: item.calorias,
                        proteina: item.proteina,
                        items: [item],
                        etiqueta: item.calorias <= 180 ? 'Colación / Once ligera 🍵' : 'Opción rápida ⚡'
                    });
                }
            }
        }

        return menus
            .sort((a, b) => b.proteina - a.proteina)
            .slice(0, 4);
    }

    static desdeJSON(data) {
        if (!data) return new DiarioNutricional();
        const catalogoReconstruido = (data.catalogo || []).map(
            a => new Alimento(a.id, a.nombre, a.porcionTexto, a.calorias, a.proteina)
        );
        return new DiarioNutricional(
            data.metaCalorias || 1200,
            data.metaProteina || 90,
            catalogoReconstruido.length ? catalogoReconstruido : null,
            data.registrosPorDia || {},
            data.inventario || null
        );
    }
}