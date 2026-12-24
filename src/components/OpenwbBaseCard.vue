<template>
  <div
    class="card"
    :class="['border-' + subtype, { linked }]"
  >
    <div
      v-if="title !== undefined || $slots.header"
      class="card-header py-1"
      :class="['bg-' + subtype, { clickable: collapsible }]"
      @click="toggleBody"
    >
      <div class="form-group mb-0">
        <div class="form-row vaRow mb-0">
          <div class="col">
            <div
              :id="`${uid}-title`"
              class="header-left-wrapper"
            >
              <slot
                name="header"
                :collapsed="isCollapsed"
              >
                {{ title }}
              </slot>
            </div>
          </div>
        </div>
      </div>
      <div class="card-actions ml-4">
        <div
          v-if="$slots.actions"
          class="card-actions mr-2"
        >
          <slot
            name="actions"
            :collapsed="isCollapsed"
          />
        </div>
        <button
          v-if="collapsible"
          type="button"
          class="toggle"
          :aria-labelledby="`${uid}-title`"
          :aria-expanded="!isCollapsed"
        >
          <font-awesome-icon :icon="isCollapsed ? ['fas', 'chevron-right'] : ['fas', 'chevron-down']" />
        </button>
      </div>
    </div>
    <div
      v-if="isCollapsed === false"
      class="card-body"
      :class="[
        title == undefined && !$slots.header ? 'border-radius-top-inherit' : '',
        $slots.footer ? '' : 'border-radius-bottom-inherit',
        'bg-' + bodyBg,
      ]"
      v-bind="$attrs"
    >
      <slot />
    </div>
    <div
      v-if="$slots.footer && isCollapsed === false"
      class="card-footer"
    >
      <slot name="footer" />
    </div>
  </div>
</template>

<script>
import { useId } from "vue";
import { library } from "@fortawesome/fontawesome-svg-core";
import { faChevronRight as fasChevronRight, faChevronDown as fasChevronDown } from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/vue-fontawesome";

library.add(fasChevronRight, fasChevronDown);

export default {
  name: "OpenwbCard",
  components: {
    FontAwesomeIcon,
  },
  inheritAttrs: false,
  props: {
    title: { type: String, default: undefined },
    subtype: {
      validator: function (value) {
        return (
          [
            "info",
            "success",
            "warning",
            "danger",
            "primary",
            "secondary",
            "light",
            "dark",
            "pink",
            "purple",
            "white",
          ].indexOf(value) !== -1
        );
      },
      default: "secondary",
    },
    bodyBg: {
      validator: function (value) {
        return (
          [
            "info",
            "success",
            "warning",
            "danger",
            "primary",
            "secondary",
            "light",
            "dark",
            "pink",
            "purple",
            "white",
          ].indexOf(value) !== -1
        );
      },
      default: "light",
    },
    collapsible: { type: Boolean, default: false },
    collapsed: { type: Boolean, default: false },
    // target of a direct link: opened and scrolled into view
    linked: { type: Boolean, default: false },
  },
  emits: ["collapsed", "expanded"],
  data() {
    return {
      uid: useId(),
      isCollapsed: this.collapsible && this.collapsed && !this.linked,
    };
  },
  watch: {
    linked: "showLinked",
  },
  mounted() {
    this.showLinked();
  },
  methods: {
    showLinked() {
      if (this.linked) {
        this.isCollapsed = false;
        this.$nextTick(() => {
          // the innermost linked card is the target
          if (!this.$el.querySelector(".linked")) {
            this.$el.scrollIntoView?.();
          }
        });
      }
    },
    toggleBody() {
      if (this.collapsible === true) {
        this.isCollapsed = !this.isCollapsed;
        this.$emit(this.isCollapsed ? "collapsed" : "expanded");
      }
    },
  },
};
</script>

<style scoped>
.card {
  scroll-margin-top: 84px;
  margin-bottom: 1.5rem;
}

.card :deep(.card) {
  margin-bottom: 0.75rem;
}

.card :deep(.card:last-of-type) {
  margin-bottom: 0;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  min-height: 56px;
  border-bottom: none;
  font-size: 1.1rem;
  font-weight: 600;
}

.card-header > .form-group {
  flex: 1 1 0;
  min-width: 0;
  hyphens: auto;
  overflow-wrap: break-word;
}

.card-header + .card-body {
  padding-top: 0.25rem;
}

.card-header.clickable:hover {
  background-color: var(--hover) !important;
  border-radius: inherit;
}

.toggle {
  width: 44px;
  height: 44px;
  margin-right: -12px;
  border: 0;
  background: none;
  color: inherit;
}

.card-actions {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  font-size: 1rem;
  font-weight: normal;
}

.card-actions :deep(.pill) {
  padding: 2px 10px;
  border-radius: 12px;
  background-color: var(--field);
  color: var(--ink);
}

@media (max-width: 575.98px) {
  .card-header,
  .card-body {
    padding-right: 1rem;
    padding-left: 1rem;
  }

  .card-header > .card-actions {
    margin-left: 0.5rem !important;
  }
}

.header-left-wrapper {
  display: flex;
  align-items: center;
  gap: 0.6rem;
}
</style>
