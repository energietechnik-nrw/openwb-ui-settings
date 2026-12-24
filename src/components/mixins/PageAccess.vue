<script>
import navigation from "../../navigation";

export default {
  computed: {
    accessAllowed() {
      return (page) => {
        return this.$store.state.mqtt[`openWB/system/security/access/${page}`] === true;
      };
    },
    // pages the current user may open
    groups() {
      return navigation
        .map((group) => ({ ...group, pages: group.pages.filter((page) => this.accessAllowed(page.name)) }))
        .filter((group) => group.pages.length > 0);
    },
  },
};
</script>
