<template>
  <section class="wrap">
    <div class="table">
      <!-- header -->
      <div class="thead">
        <div>Part Name</div>
        <div>Cell Name</div>
        <div>Description</div>
        <div>Pins</div>
      </div>

      <!-- rows -->
      <div
          class="tr"
          v-for="(r, i) in displayRows"
          :key="i"
      >
        <div class="td">{{ r.partName ?? '' }}</div>
        <div class="td">{{ r.cellName ?? '' }}</div>
        <div class="td">{{ r.description ?? '' }}</div>
        <div class="td td-center">{{ r.pins ?? '' }}</div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rows: { type: Array, default: () => [] },
  emptyRows: { type: Number, default: 8 },
})

const displayRows = computed(() => {
  if (props.rows?.length) return props.rows
  // toon lege rijen totdat DB gevuld is
  return Array.from({ length: props.emptyRows }, () => ({}))
})
</script>

<style scoped>
.wrap{
  border: 2px solid #3b82f6;    /* blauwe rand zoals je schets */
  border-radius: 6px;
  background: #fff;
}
.table{ width: 100%; }
.thead, .tr{
  display: grid;
  /* fluid, krimpt zonder horizontale scrollbar */
  grid-template-columns:
    minmax(160px, 1.2fr)
    minmax(160px, 1.2fr)
    minmax(220px, 1.8fr)
    minmax(60px, .5fr);
}
.thead{
  font-weight: 700;
  background: #f3f4f6;
  border-bottom: 1px solid #e5e7eb;
}
.thead > div, .td{
  padding: 12px 14px;
  box-sizing: border-box;
}
.tr{
  border-bottom: 1px solid #e5e7eb;
  min-height: 46px;
  align-items: center;
}
.td-center{ text-align: center; }
</style>
