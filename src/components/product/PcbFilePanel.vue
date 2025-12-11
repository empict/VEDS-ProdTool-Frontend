<template>
  <section class="card">
    <h3>Product PCB file</h3>

    <div class="row">
      <input class="input" v-model="fileName" placeholder="Select a PCB file…" readonly />
      <button class="btn" @click="pick">Open</button>
      <input ref="fileEl" type="file" accept=".csv,.xlsx,.xls,.json" class="hidden" @change="onPick" />
    </div>

    <label class="check">
      <input type="checkbox" v-model="skipOutline" />
      <span>Skip load of Assembly outline</span>
    </label>
    <label class="check">
      <input type="checkbox" v-model="extractFiducials" />
      <span>Extract fiducials from parts</span>
    </label>

    <div class="row">
      <button class="btn ghost" @click="$emit('export-picklist')">Export picklist</button>
      <button class="btn ghost" @click="$emit('export')">Export</button>
    </div>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue'
const emit = defineEmits(['open','export','export-picklist','update:options'])
const fileEl = ref(null)
const fileName = ref('')
const skipOutline = ref(false)
const extractFiducials = ref(false)

watch([skipOutline, extractFiducials], () => {
  emit('update:options', { skipOutline: skipOutline.value, extractFiducials: extractFiducials.value })
}, { immediate: true })

function pick(){ fileEl.value?.click() }
function onPick(e){
  const file = e.target.files?.[0]
  if(!file) return
  fileName.value = file.name
  emit('open', file)
}
</script>

<style scoped>
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px}
h3{margin:0 0 10px 0;font-size:16px;font-weight:600}
.row{display:flex;gap:8px;align-items:center;margin:8px 0}
.input{flex:1;height:36px;padding:0 10px;border:1px solid #d1d5db;border-radius:8px;background:#f9fafb}
.btn{height:36px;padding:0 12px;border-radius:8px;border:1px solid #e5e7eb;background:#fff;cursor:pointer}
.btn.ghost{background:#f9fafb}
.check{display:flex;gap:8px;align-items:center;margin:6px 0}
.hidden{display:none}
</style>
