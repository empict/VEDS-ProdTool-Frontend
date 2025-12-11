<template>
  <section class="connect-card">
    <div class="grid">

      <!-- LEFT: gekoppelde Odoo parts -->
      <div class="panel">
        <div class="panel-head">
          <h3>Connect to ODOO part</h3>

          <label class="inline">
            <input type="checkbox" v-model="productSpecific" />
            <span>Product specific</span>
          </label>
        </div>

        <div class="table">
          <div class="thead left">
            <div>ODOO name</div>
            <div>ODOO part</div>
            <div>Price</div>
            <div>Stock</div>
            <div>Default</div>
          </div>

          <div
              v-for="(p, i) in linked"
              :key="p.id || p.code || i"
              class="tr left"
              :class="{ selected: selectedLeft === i }"
              @click="selectedLeft = i"
          >
            <div class="td">{{ p.name }}</div>
            <div class="td mono">{{ p.code ?? p.id }}</div>
            <div class="td td-center">{{ fmtPrice(p.price) }}</div>
            <div class="td td-center">{{ p.stock }}</div>
            <div class="td td-center">
              <input
                  type="radio"
                  name="defaultPart"
                  :checked="p.isDefault === true"
                  @change="setDefault(i)"
              />
            </div>
          </div>

          <div v-if="!linked.length" class="empty">
            No linked ODOO parts yet.
          </div>
        </div>
      </div>

      <!-- MIDDEN: pijlen -->
      <div class="arrows">
        <button class="btn" :disabled="selectedRight === null" @click="addSelected">←</button>
        <button class="btn" :disabled="selectedLeft === null" @click="removeSelected">→</button>
      </div>

      <!-- RIGHT: search + results -->
      <div class="panel">
        <div class="panel-head right">
          <div class="find">
            <input
                class="input"
                v-model="q"
                placeholder="Search ODOO…"
                @keyup.enter="doSearch"
            />
            <button class="btn" @click="doSearch">Find</button>
          </div>

          <label class="inline">
            <input type="checkbox" v-model="includeDesc" />
            <span>Include description</span>
          </label>
        </div>

        <div class="table">
          <div class="thead right">
            <div>ODOO NR</div>
            <div>ODOO Name</div>
            <div>ODOO Description</div>
          </div>

          <div
              v-for="(r, i) in results"
              :key="r.id || r.code || i"
              class="tr right"
              :class="{ selected: selectedRight === i }"
              @click="selectedRight = i"
              @dblclick="addSelected"
          >
            <div class="td mono">{{ r.code ?? r.id }}</div>
            <div class="td">{{ r.name }}</div>
            <div class="td">{{ r.description }}</div>
          </div>

          <div v-if="!results.length" class="empty">
            No results.
          </div>
        </div>
      </div>

    </div>
  </section>
</template>

<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  modelValue: { type: Array, default: () => [] },
  allParts:   { type: Array, default: () => [] }
})

const emit = defineEmits(['update:modelValue', 'search'])

/* LINKED LIST (links) */
const linked = ref([...props.modelValue])

// als parent modelValue verandert -> linked updaten
watch(
    () => props.modelValue,
    v => { linked.value = [...(v || [])] }
)

// let op: GEEN deep watch hier, anders krijg je recursive updates
watch(
    linked,
    v => emit('update:modelValue', v),
    { deep: false }
)

/* UI STATE */
const selectedLeft  = ref(null)
const selectedRight = ref(null)

const q             = ref('')
const includeDesc   = ref(false)
const productSpecific = ref(false)

/* SEARCH RESULTS (rechts) */
const results = ref([])

// elke keer dat parent nieuwe allParts geeft -> results updaten
watch(
    () => props.allParts,
    (newVal) => {
      results.value = [...(newVal || [])]
      selectedRight.value = results.value.length ? 0 : null
    },
    { deep: true }
)

/* SEARCH KNOP */
function doSearch() {
  emit('search', {
    query: q.value,
    includeDesc: includeDesc.value,
    productSpecific: productSpecific.value
  })
}

/* ← knop: resultaat toevoegen aan linked lijst */
function addSelected() {
  if (selectedRight.value === null) return
  const item = results.value[selectedRight.value]
  if (!item) return

  // voorkom dubbele entries op id
  if (!linked.value.some(p => p.id === item.id)) {
    linked.value.push({
      id: item.id,
      code: item.code,
      name: item.name,
      description: item.description,
      price: item.price,   // ✅ prijs meenemen
      stock: item.stock,   // ✅ stock meenemen
      isDefault: linked.value.length === 0
    })
  }
}

/* → knop: gekoppelde entry verwijderen */
function removeSelected() {
  if (selectedLeft.value === null) return
  linked.value.splice(selectedLeft.value, 1)
  selectedLeft.value = null
}

/* default radio */
function setDefault(i) {
  linked.value = linked.value.map((p, idx) => ({
    ...p,
    isDefault: idx === i
  }))
}

/* prijs formatter */
function fmtPrice(v) {
  if (v == null || v === '') return ''
  const n = Number(v)
  return Number.isNaN(n) ? v : n.toFixed(2)
}
</script>

<style scoped>
/* exact jouw originele styling */
.connect-card { background:#fff; border:1px solid #e5e7eb; border-radius:12px; padding:14px; }
.grid { display:grid; grid-template-columns: 1fr 56px 1fr; gap:14px; align-items: stretch; }

.panel { display:flex; flex-direction:column; gap:10px; }
.panel-head { display:flex; align-items:center; justify-content:space-between; gap:12px; }
.panel-head h3 { margin:0; font-size:18px; font-weight:700; }

.inline { display:inline-flex; align-items:center; gap:8px; font-weight:500; }

.find { display:flex; gap:8px; align-items:center; }
.input { height:36px; padding:0 10px; border:1px solid #d1d5db; border-radius:8px; background:#f9fafb; min-width:0; }
.btn { height:36px; padding:0 12px; border:1px solid #e5e7eb; border-radius:8px; background:#fff; cursor:pointer; }
.btn:disabled{ opacity:.5; cursor:not-allowed; }

.arrows { display:flex; flex-direction:column; gap:10px; align-items:center; justify-content:center; }
.arrows .btn { width:42px; height:36px; }

.table { border:1px solid #e5e7eb; border-radius:8px; overflow:hidden; background:#f9fafb; }
.thead, .tr { display:grid; grid-template-columns: subgrid; }
.left  { grid-template-columns: 1.2fr 1fr .7fr .7fr .7fr; }
.right { grid-template-columns: .9fr 1.1fr 1.6fr; }

.thead { background:#f3f4f6; font-weight:700; }
.thead > div, .td { padding:10px 12px; }
.tr { background:#fff; border-top:1px solid #eef0f2; cursor:pointer; }
.tr.selected { background:#eef2ff; }

.td-center { text-align:center; }
.mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Liberation Mono", "Courier New", monospace; }

.empty { padding:14px; color:#6b7280; background:#fff; }

@media (max-width:1100px){
  .grid { grid-template-columns: 1fr; }
  .arrows { flex-direction:row; justify-content:flex-start; }
}
</style>
