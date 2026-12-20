
const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("dtClient", {
  getAppName: () => "DT CLIENT",
  getVersion: () => "1.0.0"
});
