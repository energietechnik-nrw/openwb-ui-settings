<template>
  <openwb-base-modal-dialog
    :show="showModalSave"
    title="Speichern"
    subtype="success"
    :prevent-close="true"
  >
    Einstellungen werden gespeichert...
  </openwb-base-modal-dialog>
  <openwb-base-modal-dialog
    :show="showModalReset"
    title="Änderungen verwerfen"
    subtype="warning"
    :buttons="[{ text: 'Ok', event: 'confirm', subtype: 'warning' }]"
    @modal-result="handleModalReset"
  >
    Willst Du die nicht gespeicherten Änderungen wirklich verwerfen?
  </openwb-base-modal-dialog>
  <openwb-base-modal-dialog
    :show="showModalDefaults"
    title="Werkseinstellungen"
    subtype="danger"
    :buttons="[{ text: 'Ok', event: 'confirm', subtype: 'danger' }]"
    @modal-result="handleModalDefaults"
  >
    Willst Du wirklich alle Werte dieser Seite auf die Werkseinstellungen zurücksetzen?
  </openwb-base-modal-dialog>
  <div class="submit-bar">
    <button
      :id="saveId"
      type="button"
      class="btn"
      :class="[{ disabled: saveDisabled }, saveDisabled ? 'btn-outline-success' : 'btn-success']"
      :disabled="saveDisabled"
      @click="saveSettings"
    >
      {{ saveLabel }}
    </button>
    <button
      v-if="!hideReset"
      :id="resetId"
      type="button"
      class="btn"
      :class="[{ disabled: resetDisabled }, resetDisabled ? 'btn-outline-warning' : 'btn-warning']"
      :disabled="resetDisabled"
      @click="showResetModal"
    >
      {{ resetLabel }}
    </button>
    <button
      v-if="!hideDefaults"
      :id="defaultsId"
      type="button"
      class="btn"
      :class="[{ disabled: defaultsDisabled }, defaultsDisabled ? 'btn-outline-danger' : 'btn-danger']"
      :disabled="defaultsDisabled"
      @click="showDefaultsModal"
    >
      {{ defaultsLabel }}
    </button>
  </div>
</template>

<script>
export default {
  name: "OpenwbSubmitButtons",
  props: {
    formName: { type: String, default: undefined },
    hideReset: { type: Boolean, default: false },
    // set to defaults not implemented yet
    hideDefaults: { type: Boolean, default: true },
    saveLabel: { type: String, default: "Speichern" },
    saveDisabled: { type: Boolean, default: false },
    saveId: { type: String, default: "saveSettingsBtn" },
    resetLabel: { type: String, default: "Änderungen verwerfen" },
    resetDisabled: { type: Boolean, default: false },
    resetId: { type: String, default: "modalResetBtn" },
    defaultsLabel: { type: String, default: "Werkseinstellungen" },
    defaultsDisabled: { type: Boolean, default: false },
    defaultsId: { type: String, default: "modalDefaultsBtn" },
  },
  emits: ["reset", "defaults", "save"],
  data() {
    return {
      showModalReset: false,
      showModalDefaults: false,
    };
  },
  computed: {
    showModalSave() {
      return this.$store.state.local.savingData && this.$store.state.local.preventSavingModal === false;
    },
  },
  methods: {
    showResetModal() {
      this.showModalReset = true;
    },
    handleModalReset(event) {
      this.showModalReset = false;
      if (event == "confirm") {
        this.$emit("reset");
      }
    },
    showDefaultsModal() {
      this.showModalDefaults = true;
    },
    handleModalDefaults(event) {
      this.showModalDefaults = false;
      if (event == "confirm") {
        this.$emit("defaults");
      }
    },
    saveSettings() {
      if (this.formName) {
        let myForm = document.forms[this.formName];
        if (!myForm.reportValidity()) {
          console.debug("form invalid");
          return;
        }
      } else {
        console.debug("no form to validate");
      }
      this.$emit("save");
    },
  },
};
</script>

<style scoped>
.submit-bar {
  position: sticky;
  z-index: 10;
  bottom: 0;
  display: flex;
  flex-direction: row-reverse;
  gap: 12px;
  margin: 0 -32px;
  padding: 12px 32px;
  border-top: 1px solid var(--line);
  background-color: var(--page);
}

@media (max-width: 991.98px) {
  .submit-bar {
    bottom: 69px;
    margin: 0 -12px;
    padding: 12px;
  }

  .submit-bar .btn {
    flex: 1 1 auto;
  }
}
</style>
