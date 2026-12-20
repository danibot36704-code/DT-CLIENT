const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("dtClient", {
  getAppName: () => "DT CLIENT",
  getVersion: () => "1.0.0",
  getMinecraftVersions: () => ipcRenderer.invoke("minecraft:get-versions"),
  launchMinecraft: (version) => ipcRenderer.invoke("minecraft:launch", { version }),
  onLaunchStatus: (callback) => {
    if (typeof callback !== "function") return;
    const listener = (_event, message) => callback(message);
    ipcRenderer.on("minecraft:status", listener);
    return () => ipcRenderer.removeListener("minecraft:status", listener);
  }
});
