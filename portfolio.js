const projects = [
  {
    slug: "guest-arrival",
    category: "Front desk",
    title: "Early guest arrival",
    summary: "What to say when a guest arrives before their room is ready.",
    scenario: "A guest arrives two hours early after a long flight. Their assigned room is still being cleaned.",
    sampleTitle: "At the desk",
    sample: [
      "Welcome. I can check whether a room of the type you booked is ready.",
      "If we need a little more time, I can store your bags and show you where to wait. Would you prefer a text or a call when the room is ready?"
    ],
    followThrough: "Confirm room status with housekeeping, log the guest’s preferred contact method, and send the promised update."
  },
  {
    slug: "reservation-change",
    category: "Reservations",
    title: "A change to a booking",
    summary: "A written reply that confirms dates, rates, and the next step.",
    scenario: "A guest emails asking to move a two-night stay one day later. The new dates are available at a different rate.",
    sampleTitle: "Email reply",
    sample: [
      "I can move your stay to June 12–14. The same room type is available at $159 per night before taxes. Your original booking is still in place.",
      "If the new dates and rate work for you, reply here and I’ll send a revised confirmation with the total and cancellation terms."
    ],
    followThrough: "Verify the booking channel, rate, tax, and change policy before writing back. Update the reservation only after the guest confirms."
  },
  {
    slug: "shift-handoff",
    category: "Hotel operations",
    title: "Evening shift handoff",
    summary: "A short desk note that gives every open item an owner and a deadline.",
    scenario: "Three items are still open as the evening front desk takes over.",
    sampleTitle: "Handoff note · 3 p.m.",
    sample: [
      "Accessible room check: housekeeping to verify the requested setup by 3:30 p.m. Front desk to confirm before arrival.",
      "Luggage tag 041: two bags in secure storage. Evening desk to match the claim ticket at pickup.",
      "Taxi request: night auditor to confirm a 5:30 a.m. pickup and leave the confirmation at the desk."
    ],
    followThrough: "Keep the record in the approved team system. Confirm the receiving colleague has seen the time-sensitive items."
  },
  {
    slug: "service-recovery",
    category: "Guest relations",
    title: "A late-night noise complaint",
    summary: "A calm response with a clear time for the next update.",
    scenario: "A guest calls at 11:20 p.m. because noise in the corridor is keeping them awake.",
    sampleTitle: "Phone response",
    sample: [
      "I’m sorry the noise has interrupted your evening. I’ll ask our duty team to check the corridor now.",
      "I’ll call you back within 15 minutes with an update. If the noise continues, I’ll check what room options are available."
    ],
    followThrough: "Follow property policy for contacting the duty team. Record what was reported, check whether the issue has stopped, and keep the callback time."
  },
  {
    slug: "event-hosting",
    category: "Events",
    title: "Before the doors open",
    summary: "A pre-event checklist for room setup, arrivals, and service.",
    scenario: "A private dinner for 24 guests starts at 6 p.m. The host has requested an accessible route and provided dietary requirements.",
    sampleTitle: "Pre-service checklist",
    sample: [
      "5:15 p.m. · Verify room layout, clear routes, and table count against the event order.",
      "5:30 p.m. · Confirm the dietary list with the kitchen lead and agree how meals will be identified.",
      "5:45 p.m. · Brief the door host on arrivals, late guests, and the contact for last-minute changes."
    ],
    followThrough: "Escalate any unconfirmed dietary or access requirement to the event lead before guests arrive."
  },
  {
    slug: "local-recommendations",
    category: "Concierge",
    title: "A dinner recommendation",
    summary: "A quick way to turn an open-ended request into two useful options.",
    scenario: "A guest wants dinner nearby, has a modest budget, and needs step-free access.",
    sampleTitle: "At the desk",
    sample: [
      "What time would you like to eat, and how far would you like to walk?",
      "I’ll check two options within your budget and call ahead to verify step-free entry and availability. If one suits you, I can help book it."
    ],
    followThrough: "Share the route, price range, and booking details. If a detail could affect the guest’s visit, verify it directly with the venue."
  }
];

const samples = document.querySelector("#samples");
const dialog = document.querySelector("#case-study");
const caseContent = document.querySelector("#case-content");
let opener;
let returnHash = "";

function element(tag, className, content) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (content) node.textContent = content;
  return node;
}

for (const project of projects) {
  const card = element("li", "sample-card");
  const link = element("a", "sample-link");
  link.href = "#project-" + project.slug;
  link.append(
    element("p", "sample-category", project.category),
    element("h3", "", project.title),
    element("p", "sample-summary", project.summary)
  );
  card.append(link);
  samples.append(card);
}

function showProject() {
  const project = projects.find(item => location.hash === "#project-" + item.slug);
  if (!project) {
    if (dialog.open) dialog.close();
    return;
  }

  const title = element("h2", "", project.title);
  title.id = "case-title";
  const example = element("section", "case-example");
  example.append(element("h3", "", project.sampleTitle));
  for (const paragraph of project.sample) example.append(element("p", "", paragraph));
  caseContent.replaceChildren(
    element("p", "sample-category", project.category + " · Practice scenario"),
    title,
    element("p", "case-scenario", project.scenario),
    example,
    element("h3", "follow-heading", "Follow-through"),
    element("p", "", project.followThrough)
  );

  if (!dialog.open) {
    opener = document.activeElement;
    dialog.showModal();
  }
}

document.addEventListener("click", event => {
  const link = event.target.closest('a[href^="#project-"]');
  if (link) returnHash = location.hash;
});
document.querySelector(".close").addEventListener("click", () => dialog.close());
dialog.addEventListener("close", () => {
  if (location.hash.startsWith("#project-")) {
    history.replaceState(null, "", location.pathname + location.search + returnHash);
  }
  if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
});
window.addEventListener("hashchange", showProject);
showProject();
mountHeaderGallery(projects);
