<template>
  <div class="page-wrap">
    <!-- 1) Product Data -->
    <ProductDataPanel v-model="store.product" @import-bom="onImportBom" />

    <!-- 2) Vier panelen -->
    <section class="grid4">
      <PcbFilePanel
          @open="onOpenPcb"
          @export="onExport"
          @export-picklist="onExportPicklist"
          @update:options="store.pcbOptions = $event"
      />

      <SaveLoadConfigPanel @save-as="onSaveAs" @load="onLoad" />

      <RefDesPanel @find="onFindRefDes" @add-mp="onAddMp" />

      <DatabaseConnectPanel @configure="goToDbConfig" />
    </section>

    <!-- 3) Parts Table -->
    <div v-if="canUseParts" class="mt-6">
      <PartsTable v-model="store.parts" :empty-rows="5" />
    </div>
    <div v-else class="mt-6 p-4 border rounded bg-yellow-50 text-yellow-800">
      Vul eerst alle verplichte productvelden in zodat de parts table zichtbaar wordt:
      <strong>Product Name</strong>,
      <strong>Product Number</strong>,
      <strong>Revision</strong>,
      <strong>Company</strong> en
      <strong>Number of PCB's</strong>.
    </div>

    <!-- 4) Extra (links) + Options/Folders/Odoo (rechts) -->
    <section class="below-grid">
      <div class="left">
        <ExtraTable v-model="store.extra" :empty-rows="5" />
      </div>

      <div class="right right-stack">
        <OptionsPanel v-model="store.settings" />
        <FoldersPanel v-model="store.folders" @browse="onBrowse" @create="onCreate" />
        <OdooBomPanel v-model="store.odoo" @write="onWriteOdoo" />
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { useProdStore } from '../stores/useProdStore'

// Components
import ProductDataPanel from '../components/product/ProductDataPanel.vue'
import PcbFilePanel from '../components/product/PcbFilePanel.vue'
import SaveLoadConfigPanel from '../components/product/SaveLoadConfigPanel.vue'
import RefDesPanel from '../components/product/RefDesPanel.vue'
import DatabaseConnectPanel from '../components/product/DatabaseConnectPanel.vue'
import PartsTable from '../components/parts/PartsTable.vue'
import ExtraTable from '../components/parts/ExtraTable.vue'
import OptionsPanel from '../components/parts/OptionsPanel.vue'
import FoldersPanel from '../components/files/FoldersPanel.vue'
import OdooBomPanel from '../components/files/OdooBomPanel.vue'

const router = useRouter()
const store = useProdStore()

// When all required fields are filled → PartsTable becomes visible
const canUseParts = computed(() => {
  const p = store.product
  return (
      p.name?.trim() &&
      p.number?.trim() &&
      p.revision?.trim() &&
      p.company?.trim() &&
      Number(p.pcbs) > 0
  )
})

function goToDbConfig() {
  router.push('/db-config')
}

function onImportBom(file) { console.log('BOM:', file?.name) }
function onOpenPcb(file) { console.log('Open PCB:', file?.name, store.pcbOptions) }
function onExport() {}
function onExportPicklist() {}
function onSaveAs() {}
function onLoad() {}
function onFindRefDes() {}
function onAddMp() {}
function onBrowse(p) {}
function onCreate(p) {}
function onWriteOdoo(p) {}
</script>

<style scoped>
.page-wrap { display:block; }

.grid4 {
  display:grid;
  grid-template-columns:1fr;
  gap:16px;
  margin-top:16px;
}
@media (min-width:1100px){
  .grid4 {
    grid-template-columns:2fr 1fr 1fr 1fr;
  }
}

.mt-6 { margin-top:24px; }

.below-grid {
  display:grid;
  grid-template-columns:minmax(420px, 520px) 1fr;
  gap:16px;
  margin-top:16px;
}
.right-stack > * + * {
  margin-top:16px;
}

@media (max-width:1100px){
  .below-grid { grid-template-columns:1fr; }
}
</style>
