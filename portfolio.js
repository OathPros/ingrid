// Replace these fictional examples with Ingrid’s approved work.
const projects = [
  {
    slug: "homepage-refresh", category: "Web content", title: "A clearer campus homepage",
    art: "homepage", cover: "Student\nServices", mark: "Find support →",
    summary: "A homepage concept that puts high-demand student services within easy reach.",
    brief: "Students arriving from search need to find advising, financial support, or accessibility services quickly.",
    approach: "Inventory existing pages, group links around common student tasks, and rewrite navigation labels in plain language. Prototype the new layout at mobile and desktop widths.",
    evidence: "Show the old and proposed page structures, annotated wireframes, and a short task-based usability check."
  },
  {
    slug: "newsletter", category: "Email communications", title: "The Campus Brief",
    art: "newsletter", cover: "The Campus\nBrief", mark: "Issue 01 / Newsletter",
    summary: "A reusable newsletter format for updates, deadlines, and events.",
    brief: "Students need a single place to scan important updates without digging through several announcements.",
    approach: "Put deadlines first, group recurring items into consistent sections, and use descriptive links and a responsive email template.",
    evidence: "Show the email design, subject-line options, and the mobile preview. Add verified click data if available."
  },
  {
    slug: "event-campaign", category: "Campaign communications", title: "An open house campaign",
    art: "event", cover: "Doors\nOpen", mark: "Open house / Campaign",
    summary: "A coordinated set of social, email, and web materials around one event.",
    brief: "Prospective attendees need to understand who the event is for and how to register.",
    approach: "Create a messaging brief, adapt the copy for each channel, and give every piece a consistent registration call to action.",
    evidence: "Show the content calendar, a set of social graphics, and the event landing page."
  },
  {
    slug: "accessibility-review", category: "Web quality", title: "An accessibility review",
    art: "audit", cover: "Access\nfor all", mark: "Web quality / Audit",
    summary: "A practical audit that turns accessibility findings into a prioritized fix list.",
    brief: "A small team needs to identify which page issues most affect everyday use.",
    approach: "Check keyboard navigation, headings, link text, contrast, and image alternatives. Record clear reproduction steps and prioritize findings by impact.",
    evidence: "Show an annotated audit excerpt and a before-and-after example of a verified fix."
  },
  {
    slug: "student-story", category: "Editorial", title: "A student story in focus",
    art: "story", cover: "A place\nto start", mark: "Interview / Feature",
    summary: "An interview-led feature adapted for web, email, and social.",
    brief: "Introduce prospective students to campus life through one person’s experience.",
    approach: "Prepare open interview questions, confirm quotes and permissions, and edit the story around a specific moment. Write channel-specific excerpts.",
    evidence: "Show the approved feature, an interview outline, and the final promotional copy."
  },
  {
    slug: "cms-guide", category: "Content operations", title: "A CMS publishing guide",
    art: "guide", cover: "Publish\nwith care", mark: "CMS / Team guide",
    summary: "A handoff guide that helps new editors publish consistent, accessible pages.",
    brief: "Occasional CMS editors need a repeatable process they can follow independently.",
    approach: "Document drafts, reviews, and publishing with screenshots. Include a checklist for headings, links, image descriptions, and mobile review.",
    evidence: "Show a guide excerpt, the pre-publish checklist, and any feedback from someone who tried it."
  }
];

const feature = document.querySelector("#featured");
const spiral = document.querySelector("#spiral");
const dialog = document.querySelector("#case-study");
const caseContent = document.querySelector("#case-content");
let active = 0;
let opener;

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

function cover(project) {
  const artwork = element("div", "cover " + project.art);
  artwork.setAttribute("aria-hidden", "true");
  artwork.append(element("span", "cover-title", project.cover), element("span", "cover-mark", project.mark));
  return artwork;
}

function caseLink(project, label) {
  const link = element("a", "case-link", label);
  link.href = "#project-" + project.slug;
  return link;
}

const orbit = projects.map((project, index) => {
  const button = element("button", "orbit-card");
  button.type = "button";
  button.setAttribute("aria-label", project.title);
  button.append(cover(project));
  button.addEventListener("click", () => select(index));
  spiral.append(button);

  const card = element("article", "grid-card");
  const link = caseLink(project);
  link.append(cover(project));
  const text = element("div", "card-copy");
  text.append(element("p", "eyebrow", project.category), element("h4", "", project.title), element("p", "", project.summary));
  link.append(text);
  card.append(link);
  document.querySelector("#grid").append(card);
  return button;
});

function select(index) {
  active = (index + projects.length) % projects.length;
  const project = projects[active];
  document.querySelector("#position").textContent = String(active + 1).padStart(2, "0") + " / 06 · " + project.category;
  feature.replaceChildren(
    element("h3", "", project.title),
    element("p", "", project.summary),
    caseLink(project, "Read sample case study ↗")
  );

  orbit.forEach((button, slot) => {
    const step = (slot - active + projects.length) % projects.length;
    const angle = (step * 62 - 106) * Math.PI / 180;
    const radius = 15 + step * 4.3;
    button.style.setProperty("--x", (50 + Math.cos(angle) * radius * 1.19) + "%");
    button.style.setProperty("--y", (54 + Math.sin(angle) * radius) + "%");
    button.style.setProperty("--tilt", ((step - 2) * 8) + "deg");
    button.style.setProperty("--scale", step === 0 ? 1 : 0.59 + step * 0.025);
    button.style.zIndex = String(step === 0 ? 8 : step);
    button.setAttribute("aria-pressed", String(step === 0));
  });
}

function showRoute() {
  const project = projects.find(item => location.hash === "#project-" + item.slug);
  if (!project) {
    if (dialog.open) dialog.close();
    return;
  }

  const title = element("h2", "", project.title);
  title.id = "case-title";
  caseContent.replaceChildren(element("p", "eyebrow", "Fictional sample · " + project.category), title, cover(project));
  for (const [heading, copy] of [["The brief", project.brief], ["Proposed approach", project.approach], ["What to show", project.evidence]]) {
    caseContent.append(element("h3", "", heading), element("p", "", copy));
  }
  if (!dialog.open) {
    opener = document.activeElement;
    dialog.showModal();
  }
}

document.querySelector("#prev").addEventListener("click", () => select(active - 1));
document.querySelector("#next").addEventListener("click", () => select(active + 1));
document.querySelector(".gallery").addEventListener("keydown", event => {
  if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
    event.preventDefault();
    select(active + (event.key === "ArrowRight" ? 1 : -1));
  }
});
document.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  if (location.hash.startsWith("#project-")) history.replaceState(null, "", "#work");
  if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
});
window.addEventListener("hashchange", showRoute);
select(0);
showRoute();
