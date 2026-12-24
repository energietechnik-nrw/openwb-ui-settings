<template>
  <div
    class="form-row setting"
    :class="$slots.title ? '' : 'mx-0'"
  >
    <div
      v-if="$slots.title"
      class="col-md-5 col-form-label"
    >
      <span :id="`${uid}-title`"><slot name="title" /></span>
      <openwb-base-tooltip :description="`Hilfe ${showHelp ? 'verbergen' : 'anzeigen'}`">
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
      </openwb-base-tooltip>
    </div>
    <div :class="$slots.title ? 'col-md-7 setting-control' : 'col px-0'">
      <div :class="{ 'form-row': $slots.title }">
        <slot>*ELEMENT MISSING*</slot>
      </div>
    </div>
    <span
      v-if="showHelp"
      class="form-text alert alert-info flex-fill"
    >
      <slot name="help" />
    </span>
  </div>
</template>

<script>
import { useId } from "vue";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faQuestionCircle as fasQuestionCircle } from "@fortawesome/free-solid-svg-icons";
import { faQuestionCircle as farQuestionCircle } from "@fortawesome/free-regular-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

library.add(fasQuestionCircle, farQuestionCircle);

export default {
  name: "OpenwbBaseSettingElement",
  components: {
    FontAwesomeIcon,
  },
  data() {
    return {
      uid: useId(),
      showHelp: false,
    };
  },
  mounted() {
    this.labelInputs();
  },
  updated() {
    this.labelInputs();
  },
  methods: {
    // name the input for screen readers, if it has no name of its own
    labelInputs() {
      if (this.$slots.title) {
        this.$el
          .querySelectorAll(
            ["input", "select", "textarea"].map((tag) => `.setting-control ${tag}:not([aria-label])`).join(),
          )
          .forEach((input) => input.setAttribute("aria-labelledby", `${this.uid}-title`));
      }
    },
    toggleHelp() {
      this.showHelp = !this.showHelp && this.$slots.help !== undefined;
    },
  },
};
</script>

<style scoped>
.setting {
  padding: 8px 0;
}

.setting > .col-form-label {
  padding-top: 10px;
  hyphens: auto;
  overflow-wrap: break-word;
}

/* Schalter und Zahlen brauchen wenig Platz und stehen immer rechts neben der Bezeichnung */
.setting:has(> .setting-control .switch, > .setting-control input[type="number"]) {
  flex-wrap: nowrap;
}

.setting:has(> .setting-control .switch, > .setting-control input[type="number"]):has(> .form-text) {
  flex-wrap: wrap;
}

.setting-control:has(.switch),
.setting-control:has(input[type="number"]) {
  flex: 0 0 auto;
  width: auto;
  max-width: 60%;
  margin-left: auto;
}

.setting-control:has(input[type="number"]) {
  width: 200px;
}

.setting > .col-form-label:has(+ .setting-control .switch),
.setting > .col-form-label:has(+ .setting-control input[type="number"]) {
  flex: 1 1 0;
  max-width: none;
  min-width: 0;
}

.form-text.alert {
  margin: 8px 5px 4px;
  font-size: 0.95rem;
}

.form-text.alert :deep(p:last-of-type) {
  margin-bottom: 0;
}
</style>
