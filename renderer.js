document.addEventListener("DOMContentLoaded", async () => {
  const navItems = document.querySelectorAll(".nav-item");
  const pages = document.querySelectorAll(".home-screen, .content-page");
  const versionSelect = document.getElementById("game-version");
  const playButton = document.getElementById("play-button");
  const launchStatus = document.getElementById("launch-status");
  const profileName = document.getElementById("profile-name");
  const accountChip = document.getElementById("account-chip-text");
  const accountPageName = document.getElementById("account-page-name");
  const accountPageDetail = document.getElementById("account-page-detail");
  let signedIn = false;
  let gameDirectory = "";

  function setStatus(message) { launchStatus.textContent = message; }
  function showPage(name) {
    navItems.forEach(item => item.classList.toggle("active", item.dataset.page === name));
    pages.forEach(page => { page.hidden = page.id !== name; });
    const title = document.getElementById("page-title");
    if (title) title.textContent = name.charAt(0).toUpperCase() + name.slice(1);
  }

  navItems.forEach(button => button.addEventListener("click", () => showPage(button.dataset.page)));
  document.getElementById("account-shortcut").addEventListener("click", () => showPage("accounts"));

  window.dtClient.onLaunchStatus(message => setStatus(message));

  try {
    const [versions, info] = await Promise.all([
      window.dtClient.getMinecraftVersions(), window.dtClient.getAppInfo()
    ]);
    if (!versions.success) throw new Error(versions.message);
    const releases = versions.versions.filter(v => v.type === "release");
    const others = versions.versions.filter(v => v.type !== "release");
    versionSelect.replaceChildren();

    const releaseGroup = document.createElement("optgroup");
    releaseGroup.label = "Official Releases";
    releases.forEach(v => {
      const option = document.createElement("option");
      option.value = v.id;
      option.textContent = v.id + (v.id === versions.latest.release ? " — Latest" : "");
      releaseGroup.appendChild(option);
    });
    versionSelect.appendChild(releaseGroup);

    if (others.length) {
      const otherGroup = document.createElement("optgroup");
      otherGroup.label = "Snapshots & Other";
      others.forEach(v => {
        const option = document.createElement("option");
        option.value = v.id;
        option.textContent = v.id + " — " + v.type;
        otherGroup.appendChild(option);
      });
      versionSelect.appendChild(otherGroup);
    }
    versionSelect.value = versions.latest.release;
    versionSelect.disabled = false;
    playButton.disabled = false;
    setStatus(versions.latest.release + " is the latest release. " + releases.length + " releases available.");
    document.getElementById("ram-info").textContent = info.totalRamGb + " GB detected";
    gameDirectory = info.gameDirectory;
  } catch (error) {
    versionSelect.disabled = false;
    playButton.disabled = true;
    setStatus(error.message);
  }

  versionSelect.addEventListener("change", () => setStatus("Selected Minecraft " + versionSelect.value));

  async function signIn() {
    const loginButton = document.getElementById("login-button");
    loginButton.disabled = true;
    loginButton.textContent = "OPENING MICROSOFT...";
    const result = await window.dtClient.loginMicrosoft();
    loginButton.disabled = false;
    loginButton.textContent = signedIn ? "ACCOUNT CONNECTED" : "SIGN IN WITH MICROSOFT";
    if (result.success) {
      signedIn = true;
      profileName.textContent = result.name;
      accountChip.textContent = result.name;
      accountPageName.textContent = result.name;
      accountPageDetail.textContent = "Microsoft account connected and Minecraft Java entitlement verified.";
      loginButton.textContent = "ACCOUNT CONNECTED";
      loginButton.disabled = true;
      setStatus("Signed in as " + result.name + ". Select a version and press PLAY.");
    } else {
      setStatus(result.message);
    }
  }
  document.getElementById("login-button").addEventListener("click", signIn);

  playButton.addEventListener("click", async () => {
    if (!signedIn) {
      showPage("accounts");
      setStatus("Sign in with Microsoft before launching Minecraft.");
      return;
    }
    playButton.disabled = true;
    playButton.innerHTML = "<span>…</span> STARTING";
    const result = await window.dtClient.launchMinecraft(versionSelect.value);
    setStatus(result.message);
    playButton.disabled = false;
    playButton.innerHTML = "<span>▶</span> PLAY";
  });

  document.getElementById("copy-directory").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(gameDirectory);
      document.getElementById("copy-directory").textContent = "COPIED";
    } catch {
      document.getElementById("copy-directory").textContent = "COPY FAILED";
    }
  });
});
