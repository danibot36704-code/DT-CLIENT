
document.addEventListener("DOMContentLoaded", () => {
  const navItems = document.querySelectorAll(".nav-item");
  const pages = document.querySelectorAll(
    ".home-screen, .content-page"
  );

  const playButton = document.getElementById("play-button");
  const versionSelect = document.getElementById("game-version");
  const launchStatus = document.getElementById("launch-status");

  // Sidebar navigation
  navItems.forEach((button) => {
    button.addEventListener("click", () => {
      const pageName = button.dataset.page;

      navItems.forEach((item) => {
        item.classList.remove("active");
      });

      button.classList.add("active");

      pages.forEach((page) => {
        page.hidden = page.id !== pageName;
      });
    });
  });

  // Version selection
  versionSelect.addEventListener("change", () => {
    launchStatus.textContent =
      `Selected Minecraft ${versionSelect.value}`;
  });

  // Play button
  playButton.addEventListener("click", () => {
    const version = versionSelect.value;

    launchStatus.textContent =
      `Minecraft ${version} selected. Launcher integration pending.`;

    console.log("Selected Minecraft version:", version);
  });

  // Guest profile
  const profileButton = document.querySelector(".profile-button");

  profileButton.addEventListener("click", () => {
    launchStatus.textContent =
      "Microsoft account login will be added later.";
  });
});

