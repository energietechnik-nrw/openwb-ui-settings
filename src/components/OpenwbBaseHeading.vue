<template>
  <div
    class="card-text card-text-heading"
    v-bind="$attrs"
  >
    <div class="heading-text">
      <slot />
      <button
        v-if="$slots.help"
        type="button"
        class="help-icon"
        :class="showHelp ? 'text-info' : ''"
        :aria-label="`Hilfe ${showHelp ? 'verbergen' : 'anzeigen'}`"
        :aria-expanded="showHelp"
        @click.stop="toggleHelp"
      >
        <font-awesome-icon
          :icon="showHelp ? ['fas', 'question-circle'] : ['far', 'question-circle']"
          class="clickable"
        />
      </button>
    </div>
    <span
      v-if="$slots.actions"
      class="actions"
    >
      <slot name="actions" />
    </span>
  </div>
  <div class="form-row">
    <span
      v-if="showHelp"
      class="form-text alert alert-info small flex-fill"
    >
      <slot name="help" />
    </span>
  </div>
</template>

<script>
import { library } from "@fortawesome/fontawesome-svg-core";
import { faQuestionCircle as fasQuestionCircle, faCheck as fasCheck } from "@fortawesome/free-solid-svg-icons";
import { faQuestionCircle as farQuestionCircle } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

library.add(fasQuestionCircle, farQuestionCircle, fasCheck);

export default {
  name: "OpenwbHeading",
  components: {
    FontAwesomeIcon,
  },
  inheritAttrs: false,
  data() {
    return {
      showHelp: false,
    };
  },
  methods: {
    toggleHelp() {
      this.showHelp = !this.showHelp && this.$slots.help !== undefined;
    },
  },
};
</script>

<style scoped>
.card-text-heading {
  display: flex;
  justify-content: space-between;
  margin-top: 1.5rem;
  margin-bottom: 0.5rem;
  font-size: 1.1rem;
  font-weight: 600;
}

.card-text-heading .actions {
  font-size: 1rem;
  font-weight: normal;
}

.heading-text {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
  cursor: default;
}
</style>
