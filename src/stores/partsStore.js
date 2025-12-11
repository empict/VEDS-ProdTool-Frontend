import { defineStore } from 'pinia';

export const usePartsStore = defineStore('partsStore', {
    state: () => ({
        rows: [],       // opgeslagen parts table rows
        pdfUrl: '',     // pdf data
        file: null,     // gekozen designODB file
        pickedLayers: [] // geselecteerde Top/Bottom/Other
    }),

    actions: {
        setRows(newRows) {
            this.rows = newRows;
        },
        setPdfUrl(url) {
            this.pdfUrl = url;
        },
        setFile(f) {
            this.file = f;
        },
        setPickedLayers(layers) {
            this.pickedLayers = layers;
        },
        resetAll() {
            this.rows = [];
            this.pdfUrl = '';
            this.file = null;
            this.pickedLayers = [];
        }
    }
});
