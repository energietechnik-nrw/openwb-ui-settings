<template>
  <div class="avatar">
    <slot>?</slot>
  </div>
</template>

<script>
export default {
  name: "OpenwbAvatar",
};
</script>

<style scoped>
.avatar {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 2.1em;
  height: 2.1em;
  border-radius: 50%;
}

.avatar.bg-success {
  background-color: transparent !important;
  color: var(--positive);
}

.avatar.bg-warning {
  background-color: var(--caution-soft) !important;
  color: var(--caution);
}

.avatar.bg-danger {
  background-color: var(--critical-soft) !important;
  color: var(--critical);
}

.avatar.clickable {
  width: 40px;
  height: 40px;
  background-color: var(--field) !important;
}
</style>
