<template>
  <openwb-base-setting-element>
    <template #title>
      <slot name="title">{{ title }}</slot>
    </template>
    <template
      v-if="$slots.help"
      #help
    >
      <slot name="help" />
    </template>
    <template #default>
      <label
        v-if="isSwitch"
        class="switch"
      >
        <span class="switch-text">{{ buttons.find((button) => button.buttonValue === value).text }}</span>
        <input
          v-model="value"
          type="checkbox"
          role="switch"
          :aria-label="title"
          :disabled="disabled"
          v-bind="$attrs"
          @change="$emit('button-click', $event.target.checked)"
        />
      </label>
      <div
        v-else
        ref="container"
        class="btn-group-multi"
      >
        <openwb-base-button-row
          v-for="(row, index) in buttonRows"
          :key="index"
          :buttons="row"
          :uid="uid"
          :model-value="value"
          :disabled="disabled"
          v-bind="$attrs"
          @update:model-value="value = $event"
          @button-click="$emit('button-click', $event)"
        >
          <!-- Forward all label slots -->
          <template
            v-for="btn in row"
            #[`label-${btn.buttonValue}`]="slotProps"
          >
            <slot
              :name="`label-${btn.buttonValue}`"
              v-bind="slotProps"
            />
          </template>
        </openwb-base-button-row>
      </div>
    </template>
  </openwb-base-setting-element>
</template>

<script>
import OpenwbBaseSettingElement from "./OpenwbBaseSettingElement.vue";
import OpenwbBaseButtonRow from "./OpenwbBaseButtonRow.vue";
import BaseSettingComponents from "./mixins/BaseSettingComponents.vue";

export default {
  name: "OpenwbButtonGroupInput",
  components: {
    OpenwbBaseSettingElement,
    OpenwbBaseButtonRow,
  },
  mixins: [BaseSettingComponents],
  inheritAttrs: false,
  props: {
    title: { type: String, required: false, default: "" },
    modelValue: { type: [String, Number, Boolean], default: undefined },
    buttons: { type: Array, required: true },
    disabled: { type: Boolean, required: false, default: false },
    maxButtonsPerRow: { type: Number, default: Number.POSITIVE_INFINITY },
  },
  emits: ["update:modelValue", "button-click"],
  data() {
    return {
      containerWidth: 0,
    };
  },
  computed: {
    value: {
      get() {
        return this.modelValue;
      },
      set(newValue) {
        this.$emit("update:modelValue", newValue);
      },
    },
    // Ja/Nein und An/Aus als Schalter, alles andere als Auswahl nebeneinander
    isSwitch() {
      return (
        typeof this.value === "boolean" &&
        this.buttons.length === 2 &&
        this.buttons.every((button) => ["Nein", "Ja", "Aus", "An"].includes(button.text) && !button.disabled)
      );
    },
    maxButtonsPerRowAuto() {
      if (this.containerWidth <= 200) return 1;
      if (this.containerWidth <= 360) return 2;
      if (this.containerWidth <= 550) return 3;
      return Infinity;
    },
    buttonRows() {
      const rows = [];
      for (let i = 0; i < this.buttons.length; i += this.maxButtonsPerRowAuto) {
        rows.push(this.buttons.slice(i, i + this.maxButtonsPerRowAuto));
      }
      return rows;
    },
    screenSizeXs() {
      return this.containerWidth <= 360;
    },
    screenSizeSm() {
      return this.containerWidth <= 550;
    },
    screenSizeMd() {
      return this.containerWidth <= 1024;
    },
  },
  mounted() {
    this.updateContainerWidth();
    window.addEventListener("resize", this.updateContainerWidth);
  },
  beforeUnmount() {
    window.removeEventListener("resize", this.updateContainerWidth);
  },
  methods: {
    updateContainerWidth() {
      const containerElement = this.$refs.container;
      if (containerElement) {
        this.containerWidth = containerElement.offsetWidth;
      }
    },
  },
};
</script>

<style scoped>
.btn-group-multi {
  width: 100%;
}

.switch {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 12px;
  width: 100%;
  min-height: 44px;
  margin: 0 5px;
  cursor: pointer;
}

.switch-text {
  color: var(--muted);
}

.switch input {
  position: relative;
  flex: none;
  width: 54px;
  height: 32px;
  margin: 0;
  border-radius: 16px;
  background-color: var(--off);
  appearance: none;
  cursor: inherit;
  transition: background-color 0.15s;
}

.switch input::before {
  content: "";
  position: absolute;
  inset: 3px auto auto 3px;
  width: 26px;
  height: 26px;
  border-radius: 50%;
  background-color: #fff;
  transition: transform 0.15s;
}

.switch input:checked {
  background-color: var(--accent);
}

.switch input:checked::before {
  transform: translateX(22px);
}

.switch input:disabled {
  opacity: 0.5;
}
</style>
