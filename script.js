const jobs = [
  {
    title: "House Cleaning",
    location: "Carmen, Cagayan de Oro",
    pay: 500,
    category: "Cleaning",
    description: "Discription: wiping dirty places",
  },
  {
    title: "Babysitter Needed",
    location: "Lapasan, Cagayan de Oro",
    pay: 400,
    category: "Babysitting",
    description: "Discription: experience with infant",
  },
  {
    title: "Garden Cleanup",
    location: "Bulua, Cagayan de Oro",
    pay: 350,
    category: "Gardening",
    description: "Discription: watering my plants.",
  },
  {
    title: "Gardening Services",
    location: "Manolo, Cagayan de Oro",
    pay: 350,
    category: "Gardening",
    description: "Discription: planting flowers in the backyard.",
  },
  {
    title: "Dry Cleaning Services",
    location: "Alae, Manolo Fortich",
    pay: 350,
    category: "Dry Cleaning",
    description:
      "Discription: Need help cleaning a 2-bedroom house. Sweeping, mopping, and washing dishes.",
  },
  {
    title: "Handy man for a pool",
    location: "Tankulan, Manolo Fortich",
    pay: 350,
    category: "Handy Man",
    description: "Discription: Need help fixing tiles on 100m pool.",
  },
];

const STORAGE_KEY = "alijob-my-jobs";

function saveMyJobs() {
  const mine = jobs.filter(function (job) {
    return job.mine;
  });
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(mine));
  } catch (error) {
    console.error("Could not save jobs:", error);
  }
}

function loadMyJobs() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (Array.isArray(saved)) {
      jobs.unshift(...saved);
    }
  } catch (error) {
    console.error("Could not load jobs:", error);
  }
}

loadMyJobs();

function createJobCard(job) {
  const card = document.createElement("article");
  card.className = "job-card";

  const titleEl = document.createElement("h3");
  titleEl.className = "job-title";
  titleEl.textContent = job.title;

  const locationEl = document.createElement("p");
  locationEl.className = "job-location";
  locationEl.textContent = "Location: " + job.location;

  const payEl = document.createElement("p");
  payEl.className = "job-pay";
  payEl.textContent = "Pay: ₱" + job.pay;

  const categoryEl = document.createElement("p");
  categoryEl.className = "job-category";
  categoryEl.textContent = "Category: " + job.category;

  const descriptionEl = document.createElement("p");
  descriptionEl.className = "description";
  descriptionEl.textContent = "description: " + job.description;

  card.append(titleEl, locationEl, payEl, categoryEl);
  card.addEventListener("click", function () {
    openJobPopup(job);
  });
  card.tabIndex = 0;
  card.setAttribute("role", "button");

  card.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openJobPopup(job);
    }
  });
  return card;
}

console.log(jobs);
const jobGrid = document.querySelector(".job-grid");
function showJobs(list) {
  jobGrid.innerHTML = "";

  if (list.length === 0) {
    const message = document.createElement("p");
    message.className = "no-results";
    message.textContent = "No jobs found.";
    jobGrid.append(message);
    return;
  }

  list.forEach(function (job) {
    jobGrid.append(createJobCard(job));
  });
}

showJobs(jobs);
const categoryFilter = document.getElementById("category-filter");
const searchInput = document.getElementById("search-input");

function applyFilters() {
  const selected = categoryFilter.value;
  const keyword = searchInput.value.trim().toLowerCase();

  const result = jobs.filter(function (job) {
    const matchesCategory = selected === "all" || job.category === selected;
    const matchesKeyword =
      job.title.toLowerCase().includes(keyword) ||
      job.location.toLowerCase().includes(keyword);
    return matchesCategory && matchesKeyword;
  });

  showJobs(result);
}

categoryFilter.addEventListener("change", applyFilters);
searchInput.addEventListener("input", applyFilters);
const popup = document.getElementById("job-popup");
const popupClose = document.getElementById("popup-close");
const popupTakedown = document.getElementById("popup-takedown");
let currentJob = null;

function openJobPopup(job) {
  document.getElementById("popup-title").textContent = job.title;
  document.getElementById("popup-title").textContent = job.title;
  document.getElementById("popup-category").textContent =
    "Category: " + job.category;
  document.getElementById("popup-description").textContent = job.description;
  document.getElementById("popup-location").textContent =
    "Location: " + job.location;
  document.getElementById("popup-pay").textContent = "Pay: ₱" + job.pay;
  currentJob = job;
  popupTakedown.hidden = !job.mine;
  popup.showModal();
  popup.showModal();
}

popupClose.addEventListener("click", function () {
  popup.close();
});

const postForm = document.getElementById("post-form");
const postMessageEl = document.getElementById("post-message");

function validatePost() {
  const title = document.getElementById("post-title").value.trim();
  const category = document.getElementById("post-category").value;
  const place = document.getElementById("post-location").value.trim();
  const pay = document.getElementById("post-pay").value;
  const description = document.getElementById("post-description").value.trim();

  if (title === "") return "Please enter the title.";
  if (category === "") return "Please choose a category.";
  if (place === "") return "Please enter the location.";
  if (pay === "") return "Please enter the pay.";
  if (Number(pay) < 150) return "The pay must be at least ₱150.";
  if (description === "") return "Please enter the description.";
  return "";
}
postForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const problem = validatePost();
  if (problem !== "") {
    postMessageEl.textContent = problem;
    return;
  }

  const newJob = {
    title: document.getElementById("post-title").value.trim(),
    location: document.getElementById("post-location").value.trim(),
    pay: Number(document.getElementById("post-pay").value),
    category: document.getElementById("post-category").value,
    description: document.getElementById("post-description").value.trim(),
    description: document.getElementById("post-description").value.trim(),
    mine: true,
  };

  jobs.unshift(newJob);
  saveMyJobs();

  categoryFilter.value = "all";
  searchInput.value = "";
  showJobs(jobs);

  postForm.reset();
  postMessageEl.textContent =
    "Job posted! It is now the first card in the list.";
});

popupTakedown.addEventListener("click", function () {
  if (currentJob === null || !currentJob.mine) {
    return;
  }

  const sure = confirm(
    'Take down "' + currentJob.title + '"? This cannot be undone.',
  );
  if (!sure) {
    return;
  }

  const index = jobs.indexOf(currentJob);
  if (index !== -1) {
    jobs.splice(index, 1);
  }
  saveMyJobs();

  currentJob = null;
  popup.close();
  applyFilters();
});

const SEEKERS_KEY = "alijob-seekers";

const seekers = [
  { id: "s1", name: "Maria Santos", icon: "🌱", skill: "Gardening", ratings: [5, 4, 4, 5], mine: false },
  { id: "s2", name: "Juan Dela Cruz", icon: "🧹", skill: "Cleaning", ratings: [3, 4], mine: false },
  { id: "s3", name: "Ana Reyes", icon: "👶", skill: "Babysitting", ratings: [], mine: false },
];

function saveSeekers() {
  try {
    localStorage.setItem(SEEKERS_KEY, JSON.stringify(seekers));
  } catch (error) {
    console.error("Could not save seekers:", error);
  }
}

function isValidSeeker(item) {
  return (
    item !== null &&
    typeof item === "object" &&
    typeof item.id === "string" &&
    typeof item.name === "string" &&
    typeof item.icon === "string" &&
    typeof item.skill === "string" &&
    Array.isArray(item.ratings)
  );
}

function loadSeekers() {
  try {
    const saved = JSON.parse(localStorage.getItem(SEEKERS_KEY));
    if (!Array.isArray(saved)) {
      return;
    }
    const clean = saved.filter(isValidSeeker).map(function (item) {
      return {
        id: item.id,
        name: item.name,
        icon: item.icon,
        skill: item.skill,
        ratings: item.ratings.filter(function (value) {
          return Number.isInteger(value) && value >= 1 && value <= 5;
        }),
        mine: item.mine === true,
      };
    });
    if (clean.length > 0) {
      seekers.length = 0;
      seekers.push(...clean);
    }
  } catch (error) {
    console.error("Could not load seekers:", error);
  }
}

function getAverage(ratings) {
  if (ratings.length === 0) {
    return null;
  }
  let total = 0;
  ratings.forEach(function (rating) {
    total += rating;
  });
  return total / ratings.length;
}

function makeStars(average) {
  const filled = Math.round(average);
  return "★".repeat(filled) + "☆".repeat(5 - filled);
}

const seekerList = document.querySelector(".seeker-list");
const ratingMessage = document.getElementById("rating-message");
const seekerSearch = document.getElementById("seeker-search");
const seekerSkillFilter = document.getElementById("seeker-skill-filter");
const seekerMore = document.getElementById("seeker-more");
const seekerCount = document.getElementById("seeker-count");

const SEEKER_PAGE_SIZE = 6;
let seekersShown = SEEKER_PAGE_SIZE;

function pluralStars(count) {
  return count + (count === 1 ? " star" : " stars");
}

function createSeekerCard(seeker) {
  const card = document.createElement("article");
  card.className = "seeker-card";

  const iconEl = document.createElement("span");
  iconEl.className = "seeker-icon";
  iconEl.textContent = seeker.icon;
  iconEl.setAttribute("aria-hidden", "true");

  const nameEl = document.createElement("h3");
  nameEl.className = "seeker-name";
  nameEl.textContent = seeker.name;

  const skillEl = document.createElement("p");
  skillEl.className = "seeker-skill";
  skillEl.textContent = "Skill: " + seeker.skill;

  const ratingEl = document.createElement("p");
  ratingEl.className = "seeker-rating";

  const average = getAverage(seeker.ratings);
  if (average === null) {
    ratingEl.textContent = "No ratings yet";
  } else {
    const starsEl = document.createElement("span");
    starsEl.className = "stars";
    starsEl.textContent = makeStars(average);
    starsEl.setAttribute("aria-hidden", "true");

    const numberEl = document.createElement("span");
    numberEl.className = "rating-number";
    numberEl.textContent = " " + average.toFixed(1);

    ratingEl.append(starsEl, numberEl);
  }

  const rateRow = document.createElement("div");
  rateRow.className = "rate-row";

  const rateLabel = document.createElement("span");
  rateLabel.textContent = "Rate: ";
  rateRow.append(rateLabel);

  for (let star = 1; star <= 5; star++) {
    const starButton = document.createElement("button");
    starButton.type = "button";
    starButton.className = "rate-star";
    starButton.textContent = "★";
    starButton.setAttribute(
      "aria-label",
      "Rate " + seeker.name + " " + pluralStars(star)
    );
    starButton.dataset.seeker = seeker.id;
    starButton.dataset.star = String(star);
    starButton.addEventListener("click", function () {
      rateSeeker(seeker, star);
    });
    rateRow.append(starButton);
  }

  const info = document.createElement("div");
  info.className = "seeker-info";
  info.append(nameEl, skillEl, ratingEl, rateRow);

  card.append(iconEl, info);
  return card;
}

function getMatchingSeekers() {
  const keyword = seekerSearch.value.trim().toLowerCase();
  const skill = seekerSkillFilter.value;

  return seekers.filter(function (seeker) {
    const matchesSkill = skill === "all" || seeker.skill === skill;
    const matchesName = seeker.name.toLowerCase().includes(keyword);
    return matchesSkill && matchesName;
  });
}

function showSeekers() {
  const matches = getMatchingSeekers();
  seekerList.innerHTML = "";

  if (matches.length === 0) {
    const message = document.createElement("p");
    message.className = "no-results";
    message.textContent = "No job seekers found.";
    seekerList.append(message);
    seekerCount.textContent = "";
    seekerMore.hidden = true;
    return;
  }

  matches.slice(0, seekersShown).forEach(function (seeker) {
    seekerList.append(createSeekerCard(seeker));
  });

  const shown = Math.min(seekersShown, matches.length);
  seekerCount.textContent =
    "Showing " + shown + " of " + matches.length + " job seekers";
  seekerMore.hidden = matches.length <= seekersShown;
}

function rateSeeker(seeker, value) {
  seeker.ratings.push(value);
  saveSeekers();
  showSeekers();

  ratingMessage.textContent =
    "You gave " + seeker.name + " " + pluralStars(value) +
    ". New average: " + getAverage(seeker.ratings).toFixed(1);

  const sameStar = Array.from(seekerList.querySelectorAll(".rate-star")).find(
    function (button) {
      return (
        button.dataset.seeker === seeker.id &&
        button.dataset.star === String(value)
      );
    }
  );
  if (sameStar) {
    sameStar.focus();
  }
}

function resetSeekerView() {
  seekersShown = SEEKER_PAGE_SIZE;
  showSeekers();
}

seekerSearch.addEventListener("input", resetSeekerView);
seekerSkillFilter.addEventListener("change", resetSeekerView);

seekerMore.addEventListener("click", function () {
  const before = seekersShown;
  seekersShown += SEEKER_PAGE_SIZE;
  showSeekers();

  const firstNew = seekerList.querySelectorAll(".seeker-card")[before];
  if (firstNew) {
    firstNew.tabIndex = -1;
    firstNew.focus();
  }
});

loadSeekers();
showSeekers();

const signupForm = document.getElementById("signup-form");
const signupMessage = document.getElementById("signup-message");

function validateSignup() {
  const name = document.getElementById("signup-name").value.trim();
  const skill = document.getElementById("signup-skill").value;
  const icon = document.getElementById("signup-icon").value;

  if (name === "") return "Please enter your name.";
  if (skill === "") return "Please choose a skill.";
  if (icon === "") return "Please choose an icon.";
  return "";
}

signupForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const problem = validateSignup();
  if (problem !== "") {
    signupMessage.textContent = problem;
    return;
  }

  const newSeeker = {
    id: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: document.getElementById("signup-name").value.trim(),
    icon: document.getElementById("signup-icon").value,
    skill: document.getElementById("signup-skill").value,
    ratings: [],
    mine: true,
  };

  seekers.unshift(newSeeker);
  saveSeekers();

  seekerSearch.value = "";
  seekerSkillFilter.value = "all";
  resetSeekerView();

  signupForm.reset();
  signupMessage.textContent =
    "Profile created! You are now the first job seeker in the list.";
});

const shortcutButtons = document.querySelectorAll(".shortcut");

function syncShortcuts() {
  shortcutButtons.forEach(function (button) {
    const active = button.dataset.category === categoryFilter.value;
    button.setAttribute("aria-pressed", String(active));
  });
}

shortcutButtons.forEach(function (button) {
  button.addEventListener("click", function () {
    categoryFilter.value = button.dataset.category;
    applyFilters();
    syncShortcuts();
  });
});

categoryFilter.addEventListener("change", syncShortcuts);
postForm.addEventListener("submit", syncShortcuts);