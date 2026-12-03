(() => {
  const DISCORD_ID = "968401137290051594";
  const dot = document.querySelector("#status-dot");
  const statusText = document.querySelector("#status-text");
  const lastUpdated = document.querySelector(".last-updated");
  const currently = document.querySelector("#currently");
  const yearSpan = document.querySelector("#year");
  if (yearSpan) yearSpan.textContent = new Date().getFullYear();

  // Press feedback also works for pointer and keyboard activation.
  document.querySelectorAll(".pressable").forEach((element) => {
    element.addEventListener("pointerdown", () => element.classList.add("is-pressed"));
    ["pointerup", "pointercancel", "pointerleave"].forEach((eventName) => {
      element.addEventListener(eventName, () => element.classList.remove("is-pressed"));
    });
    element.addEventListener("blur", () => element.classList.remove("is-pressed"));
  });

  async function updateDiscordStatus() {
    try {
      const response = await fetch(`https://api.lanyard.rest/v1/users/${DISCORD_ID}`, {
        headers: { "Accept": "application/json" }
      });
      if (!response.ok) throw new Error("Lanyard request failed");
      const result = await response.json();
      if (!result.success || !result.data) throw new Error("No presence data");

      const state = result.data.discord_status;
      const labels = {
        online: "Online on Discord",
        idle: "Away on Discord",
        dnd: "Do not disturb",
        offline: "Offline on Discord",
      };
      dot.classList.toggle("online", state === "online");
      const verbs = {
        0: "Playing",
        2: "Listening to",
        3: "Watching",
        5: "Competing in"
      };

      const activity = (result.data.activities || []).find((item) => verbs[item.type]);

      if (currently && activity) {
        currently.textContent = "Now using " + activity.name;
        currently.hidden = false;
      } else if (currently) {
        currently.hidden = true;
      }
      dot.classList.toggle("idle", state === "idle" || state === "dnd");
      statusText.textContent = labels[state] || "Offline";
    } catch {
      if (currently) currently.hidden = true;

      dot.classList.remove("Online", "Idle");
      statusText.textContent = "Offline";
    }
  }

  updateDiscordStatus();
  window.setInterval(updateDiscordStatus, 60_000);

  async function updateLastUpdated() {
    if (!lastUpdated) return;
    try {
      const response = await fetch("https://api.github.com/repos/WideShotCreative/WideShotCreative.github.io/commits?per_page=10");
      if (!response.ok) throw new Error("GitHUb request failed");
      const commits = await response.json();
      // Skip the member-list bot commits so this shows the last real site change.
      const commit = commits.find((entry) => !entry.author || entry.author.login !== "github-actions[bot]") || commits[0];
      const date = new Date(commit.commit.committer.date);
      lastUpdated.textContent = "Last updated: " + date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric"
      });
    }catch{
      lastUpdated.textContent = "Last updated: unavailable";
    }
  }
  updateLastUpdated();
})();

(() => {
  const INVITE_CODE = "jm29dbYHtE";
  const stats = document.querySelector("#discord-stats");
  const members = document.querySelector("#discord-members");
  const online = document.querySelector("#discord-online");
  const name = document.querySelector("#discord-name");
  if (!stats || !members || !online) return;

  async function updateDiscordCard() {
    try {
      const response = await fetch(`https://discord.com/api/v10/invites/${INVITE_CODE}?with_counts=true`);
      if (!response.ok) throw new Error("Invite lookup failed");
      const data = await response.json();
      members.textContent = data.approximate_member_count;
      online.textContent = data.approximate_presence_count;
      if (name && data.guild && data.guild.name) name.textContent = data.guild.name;
      stats.hidden = false;
    } catch {
      stats.hidden = true;
    }
  }
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if ("IntersectionObserver" in window && !reducedMotion) {
  const sectionObserver = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        sectionObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".about-section, .work-section, .contact-section").forEach((section) => {
    sectionObserver.observe(section);
    section.classList.add("reveal");
  });
}
  updateDiscordCard();
})();
