<template>
  <section class="connect-card">
    <div class="grid">
      <!-- LEFT: linked parts for selected genericId -->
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
            <div>ODOO description</div>
            <div>Price</div>
            <div>Stock</div>
            <div>Default</div>
          </div>

          <div
              v-for="(p, i) in linked"
              :key="p.id || i"
              class="tr left"
              :class="{ selected: selectedLeft === i }"
              @click="selectedLeft = i"
          >
            <div class="td">{{ p.name }}</div>
            <div class="td">{{ p.description }}</div>
            <div class="td td-center">{{ fmtPrice(p.price) }}</div>
            <div class="td td-center">{{ p.stock ?? "" }}</div>
            <div class="td td-center">
              <input
                  type="radio"
                  name="defaultPart"
                  :checked="isDefault(p)"
                  @change="setDefault(p)"
              />
            </div>
          </div>

          <div v-if="!linked.length" class="empty">No linked ODOO parts yet.</div>
        </div>
      </div>

      <!-- ARROWS -->
      <div class="arrows">
        <button class="btn" :disabled="selectedRight === null" @click="addSelected">←</button>
        <button class="btn" :disabled="selectedLeft === null" @click="removeSelected">→</button>
      </div>

      <!-- RIGHT: SEARCH RESULTS -->
      <div class="panel">
        <div class="panel-head right">
          <div class="find">
            <input class="input" v-model="q" placeholder="Search ODOO…" @keyup.enter="doSearch" />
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
            <div>Price</div>
            <div>Stock</div>
          </div>

          <div
              v-for="(r, i) in results"
              :key="r.code || r.id || i"
              class="tr right"
              :class="{ selected: selectedRight === i }"
              @click="selectedRight = i"
              @dblclick="addSelected"
          >
            <div class="td mono">{{ r.code ?? r.id }}</div>
            <div class="td">{{ r.name }}</div>
            <div class="td">{{ r.description }}</div>
            <div class="td td-center">{{ fmtPrice(r.price) }}</div>
            <div class="td td-center">{{ r.stock ?? "" }}</div>
          </div>

          <div v-if="!results.length" class="empty">No results.</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { ref, computed, watch } from "vue";
import { usePartsStore } from "@/stores/partsStore";

const store = usePartsStore();
store.exposeToWindow?.();

const props = defineProps({
  allParts: { type: Array, default: () => [] }, // search results from page
});
const emit = defineEmits(["search"]);

const selectedLeft = ref(null);
const selectedRight = ref(null);
const q = ref("");
const includeDesc = ref(false);
const productSpecific = ref(false);
const results = ref([]);

// geselecteerde genericId
const genericId = computed(() => store.selectedDbPart?.genericId ?? null);

// linked lijst per selected genericId
const linked = computed(() => store.getLinkedOdooForGenericId(genericId.value));

// default selectie (optioneel)
const selectedDefaultId = computed(() => store.getSelectedOdooId(genericId.value));

function isDefault(p) {
  if (!p?.id) return false;
  return String(p.id) === String(selectedDefaultId.value);
}

function setDefault(p) {
  if (!genericId.value || !p?.id) return;
  store.setSelectedOdooId(genericId.value, p.id);
  // later kun je hier desnoods een backend call aan hangen
}

watch(
    () => props.allParts,
    (newVal) => {
      results.value = Array.isArray(newVal) ? [...newVal] : [];
      selectedRight.value = results.value.length ? 0 : null;
    },
    { deep: true }
);

function doSearch() {
  emit("search", {
    query: q.value,
    includeDesc: includeDesc.value,
    productSpecific: productSpecific.value,
  });
}

async function addSelected() {
  if (!genericId.value) {
    alert("Selecteer eerst een component in de DB Parts Table (met GenericID).");
    return;
  }
  if (selectedRight.value === null) return;

  const item = results.value[selectedRight.value];
  if (!item) return;

  // ✅ normaliseer zodat price/stock zeker meegaan
  const normalizedItem = {
    id: item.id ?? item.code ?? item.navNumber ?? item.number, // probeer meerdere velden
    name: item.name ?? "",
    description: item.description ?? "",
    price: item.price ?? null,
    stock: item.stock ?? null,
  };

  // ✅ voeg toe aan lijst (niet overschrijven)
  const normalized = store.addLinkedOdooForGenericId(genericId.value, normalizedItem);
  if (!normalized) return;

  // ✅ opslaan in DB: PreferredNAVPart (meerdere rijen toegestaan)
  // Let op: je backend endpoint slaat nu alleen navNumber op.
  // Wil je price/stock ook in DB, dan moeten we die kolommen/DTO ook uitbreiden.
  try {
    const res = await fetch("http://localhost:8155/api/koppel-db/preferred-nav-part", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        genericId: String(genericId.value),
        navNumber: String(normalized.id),
        changedBy: "erwin",
        // Optioneel alvast meesturen (kan backend negeren als het niet bestaat)
        price: normalized.price,
        stock: normalized.stock,
      }),
    });

    if (!res.ok) {
      console.error("Opslaan preferred-nav-part faalde:", res.status, await res.text());
    }
  } catch (e) {
    console.error("Opslaan preferred-nav-part mislukt:", e);
  }
}

async function removeSelected() {
  if (selectedLeft.value === null) return;

  const item = linked.value[selectedLeft.value];
  if (!genericId.value || !item?.id) return;

  // 1) Eerst uit DB verwijderen
  try {
    const res = await fetch("http://localhost:8155/api/koppel-db/preferred-nav-part", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        genericId: String(genericId.value),
        navNumber: String(item.id),
        productSpecific: productSpecific.value,
      }),
    });

    // backend geeft { ok: true, deleted: N } terug
    const data = await res.json().catch(() => null);

    if (!res.ok || !data?.ok) {
      console.error("Delete preferred-nav-part faalde:", res.status, data);
      alert("Verwijderen uit database is mislukt.");
      return;
    }
  } catch (e) {
    console.error("Delete preferred-nav-part error:", e);
    alert("Verwijderen uit database is mislukt.");
    return;
  }

  // 2) Daarna uit store/UI halen
  store.removeLinkedOdooForGenericId(genericId.value, item.id);
  selectedLeft.value = null;
}


function fmtPrice(v) {
  if (v == null || v === "") return "";
  const n = Number(v);
  return Number.isNaN(n) ? String(v) : n.toFixed(2);
}
</script>

<style scoped>
.connect-card {
  background: #fff;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  padding: 14px;
}
.grid {
  display: grid;
  grid-template-columns: 1fr 56px 1fr;
  gap: 14px;
  align-items: stretch;
}

.panel { display: flex; flex-direction: column; gap: 10px; }
.panel-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
.panel-head h3 { margin: 0; font-size: 18px; font-weight: 700; }

.inline { display: inline-flex; align-items: center; gap: 8px; font-weight: 500; }

.find { display: flex; gap: 8px; align-items: center; }
.input {
  height: 36px;
  padding: 0 10px;
  border: 1px solid #d1d5db;
  border-radius: 8px;
  background: #f9fafb;
  min-width: 0;
}
.btn {
  height: 36px;
  padding: 0 12px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  background: #fff;
  cursor: pointer;
}
.btn:disabled { opacity: 0.5; cursor: not-allowed; }

.arrows {
  display: flex;
  flex-direction: column;
  gap: 10px;
  align-items: center;
  justify-content: center;
}
.arrows .btn { width: 42px; height: 36px; }

.table {
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  overflow: hidden;
  background: #f9fafb;
}
.thead, .tr { display: grid; grid-template-columns: subgrid; }
.left { grid-template-columns: 1.1fr 1.6fr 0.7fr 0.7fr 0.7fr; }
/* ✅ uitgebreid met Price + Stock rechts */
.right { grid-template-columns: 0.9fr 1.1fr 1.6fr 0.7fr 0.7fr; }

.thead { background: #f3f4f6; font-weight: 700; }
.thead > div, .td { padding: 10px 12px; }

.tr { background: #fff; border-top: 1px solid #eef0f2; cursor: pointer; }
.tr.selected { background: #eef2ff; }

.td-center { text-align: center; }
.mono {
  font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, "Courier New", monospace;
}

.empty { padding: 14px; color: #6b7280; background: #fff; }

@media (max-width: 1100px) {
  .grid { grid-template-columns: 1fr; }
  .arrows { flex-direction: row; justify-content: flex-start; }
}
</style>
