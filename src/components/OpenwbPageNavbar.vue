<template>
  <header
    class="page-nav"
    :class="{ open: menuOpen }"
  >
    <div class="nav-head">
      <a
        class="nav-brand"
        href="/openWB/web/"
      >
        openWB
      </a>
      <div id="info-target" />
      <div id="user-target" />
      <div id="message-target" />
    </div>
    <nav
      class="nav-menu"
      aria-label="Seiten"
    >
      <page-search :groups="groups" />
      <router-link
        v-if="accessAllowed('Status')"
        :to="{ name: 'Status' }"
        class="nav-entry group"
      >
        Status
      </router-link>
      <template
        v-for="group in groups"
        :key="group.title"
      >
        <button
          type="button"
          class="nav-entry group"
          :aria-expanded="openGroup === group.title"
          @click="openGroup = openGroup === group.title ? undefined : group.title"
        >
          {{ group.title }}
          <font-awesome-icon :icon="['fas', openGroup === group.title ? 'chevron-up' : 'chevron-down']" />
        </button>
        <template v-if="openGroup === group.title">
          <router-link
            v-for="page in group.pages"
            :key="page.name"
            :to="{ name: page.name }"
            class="nav-entry"
          >
            {{ page.title }}
          </router-link>
          <a
            v-if="
              group.title === 'Konfiguration' && accessAllowed('LegacySmartHomeConfiguration') && legacySmarthomeActive
            "
            href="modules/legacy_smart_home/smarthomeconfig.php"
            class="nav-entry"
            target="_blank"
          >
            SmartHome
          </a>
        </template>
      </template>
      <a
        class="nav-entry group"
        href="https://wiki.openwb.de/"
        target="_blank"
      >
        Wiki
        <font-awesome-icon :icon="['fas', 'external-link-alt']" />
      </a>
      <div class="nav-foot">
        <template v-if="accessAllowed('SystemConfiguration')">
          <openwb-system-reboot
            menu-item
            @send-command="$emit('sendCommand', $event)"
          />
          <openwb-system-shutdown
            menu-item
            @send-command="$emit('sendCommand', $event)"
          />
        </template>
        <theme-select />
      </div>
    </nav>
    <div class="nav-tabs-mobile">
      <button
        v-for="group in groups"
        :key="group.title"
        type="button"
        :class="{ active: (menuOpen ? openGroup : currentGroup) === group.title }"
        @click="toggleMenu(group.title)"
      >
        <font-awesome-icon
          :icon="['fas', group.icon]"
          size="lg"
        />
        {{ group.shortTitle }}
      </button>
    </div>
  </header>
</template>

<script>
import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faBolt as fasBolt,
  faChartColumn as fasChartColumn,
  faChevronDown as fasChevronDown,
  faChevronUp as fasChevronUp,
  faDesktop as fasDesktop,
  faExternalLinkAlt as fasExternalLinkAlt,
  faSliders as fasSliders,
  faTableCellsLarge as fasTableCellsLarge,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import ComponentState from "./mixins/ComponentState.vue";
import OpenwbSystemReboot from "./OpenwbSystemReboot.vue";
import OpenwbSystemShutdown from "./OpenwbSystemShutdown.vue";
import PageSearch from "./OpenwbPageSearch.vue";
import ThemeSelect from "./OpenwbPageThemeSelect.vue";

library.add(
  fasBolt,
  fasChartColumn,
  fasChevronDown,
  fasChevronUp,
  fasDesktop,
  fasExternalLinkAlt,
  fasSliders,
  fasTableCellsLarge,
);

// "name" is the name of the route and of the topic for the access rights
const navigation = [
  {
    title: "Auswertungen",
    shortTitle: "Auswertung",
    icon: "chart-column",
    pages: [
      { name: "ChargeLog", title: "Ladeprotokoll" },
      { name: "Chart", title: "Diagramme" },
    ],
  },
  {
    title: "Einstellungen",
    shortTitle: "Allgemein",
    icon: "sliders",
    pages: [
      { name: "GeneralConfiguration", title: "Allgemein" },
      { name: "DisplayConfiguration", title: "Display" },
      { name: "IdentificationConfiguration", title: "Identifikation" },
    ],
  },
  {
    title: "Ladeeinstellungen",
    shortTitle: "Laden",
    icon: "bolt",
    pages: [
      { name: "GeneralChargeConfiguration", title: "Übergreifendes" },
      { name: "SurplusChargeConfiguration", title: "Überschuss-Laden" },
      { name: "ActiveBatControlConfiguration", title: "Speichersteuerung" },
    ],
  },
  {
    title: "Konfiguration",
    shortTitle: "Geräte",
    icon: "table-cells-large",
    pages: [
      { name: "HardwareInstallation", title: "Geräte und Komponenten" },
      { name: "LoadManagementConfiguration", title: "Lastmanagement" },
      { name: "ForecastConfiguration", title: "PV-Prognose" },
      { name: "ElectricityPricesConfiguration", title: "Energiekosten" },
      { name: "ChargePointInstallation", title: "Ladepunkte" },
      { name: "VehicleConfiguration", title: "Fahrzeuge" },
      { name: "ConsumerConfiguration", title: "Verbraucher" },
      { name: "IoConfiguration", title: "Ein-/Ausgänge" },
    ],
  },
  {
    title: "System",
    shortTitle: "System",
    icon: "desktop",
    pages: [
      { name: "InstallAssistant", title: "Einrichtungsassistent" },
      { name: "CloudConfiguration", title: "openWB Cloud" },
      { name: "MqttBridgeConfiguration", title: "MQTT-Brücken" },
      { name: "DebugConfiguration", title: "Fehlersuche" },
      { name: "Support", title: "Support" },
      { name: "DataManagement", title: "Datenverwaltung" },
      { name: "SecurityConfiguration", title: "Sicherheit" },
      { name: "SystemConfiguration", title: "System" },
      { name: "TenantEnergyConfiguration", title: "Abrechnung" },
      { name: "LegalSettings", title: "Rechtliches" },
    ],
  },
];

export default {
  name: "OpenwbNavBar",
  components: {
    FontAwesomeIcon,
    OpenwbSystemReboot,
    OpenwbSystemShutdown,
    PageSearch,
    ThemeSelect,
  },
  mixins: [ComponentState],
  emits: ["sendCommand"],
  data() {
    return {
      mqttTopics: [
        { topic: "openWB/system/security/access/+", writeable: false },
        { topic: "openWB/general/legacy_smarthome_active", writeable: false },
      ],
      menuOpen: false,
      openGroup: undefined,
    };
  },
  computed: {
    accessAllowed() {
      return (page) => {
        return this.$store.state.mqtt[`openWB/system/security/access/${page}`] === true;
      };
    },
    legacySmarthomeActive() {
      return this.$store.state.mqtt["openWB/general/legacy_smarthome_active"] !== false;
    },
    groups() {
      return navigation
        .map((group) => ({ ...group, pages: group.pages.filter((page) => this.accessAllowed(page.name)) }))
        .filter((group) => group.pages.length > 0);
    },
    currentGroup() {
      return navigation.find((group) => group.pages.some((page) => page.name === this.$route.name))?.title;
    },
  },
  watch: {
    $route() {
      this.menuOpen = false;
      this.openGroup = this.currentGroup;
    },
  },
  methods: {
    toggleMenu(group) {
      this.menuOpen = !this.menuOpen || this.openGroup !== group;
      this.openGroup = group;
    },
  },
};
</script>

<style scoped>
.page-nav {
  position: fixed;
  z-index: 1030;
  inset: 0 auto 0 0;
  display: flex;
  flex-direction: column;
  width: 280px;
  border-right: 1px solid var(--line);
  background-color: var(--page);
}

.nav-head {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 72px;
  padding: 12px 16px 12px 28px;
}

.nav-brand {
  margin-right: auto;
  color: var(--ink);
  font-size: 1.5rem;
  font-weight: 700;
  text-decoration: none;
}

.nav-menu {
  display: flex;
  flex: 1;
  flex-direction: column;
  gap: 2px;
  padding: 0 16px 16px;
  overflow-y: auto;
}

.nav-entry {
  display: flex;
  flex: none;
  align-items: center;
  justify-content: space-between;
  min-height: 44px;
  padding: 0 12px 0 24px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--ink);
  text-align: left;
  text-decoration: none;
}

.nav-entry.group {
  padding-left: 12px;
  font-weight: 600;
}

.nav-entry:hover {
  background-color: var(--hover);
}

.nav-entry.router-link-active {
  background-color: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
}

.nav-foot {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: auto;
  padding-top: 24px;
}

.nav-foot :deep(.dropdown-item) {
  padding: 0 12px;
  border-radius: 8px;
  font-weight: normal;
}

.nav-foot :deep(.dropdown-item > span:last-child) {
  background-color: transparent !important;
  color: var(--muted) !important;
}

.nav-tabs-mobile {
  display: none;
}

@media (max-width: 991.98px) {
  .page-nav {
    inset: 0 0 auto;
    width: auto;
    border: 0;
  }

  .page-nav.open {
    bottom: 69px;
  }

  .nav-head {
    min-height: 60px;
    padding: 8px 16px;
  }

  .page-nav:not(.open) .nav-menu {
    display: none;
  }

  .nav-tabs-mobile {
    position: fixed;
    inset: auto 0 0;
    display: flex;
    height: 69px;
    padding: 4px;
    border-top: 1px solid var(--line);
    background-color: var(--surface);
  }

  .nav-tabs-mobile button {
    display: flex;
    flex: 1 1 0;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    border: 0;
    border-radius: 8px;
    background: none;
    color: var(--muted);
    font-size: 0.8rem;
  }

  .nav-tabs-mobile button.active {
    color: var(--accent);
    font-weight: 600;
  }
}
</style>
