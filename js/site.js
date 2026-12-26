const SAFE_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function safeUrl(value) {
  if (!value) return "";
  try {
    const url = new URL(value, window.location.href);
    return SAFE_PROTOCOLS.has(url.protocol) ? url.href : "";
  } catch {
    return "";
  }
}

function safeAssetPath(value) {
  if (!value || typeof value !== "string") return "";
  if (value.includes("://") || value.startsWith("//") || value.includes("..")) return "";
  return value.replace(/^\/+/, "");
}

async function loadJson(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Could not load ${path}`);
  }
  return response.json();
}

function setText(selector, value) {
  document.querySelectorAll(selector).forEach((node) => {
    node.textContent = value ?? "";
  });
}

function renderHeader(site) {
  setText("[data-site-name]", site.name);
  document.title = document.body.dataset.page === "project"
    ? document.title
    : `${site.name} · Engineering portfolio`;
}

function renderHome(site, projects) {
  renderHeader(site);
  setText("[data-role]", [site.role, site.affiliation].filter(Boolean).join(" · "));
  setText("[data-tagline]", site.tagline);
  setText("[data-intro]", site.intro);
  setText("[data-location]", site.location ? ` · ${site.location}` : "");

  const about = document.querySelector("[data-about]");
  if (about) {
    about.innerHTML = (site.about ?? [])
      .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
      .join("");
  }

  const skills = document.querySelector("[data-skills]");
  if (skills) {
    skills.innerHTML = (site.skills ?? [])
      .map((skill) => `<li>${escapeHtml(skill)}</li>`)
      .join("");
  }

  const contacts = document.querySelector("[data-contacts]");
  if (contacts) {
    const items = [];
    if (site.email) {
      items.push(`<a href="mailto:${escapeHtml(site.email)}">${escapeHtml(site.email)}</a>`);
    }
    for (const link of site.links ?? []) {
      const href = safeUrl(link.href);
      if (href) {
        items.push(`<a href="${escapeHtml(href)}">${escapeHtml(link.label)}</a>`);
      }
    }
    contacts.innerHTML = items.join("") || "<p>Add contact links in content/site.json.</p>";
  }

  const list = document.querySelector("[data-projects]");
  if (!list) return;

  if (!projects.length) {
    list.innerHTML = `<div class="empty-state">No projects yet. Add one in <code>content/projects.json</code>.</div>`;
    return;
  }

  list.innerHTML = projects.map((project) => {
    const cover = safeAssetPath(project.cover);
    const tags = (project.tags ?? [])
      .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
      .join("");
    return `
      <a class="project-card" href="project.html?p=${encodeURIComponent(project.slug)}">
        <div class="project-cover">
          ${cover ? `<img src="${escapeHtml(cover)}" alt="${escapeHtml(project.coverAlt || project.title)}">` : ""}
        </div>
        <div class="project-copy">
          <p class="project-meta">
            <span>${escapeHtml(project.year || "")}</span>
            <span>${escapeHtml(project.role || "")}</span>
          </p>
          <h3>${escapeHtml(project.title)}</h3>
          <p>${escapeHtml(project.summary)}</p>
          <div class="tag-row">${tags}</div>
        </div>
      </a>
    `;
  }).join("");
}

function renderMedia(item) {
  const src = safeAssetPath(item.src);
  if (!src) return "";
  const caption = item.caption ? `<figcaption>${escapeHtml(item.caption)}</figcaption>` : "";
  if (item.type === "video") {
    const poster = safeAssetPath(item.poster);
    return `
      <figure class="media-frame">
        <video controls preload="metadata" ${poster ? `poster="${escapeHtml(poster)}"` : ""}>
          <source src="${escapeHtml(src)}" type="video/mp4">
          Your browser cannot play this video. <a href="${escapeHtml(src)}">Download the file</a>.
        </video>
        ${caption}
      </figure>
    `;
  }
  return `
    <figure class="media-frame">
      <a href="${escapeHtml(src)}" target="_blank" rel="noopener noreferrer">
        <img src="${escapeHtml(src)}" alt="${escapeHtml(item.alt || "")}">
      </a>
      ${caption}
    </figure>
  `;
}

function renderProject(site, projects) {
  renderHeader(site);
  const slug = new URLSearchParams(window.location.search).get("p");
  const project = projects.find((entry) => entry.slug === slug);
  const root = document.querySelector("[data-project]");

  if (!project) {
    document.title = `Project not found · ${site.name}`;
    root.innerHTML = `
      <a class="back-link" href="index.html#work">Back to work</a>
      <p class="kicker">Missing project</p>
      <h1>Project not found</h1>
      <p class="detail-summary">That project is not on this site. Return to the work list to open another one.</p>
    `;
    return;
  }

  document.title = `${project.title} · ${site.name}`;
  const tags = (project.tags ?? [])
    .map((tag) => `<span class="tag">${escapeHtml(tag)}</span>`)
    .join("");
  const links = (project.links ?? [])
    .map((link) => {
      const href = safeUrl(link.href);
      return href
        ? `<a class="button button-secondary" href="${escapeHtml(href)}">${escapeHtml(link.label)}</a>`
        : "";
    })
    .join("");
  const description = (project.description ?? [])
    .map((paragraph) => `<p>${escapeHtml(paragraph)}</p>`)
    .join("");
  const highlights = (project.highlights ?? [])
    .map((item) => `<li>${escapeHtml(item)}</li>`)
    .join("");
  const media = (project.media ?? []).map(renderMedia).join("");

  root.innerHTML = `
    <a class="back-link" href="index.html#work">Back to work</a>
    <p class="detail-meta">
      <span>${escapeHtml(project.year || "")}</span>
      <span>${escapeHtml(project.role || "")}</span>
    </p>
    <h1>${escapeHtml(project.title)}</h1>
    <p class="detail-summary">${escapeHtml(project.summary)}</p>
    <div class="tag-row">${tags}</div>
    <div class="detail-links">${links}</div>
    <div class="media-stack">${media}</div>
    <div class="detail-body">
      <div>${description}</div>
      <div>
        <h2>Highlights</h2>
        <ul class="highlight-list">${highlights}</ul>
      </div>
    </div>
  `;
}

async function main() {
  try {
    const [site, projects] = await Promise.all([
      loadJson("content/site.json"),
      loadJson("content/projects.json"),
    ]);
    if (document.body.dataset.page === "project") {
      renderProject(site, projects);
    } else {
      renderHome(site, projects);
      if (window.location.hash) {
        const target = document.querySelector(window.location.hash);
        if (target) target.scrollIntoView();
      }
    }
  } catch (error) {
    const target = document.querySelector("[data-project], [data-projects], main");
    if (target) {
      target.insertAdjacentHTML(
        "afterbegin",
        `<div class="error-state">The site content could not be loaded. Serve this folder over HTTP, then refresh.</div>`
      );
    }
    console.error(error);
  }
}

main();
