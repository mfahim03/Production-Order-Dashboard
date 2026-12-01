<script setup lang="ts">
import { RouterView } from 'vue-router'
</script>

<template>
  <a class="skip-link" href="#main">Skip to content</a>
  <div class="shell">
    <aside class="sidebar">
      <div class="brand"><span class="brand-mark" aria-hidden="true">S</span>SuDu ERP</div>
      <nav class="nav" aria-label="Main menu">
        <p class="nav-label">Main menu</p>
        <ul class="nav-list">
          <li><span class="nav-item" aria-disabled="true">Overview</span></li>
          <li><a class="nav-item" href="/" aria-current="page">Production orders</a></li>
          <li><span class="nav-item" aria-disabled="true">Inventory</span></li>
          <li><span class="nav-item" aria-disabled="true">Reports</span></li>
        </ul>
      </nav>
    </aside>
    <main id="main" class="main" tabindex="-1"><RouterView /></main>
  </div>
</template>