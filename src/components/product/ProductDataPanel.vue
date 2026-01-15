<template>
  <section class="card">
    <header class="card__title">Product Data</header>

    <div class="grid">
      <!-- Linkerkolom -->
      <div class="col">
        <label class="field">
          <span>Product Name</span>
          <input v-model="local.name" placeholder="e.g. Control Board X12" />
        </label>

        <label class="field">
          <span>Product Number</span>
          <div class="row">
            <input v-model="local.number" placeholder="e.g. P-2025-001" />
            <span class="addon">revision</span>
            <input v-model="local.revision" class="w-16" placeholder="01" />
          </div>
        </label>

        <label class="field">
          <span>Company</span>
          <input v-model="local.company" placeholder="e.g. VEDS BV" />
        </label>

        <label class="field">
          <span>Number of PCB’s</span>
          <div class="row">
            <input v-model.number="local.pcbs" type="number" min="1" placeholder="1" />
            <button type="button" class="btn" @click="triggerImport">Import BOM</button>
            <input
                ref="fileEl"
                type="file"
                accept=".csv,.xls,.xlsx,.json"
                class="hidden"
                @change="onImport"
            />
          </div>
        </label>
      </div>

      <!-- Rechterkolom -->
      <div class="col">
        <label class="field">
          <span>Designer</span>
          <input v-model="local.designer" placeholder="e.g. David" />
        </label>

        <!-- STATUS: horizontaal -->
        <fieldset class="field status-box">
          <legend>Status</legend>
          <div class="status-row">
            <label class="radio">
              <input type="radio" value="Draft" v-model="local.status" />
              <span>Draft</span>
            </label>

            <label class="radio">
              <input type="radio" value="Release" v-model="local.status" />
              <span>Release</span>
            </label>
          </div>
        </fieldset>
      </div>
    </div>
  </section>
</template>

<script setup>
import { reactive, watch, ref } from "vue";

const props = defineProps({
  modelValue: { type: Object, required: true },
});
const emit = defineEmits(["update:modelValue", "import-bom"]);

/**
 * ✅ Local state die je mag editten
 * ✅ Guard om “recursive updates exceeded” te voorkomen
 */
const local = reactive({
  name: "",
  number: "",
  revision: "",
  company: "",
  pcbs: 1,
  designer: "",
  status: "Draft",
});

let syncingFromProps = false;

// Props -> local
watch(
    () => props.modelValue,
    (v) => {
      syncingFromProps = true;
      Object.assign(local, {
        name: v?.name ?? "",
        number: v?.number ?? "",
        revision: v?.revision ?? "",
        company: v?.company ?? "",
        pcbs: Number(v?.pcbs ?? 1) || 1,
        designer: v?.designer ?? "",
        status: v?.status ?? "Draft",
      });
      // microtask: daarna weer edits toestaan
      Promise.resolve().then(() => (syncingFromProps = false));
    },
    { immediate: true, deep: true }
);

// local -> emit update (maar niet tijdens sync van props)
watch(
    local,
    () => {
      if (syncingFromProps) return;

      emit("update:modelValue", {
        ...local,
        pcbs: Number(local.pcbs) || 1,
      });
    },
    { deep: true }
);

/* BOM import */
const fileEl = ref(null);

function triggerImport() {
  fileEl.value?.click();
}

function onImport(e) {
  const file = e.target.files?.[0] ?? null;
  if (file) emit("import-bom", file);

  // ✅ reset zodat dezelfde file opnieuw gekozen kan worden
  e.target.value = "";
}
</script>


<style scoped>
.card {
  background:#fff;
  border:1px solid #e5e7eb;
  border-radius:14px;
  padding:18px;
  box-shadow:0 2px 10px rgba(0,0,0,.06);
  margin-top:16px;
}
.card__title { font-size:20px; font-weight:600; margin-bottom:14px; text-align:center; }

.grid { display:grid; grid-template-columns: 1fr; gap:16px; }
@media (min-width: 960px) { .grid { grid-template-columns: 1fr 1fr; } }

.col { display:flex; flex-direction:column; gap:14px; }
.field { display:flex; flex-direction:column; gap:8px; }
.field > span, legend { color:#111827; font-weight:500; }

input{
  height:38px; padding:0 12px; border:1px solid #d1d5db; border-radius:8px;
  background:#f9fafb; outline:none;
}
input:focus{ border-color:#6366f1; background:#fff; box-shadow:0 0 0 3px rgba(99,102,241,.15); }

.row{ display:flex; gap:8px; align-items:center; }
.addon{
  padding:0 10px; height:38px; display:flex; align-items:center; border:1px solid #e5e7eb;
  border-radius:8px; background:#f3f4f6; font-size:14px; color:#374151;
}
.w-16{ width:64px; }

.btn{
  height:38px; padding:0 14px; border-radius:8px; border:1px solid #e5e7eb;
  background:#fff; cursor:pointer; transition:.2s;
}
.btn:hover{ background:#f3f4f6; }
.hidden{ display:none; }

/* ---- STATUS horizontaal ---- */
fieldset.field{ display:flex; flex-direction:row; align-items:center; gap:18px; }
.status-box{ padding:10px 12px; min-inline-size:0; }
.status-row{ display:flex; align-items:center; gap:24px; flex-wrap:wrap; }
.radio{ display:inline-flex; align-items:center; gap:8px; margin:0; }
.radio input{ margin:0; }
</style>
