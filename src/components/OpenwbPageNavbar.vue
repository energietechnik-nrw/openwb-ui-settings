<template>
  <header class="page-nav">
    <router-link
      :to="{ name: 'Status' }"
      class="nav-brand"
      title="Zur Übersicht"
    >
      openWB
    </router-link>
    <nav
      class="nav-areas"
      aria-label="Bereiche"
      @keydown.esc="openGroup = undefined"
    >
      <router-link
        v-if="accessAllowed('Status')"
        :to="{ name: 'Status' }"
        class="nav-area"
      >
        <font-awesome-icon :icon="['fas', 'house']" />
        Übersicht
      </router-link>
      <button
        v-for="group in groups"
        :key="group.title"
        type="button"
        class="nav-area"
        :class="{ active: (openGroup ?? currentGroup) === group.title }"
        :aria-expanded="openGroup === group.title"
        @click="openGroup = openGroup === group.title ? undefined : group.title"
      >
        <font-awesome-icon :icon="['fas', group.icon]" />
        {{ group.title }}
      </button>
      <div
        v-if="openGroup"
        class="nav-panel"
      >
        <router-link
          v-for="page in groups.find((group) => group.title === openGroup).pages"
          :key="page.name"
          :to="{ name: page.name }"
          class="nav-entry"
          @click="openGroup = undefined"
        >
          {{ page.title }}
        </router-link>
        <a
          v-if="openGroup === 'Anlage' && accessAllowed('LegacySmartHomeConfiguration') && legacySmarthomeActive"
          href="modules/legacy_smart_home/smarthomeconfig.php"
          class="nav-entry"
          target="_blank"
        >
          SmartHome
        </a>
        <div
          v-if="openGroup === 'System'"
          class="nav-foot"
        >
          <a
            class="nav-entry"
            href="https://wiki.openwb.de/"
            target="_blank"
          >
            Wiki
          </a>
          <a
            class="nav-entry"
            href="/openWB/web/"
          >
            Hauptseite
          </a>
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
      </div>
    </nav>
    <page-search :groups="groups" />
    <div id="info-target" />
    <div id="user-target" />
    <div id="message-target" />
  </header>
  <div
    v-if="openGroup"
    class="nav-backdrop"
    @click="openGroup = undefined"
  />
</template>

<script>
import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faBolt as fasBolt,
  faChargingStation as fasChargingStation,
  faChartColumn as fasChartColumn,
  faHouse as fasHouse,
  faSliders as fasSliders,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";
import navigation from "../navigation";
import ComponentState from "./mixins/ComponentState.vue";
import PageAccess from "./mixins/PageAccess.vue";
import OpenwbSystemReboot from "./OpenwbSystemReboot.vue";
import OpenwbSystemShutdown from "./OpenwbSystemShutdown.vue";
import PageSearch from "./OpenwbPageSearch.vue";
import ThemeSelect from "./OpenwbPageThemeSelect.vue";

library.add(fasBolt, fasChargingStation, fasChartColumn, fasHouse, fasSliders);

export default {
  name: "OpenwbNavBar",
  components: {
    FontAwesomeIcon,
    OpenwbSystemReboot,
    OpenwbSystemShutdown,
    PageSearch,
    ThemeSelect,
  },
  mixins: [ComponentState, PageAccess],
  emits: ["sendCommand"],
  data() {
    return {
      mqttTopics: [
        { topic: "openWB/system/security/access/+", writeable: false },
        { topic: "openWB/general/legacy_smarthome_active", writeable: false },
      ],
      openGroup: undefined,
    };
  },
  computed: {
    legacySmarthomeActive() {
      return this.$store.state.mqtt["openWB/general/legacy_smarthome_active"] !== false;
    },
    currentGroup() {
      return navigation.find((group) => group.pages.some((page) => page.name === this.$route.name))?.title;
    },
  },
};
</script>

<style scoped>
.page-nav {
  position: fixed;
  z-index: 1030;
  inset: 0 0 auto;
  display: flex;
  align-items: center;
  gap: 10px;
  height: 68px;
  padding: 0 24px;
  border-bottom: 1px solid var(--line);
  background-color: var(--surface);
}

.nav-brand {
  margin-right: 12px;
  line-height: 44px;
  color: var(--ink);
  font-size: 1.4rem;
  font-weight: 700;
  text-decoration: none;
}

.nav-areas {
  position: relative;
  display: flex;
  gap: 2px;
  margin-right: auto;
}

.nav-area {
  display: flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  padding: 0 14px;
  border: 0;
  border-radius: 8px;
  background: none;
  color: var(--ink);
  text-decoration: none;
}

.nav-area:hover,
.nav-entry:hover {
  background-color: var(--hover);
}

.nav-area.active,
.nav-area.router-link-active {
  color: var(--accent);
  font-weight: 600;
}

.nav-area[aria-expanded="true"] {
  background-color: var(--field);
}

.nav-panel {
  position: absolute;
  top: calc(100% + 12px);
  left: 0;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 4px;
  width: 520px;
  padding: 12px;
  border-radius: 12px;
  background-color: var(--surface);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.25);
}

.nav-entry {
  display: flex;
  align-items: center;
  min-height: 48px;
  padding: 0 14px;
  border-radius: 8px;
  color: var(--ink);
  text-decoration: none;
}

.nav-entry.router-link-active {
  background-color: var(--accent);
  color: var(--on-accent);
  font-weight: 600;
}

.nav-foot {
  display: grid;
  grid-column: 1 / -1;
  grid-template-columns: subgrid;
  margin-top: 8px;
  padding-top: 8px;
  border-top: 1px solid var(--line);
}

.nav-foot > :last-child {
  grid-column: 1 / -1;
}

.nav-foot :deep(.dropdown-item) {
  min-height: 48px;
  padding: 0 4px;
  border-radius: 8px;
  font-weight: normal;
}

.nav-foot :deep(.dropdown-item > span:last-child) {
  background-color: transparent !important;
  color: var(--muted) !important;
}

.nav-backdrop {
  position: fixed;
  z-index: 1020;
  inset: 0;
  background-color: rgba(0, 0, 0, 0.35);
}

@media (max-width: 991.98px) {
  .page-nav {
    height: 60px;
    padding: 0 12px;
  }

  .nav-brand {
    margin-right: 0;
    font-size: 1.25rem;
  }

  .nav-areas {
    position: fixed;
    inset: auto 0 0;
    height: 69px;
    padding: 4px;
    border-top: 1px solid var(--line);
    background-color: var(--surface);
  }

  .nav-area {
    flex: 1 1 0;
    flex-direction: column;
    justify-content: center;
    gap: 6px;
    min-width: 0;
    padding: 0;
    color: var(--muted);
    font-size: 0.8rem;
  }

  .nav-panel {
    inset: auto 0 69px;
    width: auto;
    max-height: calc(100vh - 140px);
    border-radius: 16px 16px 0 0;
    box-shadow: none;
    overflow-y: auto;
  }
}
</style>
