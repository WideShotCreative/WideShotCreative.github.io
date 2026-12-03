(() => {
  const list = document.querySelector("#members-list");
  if (!list) return;

  // Built with createElement + textContent so Discord display names
  // can never inject HTML into the page.
  function buildRole(role) {
    const section = document.createElement("section");
    section.className = "members-role";

    const heading = document.createElement("h3");
    if (role.color) {
      const dot = document.createElement("span");
      dot.className = "role-dot";
      dot.style.background = role.color;
      heading.append(dot);
    }
    const label = document.createElement("span");
    label.textContent = role.role;
    heading.append(label);
    const count = document.createElement("span");
    count.className = "role-count";
    count.textContent = role.members.length;
    heading.append(count);

    const grid = document.createElement("div");
    grid.className = "members-grid";
    role.members.forEach((member) => {
      const card = document.createElement("div");
      card.className = "member-card";
      const img = document.createElement("img");
      img.src = member.avatar;
      img.alt = "";
      img.loading = "lazy";
      const name = document.createElement("span");
      name.textContent = member.name;
      card.append(img, name);
      grid.append(card);
    });

    section.append(heading, grid);
    return section;
  }

  async function loadMembers() {
    try {
      const response = await fetch("members.json");
      if (!response.ok) throw new Error("Member list fetch failed");
      const data = await response.json();
      list.replaceChildren();
      data.roles.forEach((role) => list.append(buildRole(role)));

      const stamp = document.querySelector("#members-updated");
      if (stamp && data.updated) {
        stamp.textContent =
          "List updated " +
          new Date(data.updated).toLocaleString("en-GB", {
            day: "numeric",
            month: "short",
            hour: "2-digit",
            minute: "2-digit"
          });
      }
    } catch {
      list.textContent = "The member list is unavailable right now. Try refreshing in a bit.";
    }
  }

  loadMembers();
})();
