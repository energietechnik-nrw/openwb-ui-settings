<template>
  <input
    v-model.trim="query"
    type="search"
    class="form-control search"
    placeholder="Einstellung suchen"
    aria-label="Einstellung suchen"
    @focus="loadTitles"
  />
  <div
    v-if="query"
    class="results"
  >
    <router-link
      v-for="result in results"
      :key="result.page + result.title"
      :to="{ name: result.page }"
      class="result"
      @click="query = ''"
    >
      {{ result.title }}
      <small>{{ result.pageTitle }}</small>
    </router-link>
    <span
      v-if="results.length === 0"
      class="result"
    >
      Keine Einträge gefunden.
    </span>
  </div>
</template>

<script>
// The titles are read from the source of the pages, so the search needs no list of its own.
const sources = import.meta.glob("../views/*.vue", { query: "?raw", import: "default" });

export default {
  name: "OpenwbPageSearch",
  props: {
    groups: { type: Array, required: true },
  },
  data() {
    return {
      query: "",
      titles: {},
    };
  },
  computed: {
    results() {
      const query = this.query.toLowerCase();
      return this.groups
        .flatMap((group) =>
          group.pages.flatMap((page) => [
            { title: page.title, page: page.name, pageTitle: group.title },
            ...(this.titles[page.name] ?? []).map((title) => ({ title, page: page.name, pageTitle: page.title })),
          ]),
        )
        .filter((entry) => entry.title.toLowerCase().includes(query))
        .slice(0, 12);
    },
  },
  methods: {
    async loadTitles() {
      if (Object.keys(this.titles).length > 0) {
        return;
      }
      const titles = {};
      for (const [path, load] of Object.entries(sources)) {
        const source = (await load()).replace(/<openwb-base-modal-dialog[^>]*>/g, "");
        const matches = [...source.matchAll(/\stitle="([^"]+)"/g)].map((match) => match[1]);
        titles[path.match(/(\w+)\.vue$/)[1]] = [...new Set(matches)];
      }
      this.titles = titles;
    },
  },
};
</script>

<style scoped>
.search {
  flex: none;
  margin-bottom: 8px;
  background-color: var(--surface);
}

.results {
  display: flex;
  flex-direction: column;
  margin-bottom: 8px;
  border-radius: 8px;
  background-color: var(--surface);
}

.result {
  padding: 8px 12px;
  border-radius: 8px;
  color: var(--ink);
  text-decoration: none;
}

a.result:hover {
  background-color: var(--hover);
}

.result small {
  display: block;
  color: var(--muted);
}
</style>
