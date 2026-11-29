/* ============================================================
   ALIJOB - script.js
   A local inclusive job board (final project)

   HOW TO NAVIGATE THIS FILE
   - Press Ctrl+F and search "SECTION 5" (or any number) to jump.
   - Press Ctrl+Shift+O to see a list of every function.
   - Click the little arrows beside a line number to fold a block.

   TABLE OF CONTENTS
   SECTION 1   Settings and data (sample jobs, sample seekers)
   SECTION 2   Saving and loading (localStorage)
   SECTION 3   Page elements (everything we grab from app.html)
   SECTION 4   Small helper functions (average, stars)
   SECTION 5   Job cards, filter, and search          (US1, US4, US5)
   SECTION 6   Job popup and Take down                (US1, US6)
   SECTION 7   Post a Job form                        (US2)
   SECTION 8   Job seekers: cards, rating, search     (US3, US8)
   SECTION 9   Create a Job Seeker Profile form       (US7)
   SECTION 10  Start up (runs once when the page opens)

   RULE OF THUMB FOR THE ORDER
   1. Constants and data go first, so everything below can use them.
   2. Functions go in the middle. They only run when called.
   3. The start-up calls go LAST, after everything exists.
   ============================================================ */


/* ============================================================
   SECTION 1: SETTINGS AND DATA
   Things we might want to change later live here.
   ============================================================ */

// Names of the two "boxes" in the browser (localStorage) where we save data.
const JOBS_KEY = "alijob-my-jobs";
const SEEKERS_KEY = "alijob-seekers";

// How many job seeker cards to show before the "Show more" button.
const SEEKER_PAGE_SIZE = 6;

// The smallest pay (in pesos) allowed when posting a job.
const MIN_PAY = 150;

// The sample jobs. Each job is an OBJECT (one thing described by named
// details) and the jobs array is the LIST of all of them.
// Jobs you post later get "mine: true". These sample jobs do not.
const jobs = [
  {
    title: "House Cleaning",
    location: "Carmen, Cagayan de Oro",
    pay: 500,
    category: "Cleaning",
    description: "Wiping dirty places",
  },
  {
    title: "Babysitter Needed",
    location: "Lapasan, Cagayan de Oro",
    pay: 400,
    category: "Babysitting",
    description: "Experience with infant",
  },
  {
    title: "Garden Cleanup",
    location: "Bulua, Cagayan de Oro",
    pay: 350,
    category: "Gardening",
    description: "Watering my plants.",
  },
  {
    title: "Gardening Services",
    location: "Manolo, Cagayan de Oro",
    pay: 350,
    category: "Gardening",
    description: "Planting flowers in the backyard.",
  },
  {
    title: "Dry Cleaning Services",
    location: "Alae, Manolo Fortich",
    pay: 350,
    category: "Dry Cleaning",
    description:
      "Need help cleaning a 2-bedroom house. Sweeping, mopping, and washing dishes.",
  },
  {
    title: "Handy man for a pool",
    location: "Tankulan, Manolo Fortich",
    pay: 350,
    category: "Handy Man",
    description: "Need help fixing tiles on 100m pool.",
  },
];

// The sample job seekers.
// id    = a unique code, so two people with the same name never mix up
// mine  = true only for profiles created in this browser (sign-up form)
// ratings = a list of numbers from 1 to 5
const seekers = [
  { id: "s1", name: "Maria Santos", icon: "🌱", skill: "Gardening", ratings: [5, 4, 4, 5], mine: false },
  { id: "s2", name: "Juan Dela Cruz", icon: "🧹", skill: "Cleaning", ratings: [3, 4], mine: false },
  { id: "s3", name: "Ana Reyes", icon: "👶", skill: "Babysitting", ratings: [], mine: false },
];

// Values that change while the page is open ("state").
let currentJob = null;                 // the job shown in the popup right now
let seekersShown = SEEKER_PAGE_SIZE;   // how many seeker cards are visible


/* ============================================================
   SECTION 2: SAVING AND LOADING (localStorage)
   localStorage keeps text in the browser, even after a refresh.
   It only stores TEXT, so we use:
     JSON.stringify(...)  to turn our data into text
     JSON.parse(...)      to turn the text back into data
   try/catch stops the page from crashing if storage is blocked
   or the saved text is damaged.
   ============================================================ */

// ----- Jobs: we save only the jobs YOU posted (mine: true) -----

function saveMyJobs() {
  const mine = jobs.filter(function (job) {
    return job.mine;
  });
  try {
    localStorage.setItem(JOBS_KEY, JSON.stringify(mine));
  } catch (error) {
    console.error("Could not save jobs:", error);
  }
}

function loadMyJobs() {
  try {
    const saved = JSON.parse(localStorage.getItem(JOBS_KEY));
    if (Array.isArray(saved)) {
      jobs.unshift(...saved); // put the saved jobs at the front of the list
    }
  } catch (error) {
    console.error("Could not load jobs:", error);
  }
}

// ----- Seekers: we save the WHOLE list (samples, sign-ups, ratings) -----

function saveSeekers() {
  try {
    localStorage.setItem(SEEKERS_KEY, JSON.stringify(seekers));
  } catch (error) {
    console.error("Could not save seekers:", error);
  }
}

// Checks that one saved item really looks like a seeker.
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
      return; // nothing saved yet, so keep the sample seekers
    }

    // Keep only valid seekers, and only whole-number ratings from 1 to 5.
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
      seekers.length = 0;       // empty the list...
      seekers.push(...clean);   // ...and fill it with the saved seekers
    }
  } catch (error) {
    console.error("Could not load seekers:", error);
  }
}


/* ============================================================
   SECTION 3: PAGE ELEMENTS
   We find every element once, here, and reuse it below.
   If you see a red error saying "null", an id here does not
   match an id in app.html. Check the spelling first.
   ============================================================ */

// Job grid, filter, and search
const jobGrid = document.querySelector(".job-grid");
const categoryFilter = document.getElementById("category-filter");
const searchInput = document.getElementById("search-input");

// Job popup
const popup = document.getElementById("job-popup");
const popupTitle = document.getElementById("popup-title");
const popupCategory = document.getElementById("popup-category");
const popupDescription = document.getElementById("popup-description");
const popupLocation = document.getElementById("popup-location");
const popupPay = document.getElementById("popup-pay");
const popupClose = document.getElementById("popup-close");
const popupTakedown = document.getElementById("popup-takedown");

// Post a Job form
const postForm = document.getElementById("post-form");
const postMessageEl = document.getElementById("post-message");

// Job seekers section
const seekerSearch = document.getElementById("seeker-search");
const seekerSkillFilter = document.getElementById("seeker-skill-filter");
const seekerList = document.querySelector(".seeker-list");
const seekerCount = document.getElementById("seeker-count");
const seekerMore = document.getElementById("seeker-more");
const ratingMessage = document.getElementById("rating-message");

// Create a Job Seeker Profile form
const signupForm = document.getElementById("signup-form");
const signupMessage = document.getElementById("signup-message");


/* ============================================================
   SECTION 4: SMALL HELPER FUNCTIONS
   Tiny tools used by other sections.
   ============================================================ */

// Average of a list of ratings. Returns null when there are none,
// because 0 divided by 0 would give "NaN" (not a number).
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

// Turns an average into five symbols, like ★★★★☆ (rounded to a whole number).
function makeStars(average) {
  const filled = Math.round(average);
  return "★".repeat(filled) + "☆".repeat(5 - filled);
}

// Writes "1 star" or "3 stars" correctly.
function pluralStars(count) {
  return count + (count === 1 ? " star" : " stars");
}


/* ============================================================
   SECTION 5: JOB CARDS, FILTER, AND SEARCH   (US1, US4, US5)
   ============================================================ */

// Builds ONE job card from ONE job object.
// We use textContent (not innerHTML) so typed text can never run as code.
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

  card.append(titleEl, locationEl, payEl, categoryEl);

  // Click opens the popup for THIS card's job.
  card.addEventListener("click", function () {
    openJobPopup(job);
  });

  // Keyboard support: Tab can reach the card, Enter or Space opens it.
  card.tabIndex = 0;
  card.setAttribute("role", "button");
  card.addEventListener("keydown", function (event) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault(); // stops the Space bar from scrolling the page
      openJobPopup(job);
    }
  });

  return card;
}

// Draws a list of jobs in the grid (or "No jobs found.").
function showJobs(list) {
  jobGrid.innerHTML = ""; // clear the old cards first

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

// Reads the category dropdown and the search box, then shows only
// the jobs that match BOTH.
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


/* ============================================================
   SECTION 6: JOB POPUP AND TAKE DOWN   (US1, US6)
   ============================================================ */

// Fills the ONE shared popup with a job's details and opens it.
// We reuse one popup because ids must be unique on a page.
function openJobPopup(job) {
  popupTitle.textContent = job.title;
  if (popupCategory) {
    popupCategory.textContent = "Category: " + job.category;
  }
  popupDescription.textContent = job.description;
  popupLocation.textContent = "Location: " + job.location;
  popupPay.textContent = "Pay: ₱" + job.pay;

  currentJob = job; // remember it, so Take down knows which job to remove

  // Only jobs you posted get the Take down button.
  // "!" means "not", so hidden = true when job.mine is not true.
  popupTakedown.hidden = !job.mine;

  popup.showModal(); // showModal also gives us Esc-to-close for free
}

popupClose.addEventListener("click", function () {
  popup.close();
});

// Take down: confirm, remove from the list, save, and redraw.
popupTakedown.addEventListener("click", function () {
  // Guard 1: stop if there is no job, or it is not one of yours.
  if (currentJob === null || !currentJob.mine) {
    return;
  }

  // Guard 2: stop if the person clicks Cancel in the confirm box.
  const sure = confirm(
    "Take down \"" + currentJob.title + "\"? This cannot be undone."
  );
  if (!sure) {
    return;
  }

  // indexOf finds the job's position. splice removes it. We check for -1
  // ("not found") so we never remove the wrong job by mistake.
  const index = jobs.indexOf(currentJob);
  if (index !== -1) {
    jobs.splice(index, 1);
  }
  saveMyJobs();

  currentJob = null;
  popup.close();
  applyFilters(); // redraw, keeping the current filter and search
});


/* ============================================================
   SECTION 7: POST A JOB FORM   (US2)
   ============================================================ */

// Checks the form fields in the order they appear on screen.
// Returns the FIRST problem as text, or "" (empty) when everything is fine.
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
  // The field gives us text like "99", so Number() makes it a real number.
  if (Number(pay) < MIN_PAY) {
    return "The pay must be at least ₱" + MIN_PAY + ".";
  }
  if (description === "") return "Please enter the description.";
  return "";
}

postForm.addEventListener("submit", function (event) {
  event.preventDefault(); // stop the page from refreshing

  // 1. Validate first. If there is a problem, show it and stop.
  const problem = validatePost();
  if (problem !== "") {
    postMessageEl.textContent = problem;
    return;
  }

  // 2. Build the new job. The keys must match the sample jobs exactly,
  //    because the cards and the popup read job.title, job.pay, and so on.
  const newJob = {
    title: document.getElementById("post-title").value.trim(),
    location: document.getElementById("post-location").value.trim(),
    pay: Number(document.getElementById("post-pay").value),
    category: document.getElementById("post-category").value,
    description: document.getElementById("post-description").value.trim(),
    mine: true, // marks it as yours, so it gets the Take down button
  };

  // 3. Add it to the FRONT of the list and save.
  jobs.unshift(newJob);
  saveMyJobs();

  // 4. Reset the filters so the new card is always visible, then redraw.
  categoryFilter.value = "all";
  searchInput.value = "";
  showJobs(jobs);

  // 5. Clear the form and tell the person it worked.
  postForm.reset();
  postMessageEl.textContent = "Job posted! It is now the first card in the list.";
});


/* ============================================================
   SECTION 8: JOB SEEKERS - CARDS, RATING, SEARCH   (US3, US8)
   ============================================================ */

// Builds ONE seeker card: icon, name, skill, stars, and rating buttons.
function createSeekerCard(seeker) {
  const card = document.createElement("article");
  card.className = "seeker-card";

  const iconEl = document.createElement("span");
  iconEl.className = "seeker-icon";
  iconEl.textContent = seeker.icon;
  iconEl.setAttribute("aria-hidden", "true"); // decoration, so screen readers skip it

  const nameEl = document.createElement("h3");
  nameEl.className = "seeker-name";
  nameEl.textContent = seeker.name;

  const skillEl = document.createElement("p");
  skillEl.className = "seeker-skill";
  skillEl.textContent = "Skill: " + seeker.skill;

  // The rating line: stars plus the number, or "No ratings yet".
  const ratingEl = document.createElement("p");
  ratingEl.className = "seeker-rating";

  const average = getAverage(seeker.ratings);
  if (average === null) {
    ratingEl.textContent = "No ratings yet";
  } else {
    const starsEl = document.createElement("span");
    starsEl.className = "stars";
    starsEl.textContent = makeStars(average);
    starsEl.setAttribute("aria-hidden", "true"); // the number below is read instead

    const numberEl = document.createElement("span");
    numberEl.className = "rating-number";
    numberEl.textContent = " " + average.toFixed(1); // one decimal, like 4.0

    ratingEl.append(starsEl, numberEl);
  }

  // The row of five clickable stars ("Rate: ★ ★ ★ ★ ★").
  const rateRow = document.createElement("div");
  rateRow.className = "rate-row";

  const rateLabel = document.createElement("span");
  rateLabel.textContent = "Rate: ";
  rateRow.append(rateLabel);

  // "let star" gives every button its OWN number (1 to 5).
  for (let star = 1; star <= 5; star++) {
    const starButton = document.createElement("button");
    starButton.type = "button";
    starButton.className = "rate-star";
    starButton.textContent = "★";
    starButton.setAttribute(
      "aria-label",
      "Rate " + seeker.name + " " + pluralStars(star)
    );
    // data- attributes remember who and which star, so we can refocus later.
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

// Returns the seekers that match BOTH the skill dropdown and the name search.
function getMatchingSeekers() {
  const keyword = seekerSearch.value.trim().toLowerCase();
  const skill = seekerSkillFilter.value;

  return seekers.filter(function (seeker) {
    const matchesSkill = skill === "all" || seeker.skill === skill;
    const matchesName = seeker.name.toLowerCase().includes(keyword);
    return matchesSkill && matchesName;
  });
}

// Draws the seeker cards: the first few matches, the count line,
// and the Show more button (only when there are more to show).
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

  // slice(0, n) takes the first n matches.
  matches.slice(0, seekersShown).forEach(function (seeker) {
    seekerList.append(createSeekerCard(seeker));
  });

  const shown = Math.min(seekersShown, matches.length);
  seekerCount.textContent =
    "Showing " + shown + " of " + matches.length + " job seekers";
  seekerMore.hidden = matches.length <= seekersShown;
}

// Adds a rating, saves, redraws, and announces the new average.
function rateSeeker(seeker, value) {
  seeker.ratings.push(value);
  saveSeekers();
  showSeekers();

  ratingMessage.textContent =
    "You gave " + seeker.name + " " + pluralStars(value) +
    ". New average: " + getAverage(seeker.ratings).toFixed(1);

  // Redrawing destroys the button that was clicked, so keyboard focus would
  // be lost. We find the matching new button and focus it again.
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

// Search or filter changed: go back to the first page of results.
function resetSeekerView() {
  seekersShown = SEEKER_PAGE_SIZE;
  showSeekers();
}

seekerSearch.addEventListener("input", resetSeekerView);
seekerSkillFilter.addEventListener("change", resetSeekerView);

// Show more: reveal another page of cards and focus the first new one.
seekerMore.addEventListener("click", function () {
  const before = seekersShown;
  seekersShown += SEEKER_PAGE_SIZE;
  showSeekers();

  const firstNew = seekerList.querySelectorAll(".seeker-card")[before];
  if (firstNew) {
    firstNew.tabIndex = -1; // lets the card take focus without joining Tab order
    firstNew.focus();
  }
});


/* ============================================================
   SECTION 9: CREATE A JOB SEEKER PROFILE FORM   (US7)
   ============================================================ */

// Same pattern as validatePost: first problem, or "" when all is fine.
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
    // A unique id from the time plus random characters, so two people with
    // the same name never share ratings.
    id: "u" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
    name: document.getElementById("signup-name").value.trim(),
    icon: document.getElementById("signup-icon").value,
    skill: document.getElementById("signup-skill").value,
    ratings: [],
    mine: true, // marks it as created in this browser
  };

  seekers.unshift(newSeeker);
  saveSeekers();

  // Clear the seeker search and filter so the new profile is visible.
  seekerSearch.value = "";
  seekerSkillFilter.value = "all";
  resetSeekerView();

  signupForm.reset();
  signupMessage.textContent =
    "Profile created! You are now the first job seeker in the list.";
});


/* ============================================================
   SECTION 10: START UP
   These lines run once, when the page opens. They are LAST on
   purpose: everything above must exist before we call it.
   ============================================================ */

loadMyJobs();      // 1. put your saved jobs at the front of the list
loadSeekers();     // 2. replace the sample seekers with the saved ones
showJobs(jobs);    // 3. draw the job cards
showSeekers();     // 4. draw the seeker cards
