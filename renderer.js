document.addEventListener("DOMContentLoaded", async () => {
  const navItems = document.querySelectorAll(".nav-item");
  const pages = document.querySelectorAll(".home-screen, .content-page");
  const playButton = document.getElementById("play-button");
  const versionSelect = document.getElementById("game-version");
  const launchStatus = document.getElementById("launch-status");

  navItems.forEach((button) => {
    button.addEventListener("click", () => {
      const pageName = button.dataset.page;
      navItems.forEach((item) => item.classList.remove("active"));
      button.classList.add("active");
      pages.forEach((page) => { page.hidden = page.id !== pageName; });
    });
  });

  versionSelect.disabled = true;
  launchStatus.textContent = "Loading official Minecraft versions...";
  try {
    const result = await window.dtClient.getMinecraftVersions();
    if (!result.success) throw new Error(result.message);

    const releases = result.versions.filter(v => v.type === "release");
    const others = result.versions.filter(v => v.type !== "release");
    versionSelect.replaceChildren();

    const releaseGroup = document.createElement("optgroup");
    releaseGroup.label = "Official Releases";
    releases.forEach(v => {
      const option = document.createElement("option");
      option.value = v.id;
      option.textContent = v.id + (v.id === result.latest.release ? " — Latest" : "");
      releaseGroup.appendChild(option);
    });
    versionSelect.appendChild(releaseGroup);

    const otherGroup = document.createElement("optgroup");
    otherGroup.label = "Snapshots & Other Versions";
    others.forEach(v => {
      const option = document.createElement("option");
      option.value = v.id;
      option.textContent = v.id + " — " + v.type;
      otherGroup.appendChild(option);
    });
    versionSelect.appendChild(otherGroup);

    versionSelect.value = result.latest.release;
    versionSelect.disabled = false;
    launchStatus.textContent = releases.length + " releases and " + others.length + " snapshots/other versions loaded.";
  } catch (error) {
    versionSelect.disabled = false;
    launchStatus.textContent = error.message + " Preset versions, if any, remain available.";
  }

  versionSelect.addEventListener("change", () => {
    launchStatus.textContent = "Selected Minecraft " + versionSelect.value;
  });

  playButton.addEventListener("click", async () => {
    playButton.disabled = true;
    launchStatus.textContent = "Checking launcher...";
    try {
      const result = await window.dtClient.launchMinecraft(versionSelect.value);
      launchStatus.textContent = result.message;
    } catch (error) {
      launchStatus.textContent = "Could not start launcher: " + error.message;
    } finally {
      playButton.disabled = false;
    }
  });

  const profileButton = document.querySelector(".profile-button");
  if (profileButton) profileButton.addEventListener("click", () => {
    launchStatus.textContent = "Microsoft account sign-in is not implemented yet.";
  });
});
