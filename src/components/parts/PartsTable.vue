<template>
  <!-- HOOFDTABEL -->
  <section class="card">
    <h3 class="card__title">Parts Table</h3>

    <div class="toolbar">
      <input
          ref="fileEl"
          type="file"
          accept=".tgz,.tar,.tar.gz"
          @change="pickFile"
      />

      <button class="btn" :disabled="!file || busy" @click="openLayerDialog">
        {{ loadingChoices ? "Laden..." : "Kies Top/Bottom…" }}
      </button>

      <button class="btn" :disabled="busy" @click="resetAll">Reset</button>

      <span v-if="error" class="error">{{ error }}</span>
    </div>

    <!-- TABEL -->
    <div class="table" role="table">
      <div class="row row--head" role="row">
        <div class="cell">Part Name</div>
        <div class="cell">ODOO Name</div>
        <div class="cell cell--xs">Alt</div>
        <div class="cell cell--xs">Pins</div>
        <div class="cell cell--xs">Stock</div>
        <div class="cell cell--xs">Type</div>
        <div class="cell">Mounting</div>
        <div class="cell cell--xl">Description</div>
        <div class="cell cell--xs">Qty</div>
        <div class="cell cell--xs">NOP</div>
        <div class="cell cell--xs">Hand</div>
        <div class="cell cell--xs">Skip</div>
      </div>

      <div class="body-scroll">
        <div
            v-for="(r, i) in rows"
            :key="r.key || i"
            class="row"
            :class="r.key === currentRowKey ? 'parts-row-selected' : ''"
            role="row"
        >
          <div class="cell"><input v-model="r.partName" /></div>
          <div class="cell"><input v-model="r.odoo" /></div>
          <div class="cell cell--xs"><input v-model="r.alt" /></div>
          <div class="cell cell--xs"><input v-model="r.pins" /></div>
          <div class="cell cell--xs"><input v-model="r.stock" /></div>
          <div class="cell cell--xs"><input v-model="r.type" /></div>
          <div class="cell"><input v-model="r.mounting" /></div>
          <div class="cell cell--xl"><input v-model="r.description" /></div>

          <div class="cell cell--xs">
            <button class="btn" @click="openPreview(r)">
              {{ r.qty || "" }}
            </button>
          </div>

          <div class="cell cell--xs">
            <input
                type="checkbox"
                :checked="!!r.nop"
                :indeterminate="indeterm(r.key).nop"
                @change="parentToggle(r, 'nop', $event.target.checked)"
            />
          </div>

          <div class="cell cell--xs">
            <input
                type="checkbox"
                :checked="!!r.hand"
                :indeterminate="indeterm(r.key).hand"
                @change="parentToggle(r, 'hand', $event.target.checked)"
            />
          </div>

          <div class="cell cell--xs">
            <input
                type="checkbox"
                :checked="!!r.skip"
                :indeterminate="indeterm(r.key).skip"
                @change="parentToggle(r, 'skip', $event.target.checked)"
            />
          </div>
        </div>
      </div>
    </div>
  </section>

  <!-- MODAL LAYERS -->
  <div v-if="showLayerModal" class="backdrop" @click.self="closeLayer">
    <div class="modal">
      <div class="modal__head">
        <h4>Kies Top/Bottom/Other</h4>
        <button class="btn" @click="closeLayer">Sluit</button>
      </div>

      <div class="cols cols--3">
        <!-- TOP -->
        <div>
          <strong>Top</strong>
          <div class="list">
            <div
                v-for="t in top"
                :key="t.name"
                class="list__item"
                :class="{ 'is-active': isPicked(t) }"
                @click="toggleLayer(t)"
            >
              {{ t.name }}
            </div>
          </div>
        </div>

        <!-- BOTTOM -->
        <div>
          <strong>Bottom</strong>
          <div class="list">
            <div
                v-for="b in bottom"
                :key="b.name"
                class="list__item"
                :class="{ 'is-active': isPicked(b) }"
                @click="toggleLayer(b)"
            >
              {{ b.name }}
            </div>
          </div>
        </div>

        <!-- OTHER -->
        <div>
          <strong>Other</strong>
          <div class="list">
            <div
                v-for="o in other"
                :key="o.name"
                class="list__item"
                :class="{ 'is-active': isPicked(o) }"
                @click="toggleLayer(o)"
            >
              {{ o.name }}
            </div>
          </div>
        </div>
      </div>

      <div class="modal__actions">
        <button class="btn" @click="closeLayer">Cancel</button>
        <button
            class="btn btn--primary"
            :disabled="!pickedLayers.length || loadingRows"
            @click="confirmLayers"
        >
          {{ loadingRows ? "Bezig..." : "OK" }}
        </button>
      </div>
    </div>
  </div>

  <!-- PREVIEW MODAL -->
  <div v-if="showPreviewModal" class="backdrop" @click.self="closePreview">
    <div class="modal">
      <div class="modal__head">
        <h4>RefDes ({{ previewRefs.length }}) — {{ previewTitle }}</h4>
        <button class="btn" @click="closePreview">Sluit</button>
      </div>

      <div v-if="previewLoading">Laden…</div>

      <div v-else style="max-height:300px; overflow:auto;">
        <p style="white-space:pre-wrap">{{ formattedRefs }}</p>
      </div>

      <div class="modal__actions">
        <button class="btn" @click="closePreview">Annuleren</button>
        <button
            class="btn btn--primary"
            @click="applyPreview"
            :disabled="!previewRefs.length"
        >
          Toon in tabel
        </button>
      </div>
    </div>
  </div>

  <!-- DETAIL TABLE -->
  <section
      v-if="detailRows.length"
      class="card"
      style="margin-top:16px"
  >
    <h3 class="card__title">RefDes — {{ currentRowTitle }}</h3>

    <div class="table">
      <div class="row row--head">
        <div class="cell">RefDes</div>
        <div class="cell cell--sm">Side</div>
        <div class="cell cell--xs">NOP</div>
        <div class="cell cell--xs">Hand</div>
        <div class="cell cell--xs">Skip</div>
      </div>

      <div class="body-scroll">
        <div
            v-for="(er, i) in detailRows"
            :key="er.refdes + '_' + i"
            class="row"
        >
          <div class="cell"><input v-model="er.refdes" /></div>
          <div class="cell cell--sm"><input v-model="er.side" /></div>
          <div class="cell cell--xs">
            <input
                type="checkbox"
                v-model="er.nop"
                @change="childToggle('nop')"
            />
          </div>
          <div class="cell cell--xs">
            <input
                type="checkbox"
                v-model="er.hand"
                @change="childToggle('hand')"
            />
          </div>
          <div class="cell cell--xs">
            <input
                type="checkbox"
                v-model="er.skip"
                @change="childToggle('skip')"
            />
          </div>
        </div>
      </div>
    </div>
  </section>
</template>


<script setup>
import { ref, reactive, computed, nextTick } from "vue";
import { usePartsStore } from "@/stores/partsStore";

const partsStore = usePartsStore();

/* --------------------------- API ENDPOINTS --------------------------- */
const API = "http://localhost:8155";
const URL_CHOICES = API + "/api/v1/odb/choices";
const URL_ROWS_MULTI = API + "/api/v1/odb/rows/multi";
const URL_REFS = API + "/api/v1/odb/refs";

/* --------------------------- FILE HANDLING --------------------------- */
const fileEl = ref(null);

/* FILE is nu via Pinia persistent */
const file = computed({
  get: () => partsStore.file,
  set: (v) => partsStore.setFile(v),
});

/* --------------------------- LAYER DATA ------------------------------ */
const top = ref([]);
const bottom = ref([]);
const other = ref([]);

const showLayerModal = ref(false);

/* LAYERS zijn persistent */
const pickedLayers = computed({
  get: () => partsStore.pickedLayers,
  set: (val) => partsStore.setPickedLayers(val),
});

/* --------------------------- PARTS ROWS ------------------------------ */
/* rows worden volledig door Pinia beheerd */
const rows = computed({
  get: () => partsStore.rows,
  set: (val) => partsStore.setRows(val),
});

/* pdfUrl persistent */
const pdfUrl = computed({
  get: () => partsStore.pdfUrl,
  set: (val) => partsStore.setPdfUrl(val),
});

const error = ref("");

/* LOADING STATES */
const loadingChoices = ref(false);
const loadingRows = ref(false);
const busy = computed(() => loadingChoices.value || loadingRows.value);

/* --------------------------- REFDes PREVIEW -------------------------- */
const showPreviewModal = ref(false);
const previewLoading = ref(false);
const previewRefs = ref([]);
const previewRow = ref(null);
const previewTitle = ref("");

const detailRows = ref([]);
const currentRowKey = ref("");
const currentRowTitle = ref("");

/* --------------------------- INDETERMINATE CHECKBOXES --------------- */
const inds = reactive({});
function indeterm(key) {
  if (!key) key = "_nokey";
  return inds[key] || (inds[key] = { nop: false, hand: false, skip: false });
}

/* --------------------------- FILE PICK ------------------------------- */
function pickFile(e) {
  const f = e.target.files?.[0] || null;
  file.value = f;
  partsStore.setFile(f);

  // Reset all visual states, but NOT Pinia data
  rows.value = [];
  pdfUrl.value = "";
  pickedLayers.value = [];
  detailRows.value = [];
  currentRowKey.value = "";
  currentRowTitle.value = "";
}

/* --------------------------- RESET ALL ------------------------------- */
function resetAll() {
  partsStore.resetAll(); // alles in store wissen

  if (fileEl.value) fileEl.value.value = "";

  top.value = [];
  bottom.value = [];
  other.value = [];
  detailRows.value = [];
  currentRowKey.value = "";
  currentRowTitle.value = "";

  showLayerModal.value = false;
  showPreviewModal.value = false;
  error.value = "";
}

/* --------------------------- LAYER MODAL ----------------------------- */
function normalizeLayerName(x) {
  if (!x) return "";
  const i = x.indexOf("/");
  return i === -1 ? x : x.substring(0, i);
}

function openLayerDialog() {
  if (!file.value || busy.value) return;
  loadChoices();
}

function closeLayer() {
  showLayerModal.value = false;
}

async function loadChoices() {
  loadingChoices.value = true;

  const fd = new FormData();
  fd.append("file", file.value);

  try {
    const res = await fetch(URL_CHOICES, { method: "POST", body: fd });
    const data = await res.json();

    top.value = data.top || [];
    bottom.value = data.bottom || [];
    other.value = data.other || [];

    pickedLayers.value = [];
    showLayerModal.value = true;
  } catch (e) {
    error.value = e.message;
  } finally {
    loadingChoices.value = false;
  }
}

function isPicked(item) {
  const folder = normalizeLayerName(item.name);
  return pickedLayers.value.some((p) => p.folder === folder);
}

function toggleLayer(item) {
  const folder = normalizeLayerName(item.name);
  const idx = pickedLayers.value.findIndex((p) => p.folder === folder);

  if (idx >= 0) pickedLayers.value.splice(idx, 1);
  else pickedLayers.value.push({ name: item.name, folder });
}

/* --------------------------- CONFIRM LAYERS -------------------------- */
async function confirmLayers() {
  loadingRows.value = true;

  const fd = new FormData();
  fd.append("file", file.value);

  // Stuur ALLE gekozen folders mee
  pickedLayers.value.forEach(l => {
    fd.append("layers", l.folder);
  });

  try {
    const res = await fetch(URL_ROWS_MULTI, { method: "POST", body: fd });
    const data = await res.json();

    // --- ROWS LADEN ---
    const raw = data.rows || [];

    // Maak rows uniek en geef elke row een LAYER
    const mapped = raw.map((r, i) => ({
      ...r,
      key: r.key || `${r.partName || "row"}_${i}`,
      layer: r.layer || (pickedLayers.value[0]?.folder ?? null)   // 🔥 BELANGRIJK
    }));

    // STOP ZE IN PINIA, NIET IN EEN LOKALE REF
    partsStore.setRows(mapped);  // 🔥 DIT WAS JOUW FOUT

    // PDF opslaan indien aanwezig
    if (data.pdf?.dataUrl) {
      partsStore.setPdf(data.pdf.dataUrl);
    }

    showLayerModal.value = false;

  } catch (e) {
    console.error("Fout:", e);
    error.value = e.message;
  } finally {
    loadingRows.value = false;
  }
}



/* --------------------------- REFDes PREVIEW ------------------------- */
async function openPreview(r) {
  if (!file.value || !r) return;

  // Bewaar geselecteerde row
  previewRow.value = r;
  previewTitle.value = r.partName || "";

  showPreviewModal.value = true;
  previewLoading.value = true;

  const fd = new FormData();
  fd.append("file", file.value);

  // 🔥 BELANGRIJK: layer is nu altijd aanwezig dankzij confirmLayers()
  if (r.layer) {
    fd.append("layer", r.layer);
  } else {
    console.warn("Geen layer gevonden voor rij:", r);
  }

  // Part name
  if (r.partName) {
    fd.append("part", r.partName);
  }

  // Unieke key
  if (r.key) {
    fd.append("key", r.key);
  }

  try {
    const res = await fetch(URL_REFS, { method: "POST", body: fd });
    const data = await res.json();

    // Backend kan 'refs', 'refdes', 'list', 'items' teruggeven
    const list =
        data.refs ??
        data.refdes ??
        data.refdesList ??
        data.list ??
        data.items ??
        [];

    previewRefs.value = Array.isArray(list) ? list : [];

  } catch (e) {
    console.error("Fout bij ophalen refdes:", e);
    error.value = e.message;
    previewRefs.value = [];

  } finally {
    previewLoading.value = false;
  }
}


function closePreview() {
  showPreviewModal.value = false;
}

const formattedRefs = computed(() => previewRefs.value.join(", "));

function applyPreview() {
  const r = previewRow.value;
  if (!r) return;

  r.qty = previewRefs.value.length.toString();

  currentRowKey.value = r.key;
  currentRowTitle.value = r.partName || "";

  detailRows.value = previewRefs.value.map((ref) => ({
    refdes: ref,
    side: r.mounting || "",
    nop: !!r.nop,
    hand: !!r.hand,
    skip: !!r.skip,
  }));

  const ind = indeterm(currentRowKey.value);
  ind.nop = false;
  ind.hand = false;
  ind.skip = false;

  showPreviewModal.value = false;

  nextTick(() => {
    const el = document.querySelector(".parts-row-selected");
    if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

/* --------------------------- CHECKBOX SYNC --------------------------- */
function parentToggle(r, col, checked) {
  r[col] = checked;

  if (currentRowKey.value === r.key) {
    detailRows.value.forEach((d) => (d[col] = checked));
  }

  indeterm(r.key)[col] = false;
}

function childToggle(col) {
  const parent = rows.value.find((x) => x.key === currentRowKey.value);
  if (!parent) return;

  const values = detailRows.value.map((d) => !!d[col]);
  const allChecked = values.every((v) => v);
  const allUnchecked = values.every((v) => !v);

  if (allChecked) {
    parent[col] = true;
    indeterm(parent.key)[col] = false;
  } else if (allUnchecked) {
    parent[col] = false;
    indeterm(parent.key)[col] = false;
  } else {
    parent[col] = false;
    indeterm(parent.key)[col] = true;
  }
}
</script>




<style scoped>
.card {
  background: #fff;
  border-radius: 14px;
  padding: 16px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.06);
}
.card__title {
  font-size: 20px;
  font-weight: 600;
  margin-bottom: 12px;
}
.toolbar {
  display: flex;
  gap: 8px;
  align-items: center;
  margin-bottom: 12px;
  flex-wrap: wrap;
}
.error {
  color: #b91c1c;
  font-size: 13px;
}

.table {
  border: 1px solid #e5e7eb;
  border-radius: 12px;
}
.row {
  display: grid;
  grid-template-columns: 2fr 2fr 0.6fr 0.6fr 0.8fr 0.9fr 1.4fr 3fr 0.5fr 0.7fr 0.7fr 0.7fr;
}
.cell {
  padding: 10px;
  border-right: 1px solid #e5e7eb;
  border-bottom: 1px solid #e5e7eb;
  background: #fff;
}
.row--head {
  background: #f3f4f6;
  font-weight: bold;
}
.body-scroll {
  max-height: 55vh;
  overflow: auto;
}

/* Alleen de geselecteerde rij highlighten */
.parts-row-selected .cell {
  background: #fff7e6;
}

input {
  width: 100%;
  border: 1px solid #ddd;
  border-radius: 8px;
  padding: 6px;
}
.btn {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 10px;
  background: #fff;
  cursor: pointer;
}
.btn--primary {
  background: #111827;
  border-color: #111827;
  color: white;
}

.backdrop {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.25);
  display: flex;
  justify-content: center;
  align-items: center;
  z-index: 40;
}
.modal {
  background: white;
  padding: 16px;
  border-radius: 14px;
  width: 900px;
}

.cols {
  display: grid;
  grid-template-columns: 1fr 1fr 1fr;
  gap: 12px;
}
.list {
  border: 1px solid #ddd;
  border-radius: 10px;
  max-height: 250px;
  overflow: auto;
  padding: 4px;
}

.list__item {
  padding: 6px 10px;
  margin: 4px;
  cursor: pointer;
  border-radius: 6px;
  display: inline-block;
  background: white;
  border: 1px solid #e5e7eb;
  width: auto;
  white-space: nowrap;
}

.list__item.is-active {
  background: #e0f2fe;
  border-color: #0284c7;
}

.modal__actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  margin-top: 12px;
}
</style>
