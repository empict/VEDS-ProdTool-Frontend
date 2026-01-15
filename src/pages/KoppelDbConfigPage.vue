<script setup>
import { computed, ref, onMounted, watch } from "vue";
import { usePartsStore } from "@/stores/partsStore";

import DbPartsTable from "@/components/db/DbPartsTable.vue";
import ConnectOdooPart from "@/components/db/ConnectOdooPart.vue";

const store = usePartsStore();
store.exposeToWindow?.();

const dbRows = computed(() => store.dbRows || []);
const allOdooParts = ref([]); // search results rechts

// ✅ checkboxes onder de grote tabel
const showAllParts = ref(false);
const showUnconnectedOnly = ref(true);

// ✅ voorkom dubbel laden / dubbele links in store
const linksLoaded = ref(false);

function mapOdbRowsToDbRows(rows) {
  const arr = Array.isArray(rows) ? rows : [];
  return arr.map((r, i) => {
    const gid = r.genericId ?? r.GenericID ?? r.generic_id ?? null;
    return {
      genericId: gid ? String(gid) : null,
      partName: r.partName ?? "",
      cellName: r.cellName ?? r.type ?? "",
      description: r.description ?? "",
      pins: r.pins ?? "",
      key: gid ? String(gid) : (r.key ? String(r.key) : `row_${i}`),
    };
  });
}

// ✅ load links (incl stock/price) uit DB en merge ze in store (no duplicates, no overwrites to null)
async function loadLinksFromDb() {
  if (linksLoaded.value) return;

  const ids = (dbRows.value || [])
      .map((r) => (r?.genericId ? String(r.genericId) : null))
      .filter(Boolean);

  const uniqueIds = Array.from(new Set(ids));
  if (!uniqueIds.length) return;

  try {
    const res = await fetch("http://localhost:8155/api/koppel-db/preferred-nav-parts/for", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(uniqueIds),
    });

    if (!res.ok) {
      console.error("Load preferred-nav-parts/for failed:", res.status, await res.text());
      return;
    }

    const data = await res.json();

    // Verwacht: [{genericId, navNumber, navName, navDescription, price, stock}, ...]
    (Array.isArray(data) ? data : []).forEach((x) => {
      const gid = x?.genericId ? String(x.genericId) : null;
      const nav = x?.navNumber ? String(x.navNumber) : null;
      if (!gid || !nav) return;

      const payload = {
        id: nav,
        name: x.navName ? `${nav} - ${x.navName}` : nav,
        description: x.navDescription ?? "",
        price: x.price ?? null,
        stock: x.stock ?? null,
      };

      // ✅ merge in bestaande items
      const existing = store.getLinkedOdooForGenericId?.(gid) ?? [];
      const idx = existing.findIndex((p) => String(p?.id ?? p?.code ?? "") === String(nav));

      if (idx >= 0) {
        // update: behoud bestaande waarden als backend null terugstuurt
        const prev = existing[idx] ?? {};
        existing[idx] = {
          ...prev,
          ...payload,
          description: payload.description ?? prev.description ?? "",
          price: payload.price ?? prev.price ?? null,
          stock: payload.stock ?? prev.stock ?? null,
        };
      } else {
        store.addLinkedOdooForGenericId?.(gid, payload);
      }

      // ✅ als er nog geen selected is voor dit gid: zet de eerste als default
      const selected = store.getSelectedOdooId?.(gid);
      if (!selected) {
        store.setSelectedOdooId?.(gid, nav);
      }
    });

    linksLoaded.value = true;
  } catch (e) {
    console.error("Load links from DB error:", e);
  }
}

onMounted(async () => {
  if ((!store.dbRows || store.dbRows.length === 0) && Array.isArray(store.rows) && store.rows.length) {
    store.setDbRows(mapOdbRowsToDbRows(store.rows));
  }

  // ✅ als dbRows al direct klaar is
  await loadLinksFromDb();
});

// ✅ als dbRows later gevuld wordt (bijv. async), dan alsnog links ophalen
watch(
    () => dbRows.value.length,
    async (len) => {
      if (len > 0) {
        await loadLinksFromDb();
      }
    }
);

// linked lijst per selected genericId (uit store)
const linkedFor = (genericId) => store.getLinkedOdooForGenericId?.(genericId) ?? [];

// ✅ gefilterde rows voor DbPartsTable
const filteredDbRows = computed(() => {
  const rows = dbRows.value || [];

  // als showAllParts aan staat: geen filtering
  if (showAllParts.value) return rows;

  // default: alleen unconnected
  if (showUnconnectedOnly.value) {
    return rows.filter((r) => {
      const gid = r?.genericId ? String(r.genericId) : null;
      if (!gid) return true; // geen gid -> behandel als unconnected
      const links = linkedFor(gid);
      return !links || links.length === 0;
    });
  }

  // beide uit -> toon alles
  return rows;
});

// ✅ toggles logisch maken (zoals in je app)
// - Als je "Show all" aanzet -> "unconnected only" uit
// - Als je "unconnected only" aanzet -> "Show all" uit
watch(showAllParts, (v) => {
  if (v) showUnconnectedOnly.value = false;
});
watch(showUnconnectedOnly, (v) => {
  if (v) showAllParts.value = false;
});

// row geselecteerd
async function onRowSelected(row) {
  // store.setSelectedDbPart gebeurt al in DbPartsTable.selectRow
}

async function onSearchOdoo(payload) {
  const q = (payload?.query ?? "").trim();
  if (!q) {
    allOdooParts.value = [];
    return;
  }

  const url = `http://localhost:8155/api/v1/odoo/search?q=${encodeURIComponent(q)}`;
  const res = await fetch(url);
  if (!res.ok) {
    console.error("Odoo search failed:", res.status, await res.text());
    allOdooParts.value = [];
    return;
  }

  const data = await res.json();

  // normaliseren naar wat de UI verwacht
  allOdooParts.value = (Array.isArray(data) ? data : []).map((x) => ({
    code: x.default_code ?? x.code ?? x.id ?? "",
    name: x.name ?? "",
    description: x.x_studio_extra_omschrijving ?? x.description ?? "",
    price: x.list_price ?? x.lst_price ?? x.price ?? 0,
    stock: x.qty_available ?? x.stock ?? 0,
  }));
}
</script>

<template>
  <div class="page">
    <DbPartsTable
        :rows="filteredDbRows"
        :empty-rows="10"
        @select-row="onRowSelected"
    />

    <!-- ✅ checkboxes onder de grote tabel -->
    <div class="db-toggles">
      <label class="inline">
        <input type="checkbox" v-model="showAllParts" />
        <span>Show all Parts from Database</span>
      </label>

      <label class="inline">
        <input type="checkbox" v-model="showUnconnectedOnly" />
        <span>Show unconnected parts only</span>
      </label>
    </div>

    <ConnectOdooPart
        :all-parts="allOdooParts"
        @search="onSearchOdoo"
    />
  </div>
</template>

<style scoped>
.page {
  display: grid;
  gap: 22px;
}

/* ✅ checkbox row zoals in je screenshot */
.db-toggles {
  display: flex;
  gap: 18px;
  align-items: center;
  margin-top: -8px; /* iets dichter op de tabel, zoals in je app */
}

.inline {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-weight: 500;
}
</style>
