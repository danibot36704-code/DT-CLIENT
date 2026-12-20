const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("path");
const os = require("os");
const { Client } = require("minecraft-launcher-core");
const { Auth } = require("msmc");

let mainWindow;
let minecraftAccount = null;
let activeGame = null;

function status(message) {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send("minecraft:status", message);
  }
}

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1440, height: 900, minWidth: 980, minHeight: 680,
    backgroundColor: "#111713", title: "DT CLIENT", autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true, nodeIntegration: false, sandbox: true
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
    return { success: true, latest: manifest.latest,
      versions: manifest.versions.map(({id,type,releaseTime}) => ({id,type,releaseTime})) };
  } catch (error) {
    return { success: false, message: "Minecraft versions could not load. Check internet.", detail: error.message };
  }
});

ipcMain.handle("minecraft:login", async () => {
  try {
    status("Opening official Microsoft sign-in...");
    const auth = new Auth("select_account");
    const xbox = await auth.launch("electron", { width: 520, height: 720, resizable: true });
    const account = await xbox.getMinecraft();
    const entitlements = await account.entitlements();
    if (!entitlements.includes("game_minecraft") && !entitlements.includes("product_minecraft")) {
      throw new Error("This Microsoft account does not appear to own Minecraft Java Edition.");
    }
    minecraftAccount = { xbox, account };
    status("Signed in as " + account.profile.name);
    return { success: true, name: account.profile.name };
  } catch (error) {
    status("Microsoft sign-in was not completed.");
    return { success: false, message: error.message || "Microsoft sign-in failed." };
  }
});

ipcMain.handle("minecraft:launch", async (_event, data) => {
  if (!data || typeof data.version !== "string" || !/^[\w.-]+$/.test(data.version)) {
    return { success: false, message: "Invalid Minecraft version." };
  }
  if (!minecraftAccount) return { success: false, message: "Sign in with your Microsoft account first." };
  if (activeGame) return { success: false, message: "Minecraft is already running." };

  try {
    const manifestResponse = await fetch("https://piston-meta.mojang.com/mc/game/version_manifest_v2.json");
    if (!manifestResponse.ok) throw new Error("Could not verify selected version.");
    const manifest = await manifestResponse.json();
    const selected = manifest.versions.find(v => v.id === data.version);
    if (!selected) throw new Error("Selected version is not in Mojang's official manifest.");

    const totalRam = Math.floor(os.totalmem() / (1024 ** 3));
    const maxRam = Math.max(2, Math.min(4, totalRam - 3));
    const launcher = new Client();
    const root = path.join(app.getPath("userData"), "minecraft");
    status("Preparing Minecraft " + data.version + " — first launch downloads game files.");
    launcher.on("debug", line => status(String(line).slice(-500)));
    launcher.on("data", line => status(String(line).slice(-500)));
    launcher.on("progress", p => {
      const label = p && p.type ? p.type : "Downloading";
      status("Installing " + label + "...");
    });

    const child = await launcher.launch({
      authorization: minecraftAccount.account.mclc(),
      root,
      version: { number: data.version, type: selected.type === "snapshot" ? "snapshot" : "release" },
      memory: { min: "1G", max: maxRam + "G" },
      window: { width: 1280, height: 720, fullscreen: false }
    });
    activeGame = child;
    status("Minecraft " + data.version + " is running.");
    child.on("close", code => {
      activeGame = null;
      status("Minecraft closed (exit code " + code + ").");
    });
    child.on("error", error => {
      activeGame = null;
      status("Minecraft error: " + error.message);
    });
    return { success: true, message: "Minecraft is starting. First launch may take time to download files." };
  } catch (error) {
    activeGame = null;
    status("Launch failed: " + error.message);
    return { success: false, message: error.message || "Minecraft could not launch." };
  }
});

ipcMain.handle("app:get-info", () => ({
  totalRamGb: Math.floor(os.totalmem() / (1024 ** 3)),
  gameDirectory: path.join(app.getPath("userData"), "minecraft")
}));

app.whenReady().then(() => {
  createWindow();
  app.on("activate", () => { if (BrowserWindow.getAllWindows().length === 0) createWindow(); });
});
app.on("window-all-closed", () => { if (process.platform !== "darwin") app.quit(); });
