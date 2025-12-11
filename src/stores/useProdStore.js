import { defineStore } from 'pinia'

export const useProdStore = defineStore('prod', {
    state: () => ({
        product: { name:'', number:'', revision:'01', company:'', pcbs:1, designer:'David', status:'Draft' },

        pcbOptions: { skipOutline:false, extractFiducials:false },

        parts: [],       // <-- blijft voortaan bestaan bij navigatie
        extra: [],

        settings: { showSkipped:false, overwrite:false, preview:false },

        folders: { pd:'', assembly:'', design:'' },

        odoo: { title:'', project:'' }
    }),

    actions: {
        setParts(rows) {
            this.parts = rows
        },
        resetParts() {
            this.parts = []
        }
    }
})
