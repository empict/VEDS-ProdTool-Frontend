<template>
  <section class="card">
    <div class="opts">
      <label class="opt">
        <input type="checkbox" v-model="local.showSkipped" />
        <span>Show skipped parts</span>
      </label>
      <label class="opt">
        <input type="checkbox" v-model="local.overwrite" />
        <span>Always overwrite files</span>
      </label>
      <label class="opt">
        <input type="checkbox" v-model="local.preview" />
        <span>Preview documents</span>
      </label>
    </div>
  </section>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Object, default: () => ({ showSkipped:false, overwrite:false, preview:false }) }
})
const emit = defineEmits(['update:modelValue'])

const local = reactive({ ...props.modelValue })
watch(() => props.modelValue, v => Object.assign(local, v || {}), { deep:true })
watch(local, v => emit('update:modelValue', { ...v }), { deep:true })
</script>

<style scoped>
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px}
.opts{display:grid;grid-template-columns:1fr;gap:8px}
.opt{display:flex;align-items:center;gap:10px}
@media (min-width:900px){ .opts{ grid-template-columns:1fr; } }
</style>