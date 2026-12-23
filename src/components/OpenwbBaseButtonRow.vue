<template>
  <div class="btn-group btn-block btn-group-toggle">
    <label
      v-for="button in buttons"
      :key="button.buttonValue"
      class="btn"
      :class="[
        { active: modelValue === button.buttonValue },
        { disabled: disabled || button.disabled },
        button.class ? button.class : 'btn-outline-info',
      ]"
      :for="`${uid}-${button.buttonValue}`"
    >
      <span>
        <input
          :id="`${uid}-${button.buttonValue}`"
          v-model="value"
          type="radio"
          :value="button.buttonValue"
          v-bind="$attrs"
          :disabled="disabled || button.disabled"
          @click="$emit('button-click', button.buttonValue)"
        />
        <slot :name="'label-' + button.buttonValue">
          {{ button.text }}
        </slot>
      </span>
    </label>
  </div>
</template>

<script>
export default {
  name: "OpenwbButtonRow",
  inheritAttrs: false,
  props: {
    buttons: { type: Array, required: true },
    modelValue: { type: [String, Number, Boolean], default: null },
    disabled: { type: Boolean, default: false },
    uid: { type: String, required: true },
  },
  emits: ["update:modelValue", "button-click"],
  computed: {
    value: {
      get() {
        return this.modelValue;
      },
      set(newValue) {
        this.$emit("update:modelValue", newValue);
      },
    },
  },
};
</script>

<style scoped>
.btn-group {
  gap: 2px;
  padding: 3px;
  border-radius: 9px;
  background-color: var(--field);
}

.btn-group + .btn-group {
  margin-top: 0;
}

.btn-group .btn {
  display: flex;
  flex: 1 1 10px; /* make buttons the same size */
  align-items: center;
  justify-content: center;
  margin: 0 !important;
  min-height: 40px;
  padding: 4px 6px;
  border: 0 !important;
  border-radius: 7px !important;
  font-weight: normal;
  line-height: 1.2;
}

.btn-group .btn.active {
  background-color: var(--accent) !important;
  color: var(--on-accent) !important;
  font-weight: 600;
}

.btn-group .btn:focus-within:has(:focus-visible) {
  outline: 3px solid #5c93d1;
}
</style>
