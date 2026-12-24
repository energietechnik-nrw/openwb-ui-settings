// "name" is the name of the route and of the topic for the access rights
export default [
  {
    title: "Anlage",
    icon: "charging-station",
    pages: [
      { name: "ChargePointInstallation", title: "Ladepunkte" },
      { name: "VehicleConfiguration", title: "Fahrzeuge" },
      { name: "HardwareInstallation", title: "Geräte und Komponenten" },
      { name: "ConsumerConfiguration", title: "Verbraucher" },
      { name: "IoConfiguration", title: "Ein-/Ausgänge" },
      { name: "LoadManagementConfiguration", title: "Lastmanagement" },
    ],
  },
  {
    title: "Laden",
    icon: "bolt",
    pages: [
      { name: "SurplusChargeConfiguration", title: "Überschuss-Laden" },
      { name: "ActiveBatControlConfiguration", title: "Speichersteuerung" },
      { name: "GeneralChargeConfiguration", title: "Übergreifendes" },
      { name: "ElectricityPricesConfiguration", title: "Energiekosten" },
      { name: "ForecastConfiguration", title: "PV-Prognose" },
    ],
  },
  {
    title: "Auswertung",
    icon: "chart-column",
    pages: [
      { name: "ChargeLog", title: "Ladeprotokoll" },
      { name: "Chart", title: "Diagramme" },
      { name: "TenantEnergyConfiguration", title: "Abrechnung" },
    ],
  },
  {
    title: "System",
    icon: "sliders",
    pages: [
      { name: "GeneralConfiguration", title: "Allgemein" },
      { name: "DisplayConfiguration", title: "Display" },
      { name: "IdentificationConfiguration", title: "Identifikation" },
      { name: "SecurityConfiguration", title: "Sicherheit" },
      { name: "SystemConfiguration", title: "System" },
      { name: "DataManagement", title: "Datenverwaltung" },
      { name: "CloudConfiguration", title: "openWB Cloud" },
      { name: "MqttBridgeConfiguration", title: "MQTT-Brücken" },
      { name: "DebugConfiguration", title: "Fehlersuche" },
      { name: "Support", title: "Support" },
      { name: "InstallAssistant", title: "Einrichtungsassistent" },
      { name: "LegalSettings", title: "Rechtliches" },
    ],
  },
];
