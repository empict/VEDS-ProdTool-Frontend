<template>
  <section class="wrap">
    <div class="table">
      <div class="thead">
        <div>Part Name</div>
        <div>Cell Name</div>
        <div>Description</div>
        <div>Pins</div>
      </div>

      <div class="tbody">
        <div
            class="tr"
            v-for="r in displayRows"
            :key="r.key"
            :class="{
            selected: store.selectedDbPart?.genericId === r.genericId,
            disabled: !r.__real,
          }"
            @click="selectRow(r)"
        >
          <div class="td">{{ r.partName ?? "" }}</div>
          <div class="td">{{ r.cellName ?? "" }}</div>

          <!-- ✅ Description: automatisch Odoo description als er een selected Odoo is -->
          <div class="td">{{ descriptionForRow(r) }}</div>

          <div class="td td-center">{{ r.pins ?? "" }}</div>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup>
import { computed } from "vue";
import { usePartsStore } from "@/stores/partsStore";

const store = usePartsStore();
const emit = defineEmits(["select-row"]);

const props = defineProps({
  rows: { type: Array, default: () => [] },
  emptyRows: { type: Number, default: 12 },
});

function normalizeGenericId(row) {
  if (!row) return null;
  const gid =
      row.genericId ??
      row.GenericID ??
      row.genericID ??
      row.GENERICID ??
      row.generic_id ??
      row.GenericId ??
      null;

  return gid ? String(gid) : null;
}

const displayRows = computed(() => {
  const arr = Array.isArray(props.rows) ? props.rows : [];

  if (arr.length) {
    return arr.map((r, i) => {
      const gid = normalizeGenericId(r);
      return {
        ...r,
        genericId: gid,
        key: gid ?? `dbrow_fallback_${i}`,
        __real: true,
      };
    });
  }

  return Array.from({ length: props.emptyRows }, (_, i) => ({
    key: `empty_${i}`,
    partName: "",
    cellName: "",
    description: "",
    pins: "",
    genericId: null,
    __real: false,
  }));
});

/* =========================
   ✅ GenericID helpers
   - gebruikt de gestandaardiseerde displayRows.genericId
   - fallback naar andere mogelijke velden
========================= */
function gidOfRow(r) {
  const raw =
      r?.genericId ??
      r?.hash ??
      r?.GenericID ??
      r?.generic_id ??
      null;

  const s = raw == null ? "" : String(raw).trim();
  return s.length ? s : null;
}

/* =========================
   ✅ Selected Odoo option for row
   (neemt de geselecteerde Odoo uit de store)
   BELANGRIJK: we normaliseren ook legacy velden
   zodat het blijft werken na refresh/inladen.
========================= */
function normalizeLinkedItem(x) {
  if (!x) return null;

  const id = String(
      x.id ?? x.default_code ?? x.navNumber ?? x.code ?? x.NAVNumber ?? ""
  ).trim();

  if (!id) return null;

  return {
    id,
    name: x.name ?? "",
    description:
        x.description ??
        x.navDescription ??
        x.NAVDescription ??
        x.x_studio_extra_omschrijving ??
        "",
    price: x.price ?? x.listPrice ?? x.list_price ?? null,
    stock: x.stock ?? x.qtyAvailable ?? x.qty_available ?? null,
  };
}

function selectedOptForRow(r) {
  const gid = gidOfRow(r);
  if (!gid) return null;

  const selectedId = store.getSelectedOdooId?.(gid);
  if (!selectedId) return null;

  const listRaw = store.getLinkedOdooForGenericId?.(gid) || [];
  const list = listRaw.map(normalizeLinkedItem).filter(Boolean);

  const match = list.find((x) => String(x.id) === String(selectedId));
  return match ?? null;
}

/* =========================
   ✅ Description voor display
   - Als er Odoo selected is: toon Odoo description
   - Anders: toon de originele row description
========================= */
function descriptionForRow(r) {
  const opt = selectedOptForRow(r);
  const odooDesc = opt?.description != null ? String(opt.description).trim() : "";
  if (odooDesc) return odooDesc;

  return r?.description ?? "";
}

function selectRow(row) {
  if (!row?.__real) return;

  if (!row.genericId) {
    alert("Deze rij heeft geen GenericID (kan niet koppelen).");
    return;
  }

  store.setSelectedDbPart(row);
  emit("select-row", row);
}
</script>

<style scoped>
.wrap {
  border: 2px solid #3b82f6;
  border-radius: 8px;
  background: white;
  padding: 0;
}
.table {
  width: 100%;
  border-radius: 8px;
  overflow: hidden;
}
.thead {
  display: grid;
  grid-template-columns:
    minmax(160px, 1.2fr)
    minmax(160px, 1.2fr)
    minmax(220px, 2fr)
    minmax(60px, 0.5fr);
  font-weight: 600;
  background: #f3f4f6;
  border-bottom: 1px solid #d1d5db;
  padding: 12px 14px;
  position: sticky;
  top: 0;
  z-index: 5;
}
.tbody {
  max-height: 60vh;
  overflow-y: auto;
}
.tr {
  display: grid;
  grid-template-columns:
    minmax(160px, 1.2fr)
    minmax(160px, 1.2fr)
    minmax(220px, 2fr)
    minmax(60px, 0.5fr);
  border-bottom: 1px solid #e5e7eb;
  align-items: center;
  cursor: pointer;
}
.tr.selected .td {
  background: #eef2ff !important;
}
.tr.disabled {
  cursor: default;
}
.tr.disabled .td {
  background: #fff;
}
.td {
  padding: 10px 14px;
  background: white;
}
.td-center {
  text-align: center;
}
.tbody::-webkit-scrollbar {
  width: 10px;
}
.tbody::-webkit-scrollbar-thumb {
  background: #c5c5c5;
  border-radius: 10px;
}
.tbody::-webkit-scrollbar-thumb:hover {
  background: #9ca3af;
}
</style>
