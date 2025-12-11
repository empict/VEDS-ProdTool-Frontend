<template>
  <section class="card">
    <FolderRow
        label="PD folder"
        v-model="local.pd"
        @browse="open('pd')"
        @create="$emit('create', { type:'pd' })"
        ref="rowPd"
    />
    <FolderRow
        label="Bom Assembly folder"
        v-model="local.assembly"
        @browse="open('assembly')"
        @create="$emit('create', { type:'assembly' })"
        ref="rowAsm"
    />
    <FolderRow
        label="Bom Design Folder"
        v-model="local.design"
        @browse="open('design')"
        @create="$emit('create', { type:'design' })"
        ref="rowDes"
    />

    <!-- verborgen inputs voor map-selectie -->
    <input ref="pdEl"        type="file" webkitdirectory directory class="hidden" @change="onPick('pd',$event)" />
    <input ref="assemblyEl"  type="file" webkitdirectory directory class="hidden" @change="onPick('assembly',$event)" />
    <input ref="designEl"    type="file" webkitdirectory directory class="hidden" @change="onPick('design',$event)" />
  </section>
</template>

<script setup>
import { reactive, ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Object, default: () => ({ pd:'', assembly:'', design:'' }) }
})
const emit = defineEmits(['update:modelValue','browse','create'])

const local = reactive({ ...props.modelValue })
watch(() => props.modelValue, v => Object.assign(local, v || {}), { deep:true })
watch(local, v => emit('update:modelValue', { ...v }), { deep:true })

const pdEl = ref(null), assemblyEl = ref(null), designEl = ref(null)

function open(type){
  ({ pd:pdEl, assembly:assemblyEl, design:designEl }[type]).value?.click()
}
function onPick(type, e){
  const files = Array.from(e.target.files || [])
  // Gebruik map-naam uit het eerste bestandspad (browser geeft geen echte padrechten)
  const rel = files[0]?.webkitRelativePath || ''
  const folder = rel.split('/')[0] || ''
  local[type] = folder
  emit('browse', { type, folder, filesCount: files.length })
}
</script>

<script>
/* Subcomponent voor één rij */
export default {
  name: 'FoldersPanel',
  components: {
    FolderRow: {
      props: { label:String, modelValue:String },
      emits: ['update:modelValue', 'browse', 'create'],
      template: `
        <div class="row">
          <div class="label">{{ label }}</div>
          <input class="input" :value="modelValue" @input="$emit('update:modelValue',$event.target.value)" placeholder="Select a folder…" />
          <div class="actions">
            <button class="btn" @click="$emit('browse')">Browse</button>
            <button class="btn ghost" @click="$emit('create')">Create</button>
          </div>
        </div>
      `,
    }
  }
}
</script>

<style scoped>
.hidden{ display:none }
.card{ background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:12px;display:flex;flex-direction:column;gap:12px }
.row{ display:grid; grid-template-columns: 1fr 2fr auto; gap:12px; align-items:center }
.label{ font-weight:600 }
.input{ height:36px; padding:0 10px; border:1px solid #d1d5db; border-radius:8px; background:#f9fafb; min-width:0 }
.actions{ display:flex; gap:8px }
.btn{ height:36px; padding:0 12px; border:1px solid #e5e7eb; border-radius:8px; background:#fff; cursor:pointer }
.btn.ghost{ background:#f3f4f6 }
</style>
