<template>
  <section class="card">
    <header class="title">ODOO Productie stuklijst</header>

    <div class="row">
      <label class="lbl">Configuration title:</label>
      <input class="input" v-model="local.title" placeholder="e.g. Assembly A" />
      <button class="btn" @click="$emit('write', { title: local.title, project: local.project })">Write</button>
    </div>

    <div class="row">
      <label class="lbl">Project number:</label>
      <input class="input" v-model="local.project" placeholder="e.g. 2025-001" />
      <div></div>
    </div>
  </section>
</template>

<script setup>
import { reactive, watch } from 'vue'
const props = defineProps({
  modelValue: { type: Object, default: () => ({ title:'', project:'' }) }
})
const emit = defineEmits(['update:modelValue','write'])
const local = reactive({ ...props.modelValue })
watch(() => props.modelValue, v => Object.assign(local, v || {}), { deep:true })
watch(local, v => emit('update:modelValue', { ...v }), { deep:true })
</script>

<style scoped>
.card{ background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px;display:flex;flex-direction:column;gap:12px }
.title{ font-weight:700 }
.row{ display:grid; grid-template-columns: 1fr 2fr auto; gap:12px; align-items:center }
.lbl{ font-weight:600 }
.input{ height:36px; padding:0 10px; border:1px solid #d1d5db; border-radius:8px; background:#f9fafb; min-width:0 }
.btn{ height:36px; padding:0 14px; border:1px solid #111827; border-radius:8px; background:#111827; color:#fff; cursor:pointer }
</style>
