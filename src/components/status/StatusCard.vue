<template>
  <article
    class="tile"
    :class="{ open: showDetails }"
  >
    <component
      :is="settingsAllowed ? 'router-link' : 'div'"
      :to="settingsAllowed ? settings : undefined"
      class="tile-main"
    >
      <h3><slot name="header-left"></slot></h3>
      <span class="tile-value"><slot name="header-right"></slot></span>
    </component>
    <button
      type="button"
      class="tile-state"
      :class="`text-${stateClass}`"
      :title="`Status: ${stateLabel}`"
      :aria-label="`Status: ${stateLabel}, Details`"
      :aria-expanded="showDetails"
      @click="showDetails = !showDetails"
    >
      <font-awesome-icon :icon="stateIcon" />
    </button>
    <p
      v-if="state > 0"
      class="tile-message"
      :class="`text-${stateClass}`"
    >
      {{ stateMessage }}
    </p>
    <div
      v-if="showDetails"
      class="tile-details"
    >
      <slot></slot>
      <openwb-base-alert
        v-if="stateMessage"
        :subtype="stateClass"
      >
        <font-awesome-icon :icon="stateIcon" />
        Modulmeldung:
        <br v-if="hasMessageLineBreaks" /><!-- looks better for flexible tariff + GridFee -->
        <span style="white-space: pre-wrap">
          {{ stateMessage }}
        </span>
      </openwb-base-alert>
      <div
        v-if="componentId !== undefined"
        class="text-right"
      >
        ID: {{ componentId }}
      </div>
    </div>
  </article>
</template>

<script>
import { library } from "@fortawesome/fontawesome-svg-core";
import {
  faCheckCircle as fasCheckCircle,
  faExclamationTriangle as fasExclamationTriangle,
  faTimesCircle as fasTimesCircle,
  faQuestionCircle as fasQuestionCircle,
} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

library.add(fasCheckCircle, fasExclamationTriangle, fasTimesCircle, fasQuestionCircle);

export default {
  name: "StatusCard",
  components: {
    FontAwesomeIcon,
  },
  props: {
    subtype: {
      type: String,
      required: true,
    },
    state: {
      type: Number,
      required: false,
      default: 0,
    },
    stateMessage: {
      type: String,
      required: false,
      default: undefined,
    },
    // route to the settings of this component
    settings: {
      type: Object,
      required: false,
      default: undefined,
    },
    componentId: {
      type: Number,
      required: false,
      default: undefined,
    },
  },
  data() {
    return {
      showDetails: false,
    };
  },
  computed: {
    settingsAllowed() {
      return (
        this.settings !== undefined &&
        this.$store.state.mqtt[`openWB/system/security/access/${this.settings.name}`] === true
      );
    },
    stateClass() {
      switch (this.state) {
        case 0:
          return "success";
        case 1:
          return "warning";
        case 2:
          return "danger";
        default:
          return "dark"; // Default case for all other values
      }
    },
    stateIcon() {
      switch (this.state) {
        case 0:
          return ["fas", "check-circle"];
        case 1:
          return ["fas", "exclamation-triangle"];
        case 2:
          return ["fas", "times-circle"];
        default:
          return ["fas", "question-circle"];
      }
    },
    stateLabel() {
      switch (this.state) {
        case 0:
          return "OK";
        case 1:
          return "Warnung";
        case 2:
          return "Fehler";
        default:
          return "Unbekannt";
      }
    },
    hasMessageLineBreaks() {
      return this.stateMessage.includes("\n"); // Prüft auf Zeilenumbrüche
    },
  },
};
</script>

<style scoped>
.tile {
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
  border-radius: 10px;
  background-color: var(--surface);
}

.tile.open {
  grid-column: 1 / -1;
}

.tile-main {
  display: flex;
  flex: 1 1 0;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  min-width: 0;
  min-height: 56px;
  padding: 6px 0 6px 14px;
  color: inherit;
  text-decoration: none;
}

a.tile-main:hover,
.tile-state:hover {
  background-color: var(--hover);
}

h3 {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  margin: 0;
  font-size: 1rem;
  font-weight: 600;
  hyphens: auto;
}

.tile-value {
  flex: none;
  font-size: 1.15rem;
  font-weight: 700;
}

.tile-value :deep(.pill) {
  color: var(--muted);
  font-size: 0.85rem;
  font-weight: normal;
}

.tile-state {
  width: 48px;
  border: 0;
  background: none;
  font-size: 1.1rem;
}

.tile-message {
  flex: 1 0 100%;
  margin: 0;
  padding: 0 14px 10px;
  font-size: 0.9rem;
}

.tile-details {
  flex: 1 0 100%;
  min-width: 0;
  padding: 4px 14px 14px;
}
</style>
