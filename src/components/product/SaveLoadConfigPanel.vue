<template>
  <section class="card">
    <h3>Save / load configuration</h3>
    <div class="row">
      <button class="btn primary" @click="$emit('save-as')">Save As</button>
      <button class="btn" @click="$emit('load')">Load</button>
    </div>
  </section>
</template>

<script setup></script>

<style scoped>
.card{background:#fff;border:1px solid #e5e7eb;border-radius:12px;padding:14px}
h3{margin:0 0 10px 0;font-size:16px;font-weight:600}
.row{display:flex;gap:10px}
.btn{height:36px;padding:0 14px;border:1px solid #e5e7eb;border-radius:8px;background:#fff;cursor:pointer}
.primary{background:#111827;color:#fff;border-color:#111827}
</style>
