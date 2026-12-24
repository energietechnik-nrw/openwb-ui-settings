<template>
  <div
    class="card-text alert"
    :class="['alert-' + subtype, { shortened: isLong && !showAll }]"
  >
    <div ref="text">
      <slot />
    </div>
    <button
      v-if="isLong"
      type="button"
      class="more"
      :aria-expanded="showAll"
      @click="showAll = !showAll"
    >
      {{ showAll ? "Weniger anzeigen" : "Mehr anzeigen" }}
    </button>
  </div>
</template>

<script>
const MAX_LENGTH = 180;

export default {
  name: "OpenwbAlert",
  props: {
    subtype: {
      validator: function (value) {
        return ["info", "success", "warning", "danger", "primary", "secondary", "light", "dark"].indexOf(value) !== -1;
      },
      default: "secondary",
    },
  },
  data() {
    return {
      isLong: false,
      showAll: false,
    };
  },
  mounted() {
    // only information is shortened, warnings are always shown completely
    this.isLong =
      this.subtype === "info" &&
      this.$refs.text.textContent.length > MAX_LENGTH &&
      !this.$refs.text.querySelector("input, select, button");
  },
};
</script>

<style scoped>
.card-text.alert {
  margin: 8px 0;
}

.card-text :deep(p:last-of-type) {
  margin-bottom: 0;
}

.shortened > div {
  max-height: 3em;
  overflow: hidden;
}

.more {
  min-height: 44px;
  margin-bottom: -10px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--accent);
  font-weight: 600;
}
</style>
