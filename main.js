
const {
  app,
  BrowserWindow,
  ipcMain
} = require("electron");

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

  mainWindow.on("closed", () => {
    mainWindow = null;
  });
}

// Minecraft launch request
ipcMain.handle("minecraft:launch", async (event, data) => {
  if (!data || typeof data.version !== "string") {
    return {
      success: false,
      message: "Invalid Minecraft version."
    };
  }

  return {
    success: false,
    message: "Minecraft launcher engine is not installed yet."
  };
});

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});
