// src/stores/partsStore.js
import { defineStore } from "pinia";

function normalizeId(v) {
    if (v == null) return null;
    const s = String(v).trim();
    return s ? s : null;
}

function getOdooIdFromItem(item) {
    if (!item) return null;
    return (
        item.code ??
        item.default_code ??
        item.id ??
        item.navNumber ??
        item.NAVNumber ??
        null
    );
}

function normalizeText(v) {
    if (v == null) return "";
    return String(v).trim();
}

function normalizeOdooItem(item) {
    if (!item) return null;

    const id = normalizeId(getOdooIdFromItem(item));
    if (!id) return null;

    const name =
        normalizeText(item.name) ||
        normalizeText(item.NAVName) ||
        String(id);

    const description = normalizeText(
        item.description ??
        item.x_studio_extra_omschrijving ??
        item.extra_description ??
        item.NAVDescription ??
        ""
    );

    const price =
        item.price ??
        item.list_price ??
        item.lst_price ??
        item.lstPrice ??
        item.listPrice ??
        null;

    const stock =
        item.stock ??
        item.qty_available ??
        item.qtyAvailable ??
        null;

    return {
        id,
        code: normalizeId(item.code ?? item.default_code ?? id) ?? id,
        name,
        description,
        price,
        stock,
    };
}

/**
 * ✅ Smart merge:
 * - behoud "goede" naam (name != id) als die al bestaat
 * - overschrijf description niet met leeg
 * - price/stock alleen aanvullen als leeg
 */
function mergeOdoo(prev, incoming) {
    const prevName = normalizeText(prev?.name);
    const incName = normalizeText(incoming?.name);

    const prevHasGoodName = prevName && prevName !== String(prev?.id);
    const incHasGoodName = incName && incName !== String(incoming?.id);

    const name = prevHasGoodName
        ? prevName
        : (incHasGoodName ? incName : (prevName || incName || String(incoming?.id)));

    const prevDesc = normalizeText(prev?.description);
    const incDesc = normalizeText(incoming?.description);

    return {
        ...prev,
        ...incoming,

        // ✅ bewaak de naam
        name,

        // ✅ description alleen overschrijven als incoming niet leeg is
        description: incDesc ? incDesc : prevDesc,

        // ✅ price/stock: alleen vullen als nog leeg/null
        price: prev?.price ?? incoming?.price ?? null,
        stock: prev?.stock ?? incoming?.stock ?? null,
    };
}

export const usePartsStore = defineStore("partsStore", {
    state: () => ({
        // ODB/PartsTable
        file: null,
        pickedLayers: [],
        rows: [],
        pdfUrl: "",

        // DB-config table
        dbRows: [],

        // selectie
        selectedDbPart: null,

        // ✅ per GenericID meerdere links
        linkedOdooByGenericId: {},     // { [gid]: [ {id,code,name,description,price,stock}, ... ] }
        selectedOdooIdByGenericId: {}, // { [gid]: "31640" }

        // debug
        _debugExposed: false,
    }),

    actions: {
        /* -------------------- basic setters -------------------- */
        setFile(f) { this.file = f ?? null; },
        setPickedLayers(val) { this.pickedLayers = Array.isArray(val) ? val : []; },
        setRows(val) { this.rows = Array.isArray(val) ? val : []; },
        setPdfUrl(val) { this.pdfUrl = val ?? ""; },
        setDbRows(val) { this.dbRows = Array.isArray(val) ? val : []; },
        setSelectedDbPart(row) { this.selectedDbPart = row ?? null; },

        /* -------------------- reset -------------------- */
        resetAll() {
            this.file = null;
            this.pickedLayers = [];
            this.rows = [];
            this.pdfUrl = "";
            this.dbRows = [];
            this.selectedDbPart = null;
            // mappings laat je meestal staan
        },

        /* -------------------- linked list per GenericID -------------------- */
        getLinkedOdooForGenericId(genericId) {
            const gid = normalizeId(genericId);
            if (!gid) return [];
            const arr = this.linkedOdooByGenericId[gid];
            return Array.isArray(arr) ? arr : [];
        },

        setLinkedOdooForGenericId(genericId, list) {
            const gid = normalizeId(genericId);
            if (!gid) return;
            this.linkedOdooByGenericId[gid] = Array.isArray(list) ? list : [];
        },

        hasLinkedOdooForGenericId(genericId, odooId) {
            const gid = normalizeId(genericId);
            const id = normalizeId(odooId);
            if (!gid || !id) return false;
            return this.getLinkedOdooForGenericId(gid).some(p => String(p.id) === String(id));
        },

        addLinkedOdooForGenericId(genericId, item) {
            const gid = normalizeId(genericId);
            if (!gid || !item) return null;

            const normalized = normalizeOdooItem(item);
            if (!normalized) return null;

            const current = this.getLinkedOdooForGenericId(gid);
            const idx = current.findIndex((p) => String(p.id) === String(normalized.id));

            let next;
            if (idx >= 0) {
                // ✅ SMART MERGE: verrijk bestaande stub (bv. 1640) met echte Odoo data
                next = [...current];
                next[idx] = mergeOdoo(next[idx], normalized);
            } else {
                next = [...current, normalized];
            }

            this.linkedOdooByGenericId[gid] = next;

            // ✅ als er nog niks geselecteerd is: selecteer eerste of (nieuwe) id
            if (!this.selectedOdooIdByGenericId[gid]) {
                this.selectedOdooIdByGenericId[gid] = normalized.id;
            }

            return normalized;
        },

        removeLinkedOdooForGenericId(genericId, odooId) {
            const gid = normalizeId(genericId);
            const id = normalizeId(odooId);
            if (!gid || !id) return;

            const next = this.getLinkedOdooForGenericId(gid).filter(
                (p) => String(p.id) !== String(id)
            );
            this.linkedOdooByGenericId[gid] = next;

            if (String(this.selectedOdooIdByGenericId[gid]) === String(id)) {
                this.selectedOdooIdByGenericId[gid] = next[0]?.id ?? null;
            }
        },

        getSelectedOdooId(genericId) {
            const gid = normalizeId(genericId);
            if (!gid) return null;
            return normalizeId(this.selectedOdooIdByGenericId[gid]);
        },

        setSelectedOdooId(genericId, odooId) {
            const gid = normalizeId(genericId);
            const id = normalizeId(odooId);
            if (!gid) return;

            // ✅ alleen selecteren als id in lijst zit (anders dropdown bugs)
            if (id && !this.hasLinkedOdooForGenericId(gid, id)) return;

            this.selectedOdooIdByGenericId[gid] = id;
        },

        /* -------------------- debug -------------------- */
        exposeToWindow() {
            if (this._debugExposed) return;
            window.__partsStore = this;
            this._debugExposed = true;
        },
    },
});