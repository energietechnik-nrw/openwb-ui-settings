<template>
  <figure class="diagram">
    <div class="plot">
      <svg
        viewBox="0 0 1000 300"
        preserveAspectRatio="none"
        role="img"
        aria-label="Das Laden startet nach der Wartezeit über der Einschaltschwelle und endet nach der Wartezeit über der Abschaltschwelle."
      >
        <rect
          :x="x(times.start)"
          :width="x(times.end - times.start)"
          height="300"
        />
        <path
          class="zero"
          :d="`M0 ${y(0)}H1000`"
        />
        <path
          class="on"
          :d="`M0 ${y(on)}H1000`"
        />
        <path
          class="off"
          :d="`M0 ${y(-off)}H1000`"
        />
        <path
          class="power"
          :d="`M${curve}`"
        />
      </svg>
      <span class="top left">Einspeisung</span>
      <span class="bottom right">Netzbezug</span>
      <span
        class="right on"
        :style="{ top: `calc(${y(on) / 3}% - 24px)` }"
      >
        Start ab {{ format(switchOnThreshold) }} kW
      </span>
      <span
        class="left off"
        :style="{ top: `calc(${y(-off) / 3}% + 6px)` }"
      >
        Stopp ab {{ format(switchOffThreshold) }} kW
      </span>
    </div>
    <div class="phases">
      <span :style="{ flexGrow: times.above }" />
      <span
        class="on"
        :style="{ flexGrow: times.start - times.above }"
        >{{ switchOnDelay }}&nbsp;s</span
      >
      <span
        class="charging"
        :style="{ flexGrow: times.below - times.start }"
        >Fahrzeug lädt</span
      >
      <span
        class="off"
        :style="{ flexGrow: times.end - times.below }"
        >{{ switchOffDelay }}&nbsp;s</span
      >
      <span :style="{ flexGrow: times.total - times.end }" />
    </div>
  </figure>
</template>

<script>
const clamp = (value, min, max) => Math.max(min, Math.min(max, value || 0));

export default {
  name: "OpenwbSurplusChargeDiagram",
  props: {
    switchOnThreshold: { type: Number, default: 0 },
    switchOnDelay: { type: Number, default: 0 },
    switchOffThreshold: { type: Number, default: 0 },
    switchOffDelay: { type: Number, default: 0 },
  },
  computed: {
    on() {
      return clamp(this.switchOnThreshold / 1000, 0, 6);
    },
    off() {
      return clamp(this.switchOffThreshold / 1000, 0, 4);
    },
    // position of the events on the time axis, the delays are drawn to scale within limits
    times() {
      const above = 0.4 + Math.max(0, this.on - 0.2) / 1.1;
      const start = above + clamp(this.switchOnDelay / 60, 1, 3);
      const below = start + 2.5 + this.off / 0.5;
      const end = below + clamp(this.switchOffDelay / 60, 1, 3);
      return { above, start, below, end, total: end + 1.5 };
    },
    peak() {
      return this.on + 0.45;
    },
    curve() {
      const { above, start, below, end, total } = this.times;
      return [
        [0, 0.2],
        [0.4, 0.2],
        [above, this.on],
        [start, this.peak],
        [start + 0.2, 0],
        [below - this.off / 0.5, 0],
        [below, -this.off],
        [end, -this.off - 0.55],
        [end + 0.2, 0.45],
        [total, 0.55],
      ]
        .map(([time, power]) => `${this.x(time)} ${this.y(power)}`)
        .join(" L");
    },
  },
  methods: {
    x(time) {
      return (time / this.times.total) * 1000;
    },
    y(power) {
      const top = Math.max(2.4, this.peak + 0.4);
      const bottom = -Math.max(1.05, this.off + 0.9);
      return ((top - power) / (top - bottom)) * 300;
    },
    format(power) {
      return (power / 1000).toLocaleString(undefined);
    },
  },
};
</script>

<style scoped>
.diagram {
  --on: #8be3ab;
  --off: #ffb566;
  margin: 0 0 12px;
  padding: 16px 20px;
  border-radius: 10px;
  background-color: #00336e;
  color: #fff;
}

:root[data-theme="dark"] .diagram {
  background-color: #172a40;
}

.plot {
  position: relative;
  height: 200px;
}

.plot svg {
  width: 100%;
  height: 100%;
}

.plot rect {
  fill: rgba(255, 255, 255, 0.1);
}

.plot path {
  fill: none;
  stroke-width: 2;
  vector-effect: non-scaling-stroke;
}

.zero {
  stroke: #8fabca;
}

path.on {
  stroke: var(--on);
  stroke-dasharray: 7 5;
}

path.off {
  stroke: var(--off);
  stroke-dasharray: 7 5;
}

.plot .power {
  stroke: #fff;
  stroke-width: 3.5;
  stroke-linejoin: round;
}

.plot span {
  position: absolute;
  font-size: 0.9rem;
}

.plot span.on {
  color: var(--on);
  font-weight: 600;
}

.plot span.off {
  color: var(--off);
  font-weight: 600;
}

.top {
  top: 0;
}

.bottom {
  bottom: 0;
}

.left {
  left: 0;
}

.right {
  right: 0;
}

.phases {
  display: flex;
  gap: 3px;
  margin-top: 8px;
}

.phases span {
  flex-basis: 0;
  overflow: hidden;
  border-radius: 4px;
  color: #00224a;
  font-size: 0.9rem;
  font-weight: 600;
  line-height: 32px;
  text-align: center;
  white-space: nowrap;
}

.phases .on {
  background-color: var(--on);
}

.phases .off {
  background-color: var(--off);
}

.phases .charging {
  background-color: #fff;
}
</style>
