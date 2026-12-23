// Ersatz für das Paket "mqtt" im Demonstrator: liefert Beispieldaten statt einer Broker-Verbindung.
import data from "./data.json";

const store = new Map(Object.entries(data));
const HOUR = 3600;

function addTimeSeries() {
  const start = new Date();
  start.setHours(0, 0, 0, 0);
  const midnight = start.getTime() / 1000;
  const prices = {};
  const forecast = {};
  for (let i = 0; i < 48; i++) {
    const hour = i % 24;
    prices[midnight + i * HOUR] =
      0.00027 + 0.00005 * Math.cos((hour - 19) / 3.8) - 0.00006 * Math.exp(-((hour - 13) ** 2) / 12);
    const sun = Math.max(0, Math.sin(((hour - 6) / 13) * Math.PI));
    forecast[midnight + i * HOUR] = Math.round(6200 * (i < 24 ? 1 : 0.88) * sun ** 1.5);
  }
  store.set("openWB/optional/ep/get/prices", prices);
  store.set("openWB/optional/ep/flexible_tariff/get/prices", prices);
  store.set("openWB/optional/forecast/get/values", forecast);
}

function chargeLog() {
  const names = { 5: "Garage", 6: "Stellplatz" };
  const entries = Array.from({ length: 14 }, (_, i) => {
    const begin = new Date();
    begin.setDate(Math.max(1, begin.getDate() - i));
    begin.setHours(9 + (i % 5), 12, 0, 0);
    const end = new Date(begin.getTime() + (2 + (i % 3)) * HOUR * 1000);
    const energy = 9000 + ((i * 3700) % 21000);
    const pv = 0.45 + ((i * 13) % 40) / 100;
    const cp = i % 3 === 0 ? 6 : 5;
    const soc = 34 + ((i * 7) % 25);
    return {
      chargepoint: {
        id: cp,
        name: names[cp],
        serial_number: "demo",
        imported_at_start: 5200000,
        imported_at_end: 5200000 + energy,
        exported_at_start: 0,
        exported_at_end: 0,
      },
      vehicle: {
        id: 1 + (i % 2),
        name: i % 2 ? "Dienstwagen" : "Familienauto",
        chargemode: i % 4 ? "pv_charging" : "instant_charging",
        prio: false,
        rfid: null,
        soc_at_start: soc,
        soc_at_end: Math.min(95, soc + Math.round(energy / 770)),
        range_at_start: soc * 4,
        range_at_end: soc * 4 + energy / 180,
        odometer: 18450 - i * 60,
      },
      time: { begin: begin.toISOString(), end: end.toISOString(), time_charged: `${2 + (i % 3)}:00` },
      data: {
        range_charged: energy / 180,
        imported_since_mode_switch: energy,
        imported_since_plugged: energy,
        exported_since_mode_switch: 0,
        exported_since_plugged: 0,
        power: 4200,
        costs: (energy / 1000) * 0.19,
        used_fallback: false,
        power_source: { pv, bat: 0.15, grid: 1 - pv - 0.15, cp: 0 },
      },
    };
  });
  const sum = (get) => entries.reduce((total, entry) => total + get(entry), 0);
  return {
    entries,
    totals: {
      time_charged: "42:00",
      range_charged: sum((e) => e.data.range_charged),
      imported_since_mode_switch: sum((e) => e.data.imported_since_mode_switch),
      exported_since_mode_switch: 0,
      costs: sum((e) => e.data.costs),
    },
  };
}

function dailyLog(date) {
  const start = new Date(+date.slice(0, 4), date.slice(4, 6) - 1, +date.slice(6, 8)).getTime() / 1000;
  const split = (value) => ({
    imported: value > 0 ? value : 0,
    exported: value < 0 ? -value : 0,
  });
  const measure = (value) => ({
    power_average: value,
    power_imported: split(value).imported,
    power_exported: split(value).exported,
    energy_imported: split(value).imported / 12,
    energy_exported: split(value).exported / 12,
  });
  let soc = 35;
  const entries = Array.from({ length: 288 }, (_, i) => {
    const hour = i / 12;
    const pv = 7.4 * Math.max(0, Math.sin(((hour - 6.5) / 12) * Math.PI)) ** 1.4;
    const home = 0.45 + 0.9 * Math.exp(-((hour - 7.5) ** 2)) + 1.6 * Math.exp(-((hour - 19) ** 2) / 4);
    const car = hour > 10 && hour < 15.5 ? Math.max(0, pv - home - 0.8) : 0;
    const rest = pv - home - car;
    const bat = rest > 0 ? (soc < 95 ? Math.min(rest, 3) : 0) : soc > 10 ? Math.max(rest, -2.5) : 0;
    soc += bat / 1.2;
    return {
      timestamp: start + i * 300,
      date: `${String(Math.floor(hour)).padStart(2, "0")}:${String((i % 12) * 5).padStart(2, "0")}`,
      pv: { all: measure(-pv), pv2: measure(-pv) },
      counter: { counter1: { grid: true, ...measure(home + car + bat - pv) } },
      bat: { all: { soc: Math.round(soc), ...measure(bat) }, bat3: { soc: Math.round(soc), ...measure(bat) } },
      cp: { all: measure(car), cp5: measure(car) },
      hc: { all: { power_imported: home, energy_imported: home / 12 } },
    };
  });
  const totals = {};
  for (const type of ["pv", "counter", "bat", "cp", "hc"]) {
    totals[type] = {};
    for (const key of Object.keys(entries[0][type])) {
      const sum = (name) => entries.reduce((total, entry) => total + (entry[type][key][name] ?? 0), 0) * 1000;
      totals[type][key] = { energy_imported: sum("energy_imported"), energy_exported: sum("energy_exported") };
    }
  }
  const names = { counter1: "Netzanschluss", pv2: "PV Süddach", bat3: "Hausspeicher", cp5: "Garage" };
  const colors = { counter1: "#dc3545", pv2: "#28a745", bat3: "#ffc107", cp5: "#007bff" };
  return { entries, totals, names, colors };
}

function matches(pattern, topic) {
  const parts = pattern.split("/");
  const levels = topic.split("/");
  for (let i = 0; i < parts.length; i++) {
    if (parts[i] === "#") return true;
    if (parts[i] !== "+" && parts[i] !== levels[i]) return false;
  }
  return parts.length === levels.length;
}

class DemoClient {
  constructor(options) {
    this.options = options;
    this.handlers = {};
    this.topics = new Set();
    setTimeout(() => this.emit("connect"), 0);
  }
  on(event, handler) {
    this.handlers[event] = handler;
    return this;
  }
  emit(event, ...args) {
    this.handlers[event]?.(...args);
  }
  send(topic, payload) {
    this.emit("message", topic, payload === undefined ? "" : JSON.stringify(payload));
  }
  subscribe(topics, options, callback) {
    [topics].flat().forEach((pattern) => {
      this.topics.add(pattern);
      setTimeout(() => {
        for (const [topic, payload] of store) if (matches(pattern, topic)) this.send(topic, payload);
      }, 0);
    });
    callback?.();
  }
  unsubscribe(topics, callback) {
    [topics].flat().forEach((topic) => this.topics.delete(topic));
    callback?.();
  }
  publish(topic, message, options, callback) {
    callback?.();
    const payload = message === undefined ? undefined : JSON.parse(message);
    if (topic.startsWith("openWB/set/command/")) return this.command(payload);
    const target = topic.replace("openWB/set/", "openWB/");
    if (payload === undefined) store.delete(target);
    else store.set(target, payload);
    if ([...this.topics].some((pattern) => matches(pattern, target))) this.send(target, payload);
  }
  command({ command, data: request }) {
    if (command === "getChargeLog") {
      return setTimeout(() => this.send(`openWB/log/${this.options.clientId}/data`, chargeLog()), 200);
    }
    if (command === "getDailyLog") {
      return setTimeout(() => this.send(`openWB/log/daily/${request.date}`, dailyLog(String(request.date))), 200);
    }
    if (!/^(add|remove|create|connect|restore|sendDebug|systemReboot|systemShutdown|systemUpdate)/.test(command))
      return;
    const timestamp = Date.now();
    this.publish(
      `openWB/set/command/${this.options.clientId}/messages/${timestamp}`.replace("set/", ""),
      JSON.stringify({
        source: "command",
        type: "info",
        message: "Demonstrator: Diese Aktion wird hier nicht ausgeführt.",
        timestamp: Math.floor(timestamp / 1000),
      }),
      {},
    );
  }
  end() {}
}

addTimeSeries();

export default {
  connect: (url, options) => new DemoClient(options),
  ErrorWithReasonCode: class extends Error {},
};
