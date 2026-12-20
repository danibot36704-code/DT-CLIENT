const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1366,
    height: 850,
    minWidth: 950,
    minHeight: 650,
    backgroundColor: "#101510",
    title: "DT CLIENT",
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });
  mainWindow.loadFile("index.html");
  mainWindow.on("closed", () => { mainWindow = null; });
}

ipcMain.handle("minecraft:get-versions", async () => {
  try {
    const response = await fetch("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json");
    if (!response.ok) throw new Error("Mojang manifest HTTP " + response.status);
    const manifest = await response.json();
    return {
      success: true,
      latest: manifest.latest,
      versions: manifest.versions.map(({ id, type, releaseTime }) => ({ id, type, releaseTime }))
    };
  } catch (error) {
    return {
      success: false,
      message: "Could not load Minecraft versions. Check your internet connection.",
      detail: error.message
    };
  }
});

// Launch engine is not yet implemented; do not pretend this starts the game.
ipcMain.handle("minecraft:launch", async (_event, data) => {
  if (!data || typeof data.version !== "string") {
    return { success: false, message: "Invalid Minecraft version." };
  }
  return {
    success: false,
    message: "Minecraft installation, Microsoft sign-in and game launching are not ready yet."
  };
});

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});
app.on("window-all-closed", () => {
  if (process.platform !== "darwin") app.quit();
});
