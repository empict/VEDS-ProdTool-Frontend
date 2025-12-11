<template>
  <section class="card">
    <header class="card__title">Extra</header>

    <div class="table">
      <div class="thead">
        <div class="th">RefDes</div>
        <div class="th">Side</div>
        <div class="th">NOP</div>
        <div class="th">Hand</div>
        <div class="th">Skip</div>
        <div class="th">Ext</div>
      </div>

      <div class="tr" v-for="(r, i) in rowsLocal" :key="i">
        <input class="td"       v-model="rowsLocal[i].refdes" placeholder=" " />
        <input class="td"       v-model="rowsLocal[i].side"   placeholder="Top/Bottom" />
        <input class="td td-sm" v-model="rowsLocal[i].nop"    placeholder="0" />
        <input class="td td-sm" v-model="rowsLocal[i].hand"   placeholder="Yes/No" />
        <input class="td td-sm" v-model="rowsLocal[i].skip"   placeholder="Yes/No" />
        <input class="td"       v-model="rowsLocal[i].ext"    placeholder=" " />
      </div>
    </div>
  </section>
</template>

<script setup>
import { reactive, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  emptyRows: { type: Number, default: 5 },
})
const emit = defineEmits(['update:modelValue'])

const rowsLocal = reactive([])

function normalize(source) {
  return {
    refdes: source?.refdes ?? '',
    side: source?.side ?? '',
    nop: source?.nop ?? '',
    hand: source?.hand ?? '',
    skip: source?.skip ?? '',
    ext: source?.ext ?? '',
  }
}

watch(
    () => props.modelValue,
    (val) => {
      rowsLocal.length = 0
      const base = val?.length ? val : Array.from({ length: props.emptyRows }, () => ({}))
      base.forEach(r => rowsLocal.push(normalize(r)))
    },
    { immediate: true, deep: true }
)

watch(rowsLocal, (val) => {
  // Alleen teruggeven als de ouder data bijhoudt (optioneel gedrag)
  if (props.modelValue?.length) emit('update:modelValue', JSON.parse(JSON.stringify(val)))
}, { deep: true })
</script>

<style scoped>
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px;box-shadow:0 1px 4px rgba(0,0,0,.06)}
.card__title{font-weight:600;margin-bottom:10px}

.table{width:100%;overflow-x:auto}
.thead,.tr{
  display:grid;
  grid-template-columns: 240px 1fr 80px 90px 90px 160px;
  column-gap:8px; align-items:center;
}
.thead{background:#f3f4f6;border:1px solid #e5e7eb;border-radius:8px;padding:8px;font-weight:600}
.tr{padding:8px 0;border-bottom:1px solid #f2f3f5}

.td{
  height:34px; padding:0 8px; border:1px solid #d1d5db; border-radius:8px; background:#fafafa;
}
.td:focus{outline:none;border-color:#2563eb;background:#fff;box-shadow:0 0 0 3px rgba(37,99,235,.15)}
.td-sm{width:100%}

@media (max-width: 1100px){
  .thead,.tr{ grid-template-columns: 200px 1fr 70px 80px 80px 140px; }
}
</style>