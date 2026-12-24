<template>
  <component
    :is="isButton ? 'button' : 'div'"
    class="avatar"
    :type="isButton ? 'button' : undefined"
    :aria-label="isButton ? $attrs.title : undefined"
  >
    <slot>?</slot>
  </component>
</template>

<script>
export default {
  name: "OpenwbAvatar",
  computed: {
    isButton() {
      return this.$attrs.class?.includes("clickable") ?? false;
    },
  },
};
</script>

<style scoped>
.avatar {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  width: 2.1em;
  height: 2.1em;
  border: 0;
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
  width: 44px;
  height: 44px;
  background-color: var(--field) !important;
}
</style>
