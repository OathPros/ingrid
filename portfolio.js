// Replace these fictional examples with Ingrid’s approved work.
const projects = [
  {
    slug: "homepage-refresh", category: "Web content", title: "A clearer campus homepage",
    summary: "A homepage concept that puts high-demand student services within easy reach.",
    brief: "Students arriving from search need to find advising, financial support, or accessibility services quickly.",
    approach: "Inventory existing pages, group links around common student tasks, and rewrite navigation labels in plain language. Prototype the new layout at mobile and desktop widths.",
    evidence: "Show the old and proposed page structures, annotated wireframes, and a short task-based usability check."
  },
  {
    slug: "newsletter", category: "Email communications", title: "The Campus Brief",
    summary: "A reusable newsletter format for updates, deadlines, and events.",
    brief: "Students need a single place to scan important updates without digging through several announcements.",
    approach: "Put deadlines first, group recurring items into consistent sections, and use descriptive links and a responsive email template.",
    evidence: "Show the email design, subject-line options, and the mobile preview. Add verified click data if available."
  },
  {
    slug: "event-campaign", category: "Campaign communications", title: "An open house campaign",
    summary: "A coordinated set of social, email, and web materials around one event.",
    brief: "Prospective attendees need to understand who the event is for and how to register.",
    approach: "Create a messaging brief, adapt the copy for each channel, and give every piece a consistent registration call to action.",
    evidence: "Show the content calendar, a set of social graphics, and the event landing page."
  },
  {
    slug: "accessibility-review", category: "Web quality", title: "An accessibility review",
    summary: "A practical audit that turns accessibility findings into a prioritized fix list.",
    brief: "A small team needs to identify which page issues most affect everyday use.",
    approach: "Check keyboard navigation, headings, link text, contrast, and image alternatives. Record clear reproduction steps and prioritize findings by impact.",
    evidence: "Show an annotated audit excerpt and a before-and-after example of a verified fix."
  },
  {
    slug: "student-story", category: "Editorial", title: "A student story in focus",
    summary: "An interview-led feature adapted for web, email, and social.",
    brief: "Introduce prospective students to campus life through one person’s experience.",
    approach: "Prepare open interview questions, confirm quotes and permissions, and edit the story around a specific moment. Write channel-specific excerpts.",
    evidence: "Show the approved feature, an interview outline, and the final promotional copy."
  },
  {
    slug: "cms-guide", category: "Content operations", title: "A CMS publishing guide",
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

const samples = {
  "homepage-refresh": {
    kind: "page", source: "Student Services", title: "What do you need help with?",
    lines: ["Book an advising appointment", "Find emergency financial support", "Request academic accommodations"]
  },
  newsletter: {
    kind: "email", source: "The Campus Brief", title: "What’s on this week",
    lines: ["Wednesday · Course withdrawal deadline", "Thursday · Résumé drop-in, 2–4 p.m.", "Friday · Sign up for exam prep"]
  },
  "event-campaign": {
    kind: "event", source: "Saturday, October 17 · 10 a.m.–2 p.m.", title: "Campus Open House",
    lines: ["10:30 a.m. · Campus tours", "Noon · Student Q&A", "Registration closes October 15"]
  },
  "accessibility-review": {
    kind: "audit", source: "Student Services / Accessibility review", title: "Keyboard focus disappears",
    lines: ["Finding · The advising link loses its outline on focus.", "Impact · Keyboard users can lose their place in the menu.", "Fix · Restore a visible focus indicator and retest by tabbing."]
  },
  "student-story": {
    kind: "story", source: "Student Life / Feature excerpt", title: "The first club meeting is the hardest",
    lines: ["On her second week of classes, Maya walked past the radio booth three times before going in. By November she was hosting the Thursday lunch show."]
  },
  "cms-guide": {
    kind: "guide", source: "CMS publishing guide", title: "Before you publish",
    lines: ["Set a page title and check the heading order.", "Verify links in the preview.", "Add alt text to informative images.", "Check the page on a phone."]
  }
};

function artifact(project, compact = false) {
  const sample = samples[project.slug];
  const sheet = element("div", "artifact " + sample.kind);
  if (compact) sheet.setAttribute("aria-hidden", "true");
  const source = element("p", "artifact-source", sample.source);
  const title = element("p", "artifact-title", sample.title);
  sheet.append(source, title);
  if (!compact) {
    if (sample.kind === "story") {
      sheet.append(element("p", "excerpt", sample.lines[0]));
    } else {
      const lines = element("ul", "artifact-lines");
      sample.lines.forEach(line => lines.append(element("li", "", line)));
      sheet.append(lines);
    }
  }
  return sheet;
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
  button.append(artifact(project, true));
  button.addEventListener("click", () => select(index));
  spiral.append(button);

  const row = element("li", "index-row");
  const link = caseLink(project, project.title);
  link.append(element("span", "index-category", project.category));
  row.append(link);
  document.querySelector("#grid").append(row);
  return button;
});

function select(index) {
  active = (index + projects.length) % projects.length;
  const project = projects[active];
  document.querySelector("#position").textContent = (active + 1) + " of " + projects.length;
  const caption = element("div", "caption");
  const copy = element("div", "caption-copy");
  copy.append(element("h2", "", project.title), element("p", "", project.summary));
  const link = caseLink(project, "Read case study");
  link.classList.add("primary");
  caption.append(copy, link);
  feature.replaceChildren(artifact(project), caption);

  orbit.forEach((button, slot) => {
    const step = (slot - active + projects.length) % projects.length;
    const angle = (step * 67 - 110) * Math.PI / 180;
    const radius = 12 + step * 5;
    button.style.setProperty("--x", (50 + Math.cos(angle) * radius) + "%");
    button.style.setProperty("--y", (48 + Math.sin(angle) * radius) + "%");
    button.style.setProperty("--scale", step === 0 ? 1 : 0.82);
    button.style.zIndex = String(step === 0 ? 8 : step);
    button.setAttribute("aria-pressed", String(step === 0));
    button.tabIndex = step === 0 ? 0 : -1;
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
  caseContent.replaceChildren(title, element("p", "sample-note", "Fictional work sample"), artifact(project));
  for (const [heading, copy] of [["The brief", project.brief], ["Proposed approach", project.approach], ["Evidence to include", project.evidence]]) {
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
  if (event.target instanceof HTMLButtonElement && (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
    event.preventDefault();
    const fromSelector = spiral.contains(event.target);
    select(active + (event.key === "ArrowRight" ? 1 : -1));
    if (fromSelector) orbit[active].focus();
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

mountHeaderGallery(projects);
