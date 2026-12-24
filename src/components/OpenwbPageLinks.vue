<template>
  <section
    v-for="group in groups"
    :key="group.title"
  >
    <h2>{{ group.title }}</h2>
    <div class="links">
      <router-link
        v-for="page in group.pages"
        :key="page.name"
        :to="{ name: page.name }"
      >
        {{ page.title }}
        <span v-if="summaries[page.name]">{{ summaries[page.name] }}</span>
      </router-link>
    </div>
  </section>
</template>

<script>
import ComponentState from "./mixins/ComponentState.vue";
import PageAccess from "./mixins/PageAccess.vue";

const CONFIG = "openWB/general/chargemode_config";

export default {
  name: "OpenwbPageLinks",
  mixins: [ComponentState, PageAccess],
  data() {
    return {
      mqttTopics: [
        { topic: `${CONFIG}/surplus/vehicle/switch_on_threshold`, writeable: false },
        { topic: `${CONFIG}/surplus/vehicle/switch_off_threshold`, writeable: false },
        { topic: `${CONFIG}/bat/mode`, writeable: false },
        { topic: "openWB/general/extern", writeable: false },
        { topic: "openWB/optional/ep/flexible_tariff/provider", writeable: false },
        { topic: "openWB/optional/forecast/provider", writeable: false },
        { topic: "openWB/optional/int_display/active", writeable: false },
        { topic: "openWB/optional/rfid/active", writeable: false },
        { topic: "openWB/system/version", writeable: false },
      ],
    };
  },
  computed: {
    // the most important current settings, visible without opening the page
    summaries() {
      const state = this.$store.state.mqtt;
      const yesNo = (value) => (value === undefined ? undefined : value ? "An" : "Aus");
      const kW = (topic) => (state[topic] === undefined ? "-" : (state[topic] / 1000).toLocaleString());
      const surplus = `${CONFIG}/surplus/vehicle`;
      return {
        SurplusChargeConfiguration: `Ein ${kW(`${surplus}/switch_on_threshold`)} kW, Aus ${kW(`${surplus}/switch_off_threshold`)} kW`,
        ActiveBatControlConfiguration: {
          ev_mode: "Vorrang: Fahrzeuge/Verbraucher",
          bat_mode: "Vorrang: Speicher",
          min_soc_bat_mode: "Vorrang: nach SoC des Speichers",
        }[state[`${CONFIG}/bat/mode`]],
        ElectricityPricesConfiguration: state["openWB/optional/ep/flexible_tariff/provider"]?.name,
        ForecastConfiguration: state["openWB/optional/forecast/provider"]?.name,
        GeneralConfiguration: { true: "secondary", false: "primary" }[state["openWB/general/extern"]],
        DisplayConfiguration: yesNo(state["openWB/optional/int_display/active"]),
        IdentificationConfiguration: yesNo(state["openWB/optional/rfid/active"]),
        SystemConfiguration: state["openWB/system/version"],
      };
    },
  },
};
</script>

<style scoped>
h2 {
  margin: 28px 4px 10px;
}

.links {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 210px), 1fr));
  gap: 8px 12px;
}

@media (max-width: 575.98px) {
  .links {
    grid-template-columns: 1fr 1fr;
  }
}

.links a {
  display: flex;
  flex-direction: column;
  justify-content: center;
  min-height: 60px;
  padding: 8px 16px;
  border-radius: 10px;
  background-color: var(--surface);
  color: var(--ink);
  font-weight: 600;
  text-decoration: none;
  hyphens: auto;
}

.links a:hover {
  background-color: var(--hover);
}

.links span {
  color: var(--muted);
  font-size: 0.9rem;
  font-weight: normal;
}
</style>
