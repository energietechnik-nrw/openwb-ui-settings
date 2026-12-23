<template>
  <openwb-base-button-row
    v-model="theme"
    :buttons="[
      { buttonValue: null, text: 'System' },
      { buttonValue: 'light', text: 'Hell' },
      { buttonValue: 'dark', text: 'Dunkel' },
    ]"
    uid="theme"
    class="mt-2"
  />
</template>

<script>
import OpenwbBaseButtonRow from "./OpenwbBaseButtonRow.vue";

const systemDark = window.matchMedia("(prefers-color-scheme: dark)");

export default {
  name: "OpenwbPageThemeSelect",
  components: { OpenwbBaseButtonRow },
  data() {
    return {
      // same key as the web theme "Koala", so both share the selection
      theme: localStorage.getItem("theme"),
    };
  },
  watch: {
    theme(newValue) {
      if (newValue) {
        localStorage.setItem("theme", newValue);
      } else {
        localStorage.removeItem("theme");
      }
      this.applyTheme();
    },
  },
  created() {
    this.applyTheme();
    systemDark.addEventListener("change", this.applyTheme);
  },
  beforeUnmount() {
    systemDark.removeEventListener("change", this.applyTheme);
  },
  methods: {
    applyTheme() {
      document.documentElement.dataset.theme = this.theme ?? (systemDark.matches ? "dark" : "light");
    },
  },
};
</script>
