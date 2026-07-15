/**
 * This script handles the core functionality of the Notes App.
 * - Creating new note cards.
 * - Saving note data to the browser's localStorage.
 * - Displaying notes from localStorage.
 * - Handling UI interactions like navigation (next/previous), editing, and opening notes.
 * - Applying color themes to cards.
 */

// ==========================================
// 1. INPUT SELECTORS
// ==========================================
// Select all necessary DOM elements from the modal form and the main page.
// This makes them easily accessible throughout the script.

// Modal form inputs
const profileImgInput = document.querySelector(
  'input[placeholder="Profile Image URL"]',
);
const fullNameInput = document.querySelector('input[placeholder="Full Name"]');
const homeTownInput = document.querySelector('input[placeholder="Home Town"]');

// Textarea (Description)
const descriptionInput = document.querySelector("textarea.modal-input");

// Categories (Radio Buttons)
const categoryRadios = document.querySelectorAll('input[name="category"]');

// The form element itself to handle submission events.
const modalFormSubmit = document.querySelector(".modal-form");

// Navigation Buttons (Previous and Next)
const navBtns = document.querySelectorAll(".nav-btn");
const prevBtn = navBtns[0]; // The first button is 'Previous' (Up Arrow)
const nextBtn = navBtns[1]; // The second button is 'Next' (Down Arrow)

// ==========================================
// 2. GLOBAL STATE
// ==========================================
// These variables hold the application's state.

const Tasks = []; // Note: This array is declared but not used. Data is handled directly with localStorage.
let currentIndex = 0; // Keeps track of the index of the currently displayed card.
let editId = null; // Will be used to identify which note is being edited (for future functionality).

// ==========================================
// 3. SAVE TO LOCALSTORAGE
// ==========================================
// This function saves a new note object to localStorage.
function addtolocaltorage(obj) {
  let oldTask = [];
  if (localStorage.getItem("Tasks") === null) {
    oldTask.push(obj);
    localStorage.setItem("Tasks", JSON.stringify(oldTask));
  } else {
    oldTask = JSON.parse(localStorage.getItem("Tasks"));
    oldTask.push(obj);
    localStorage.setItem("Tasks", JSON.stringify(oldTask));
  }
}

// ==========================================
// 4. FORM SUBMIT EVENT (ADD NOTE)
// ==========================================
// This event listener handles the creation of a new note when the form is submitted.
modalFormSubmit.addEventListener("submit", (e) => {
  e.preventDefault(); // Prevent the default browser action of reloading the page on form submission.

  // 1. Get the trimmed values from all input fields.
  const profileImgVal = profileImgInput.value.trim();
  const fullNameVal = fullNameInput.value.trim();
  const homeTownVal = homeTownInput.value.trim();
  const descVal = descriptionInput.value.trim();

  // 2. Find the currently selected category radio button and get its value.
  const selectedCategory = document.querySelector(
    'input[name="category"]:checked',
  ).value;

  // 3. Basic validation to ensure no fields are empty.
  if (profileImgVal === "") {
    alert("Invalid URL");
    return;
  }

  if (fullNameVal === "") {
    alert("Invalid Name");
    return;
  }

  if (homeTownVal === "") {
    alert("Invalid Town");
    return;
  }

  if (descVal === "") {
    alert("Invalid Description");
    return;
  }

  // 4. Create a new note object with a unique ID based on the current timestamp.
  const newNote = {
    id: Date.now(), // Using Date.now() is a simple way to get a unique ID.
    profileImg: profileImgVal,
    fullName: fullNameVal,
    homeTown: homeTownVal,
    description: descVal,
    category: selectedCategory,
  };
  addtolocaltorage(newNote); // Save the new note to localStorage.
  console.log("Data successfully saved: ", newNote);

  // 5. Reset the form fields and close the modal by unchecking the toggle checkbox.
  modalFormSubmit.reset();
  document.getElementById("modal-toggle").checked = false;

  // 6. After adding a new note, jump directly to it.
  let allTask = JSON.parse(localStorage.getItem("Tasks")) || [];
  currentIndex = allTask.length - 1; // Last index set kiya
  showSingleCard(currentIndex); // UI update kardi
});

// ==========================================
// 5. SHOW SINGLE CARD FUNCTION
// ==========================================
// This function is responsible for rendering a single note card on the screen based on its index.
function showSingleCard(index) {
  let allTask = JSON.parse(localStorage.getItem("Tasks")) || [];

  // First, remove the previously displayed card to make way for the new one.
  const existingCard = document.querySelector(".main-card");
  if (existingCard) {
    existingCard.remove();
  }

  // If there are no tasks in localStorage, do nothing.
  if (allTask.length === 0) {
    return;
  }

  // Get the specific task object from the array using the provided index.
  const task = allTask[index];

  // Dynamically create all the HTML elements for the card.
  const mainCard = document.createElement("main");
  mainCard.className = "main-card";

  // Card Header & Image
  const cardHeader = document.createElement("div");
  cardHeader.className = "card-header";
  const profileImg = document.createElement("img");
  profileImg.className = "profile-img";
  profileImg.src = task.profileImg;
  profileImg.alt = "Profile";
  cardHeader.appendChild(profileImg);

  // User Name
  const userName = document.createElement("h1");
  userName.className = "user-name";
  userName.textContent = task.fullName;

  // Info Grid
  const infoGrid = document.createElement("div");
  infoGrid.className = "info-grid";

  // Column 1
  const infoColumn1 = document.createElement("div");
  infoColumn1.className = "info-column";
  const labelTown = document.createElement("span");
  labelTown.className = "info-label";
  labelTown.textContent = "Home Town";
  const valueTown = document.createElement("span");
  valueTown.className = "info-value";
  valueTown.textContent = task.homeTown;
  infoColumn1.append(labelTown, valueTown);

  // Column 2
  const infoColumn2 = document.createElement("div");
  infoColumn2.className = "info-column";
  const labelCategory = document.createElement("span");
  labelCategory.className = "info-label";
  labelCategory.textContent = "Category";
  const valueCategory = document.createElement("span");
  valueCategory.className = "info-value";
  valueCategory.textContent = task.category;
  infoColumn2.append(labelCategory, valueCategory);

  infoGrid.append(infoColumn1, infoColumn2);

  // ==========================================
  // Create the description text element, which will be hidden by default.
  const descText = document.createElement("p");
  descText.className = "note-description";
  descText.textContent = task.description;
  descText.style.display = "none";
  descText.style.marginTop = "24px";
  descText.style.color = "var(--text-muted)";
  descText.style.fontSize = "15px";
  descText.style.lineHeight = "1.6";
  descText.style.borderTop = "1px solid #eaeaea";
  descText.style.paddingTop = "16px";

  // ==========================================
  // Create the action buttons ("Open Note" and "Edit").
  // ==========================================
  const cardActions = document.createElement("div");
  cardActions.className = "card-actions";
  cardActions.style.marginTop = "32px";

  const primaryBtn = document.createElement("button");
  primaryBtn.className = "btn btn-primary";
  primaryBtn.textContent = "Open Note";

  const secondaryBtn = document.createElement("button");
  secondaryBtn.className = "btn btn-secondary";
  secondaryBtn.textContent = "Edit";

  // Add a click event listener to the "Open Note" button to toggle the description's visibility.
  primaryBtn.addEventListener("click", () => {
    if (descText.style.display === "none") {
      descText.style.display = "block"; // Show description
      primaryBtn.textContent = "Close Note"; // Change button text
    } else {
      descText.style.display = "none"; // Hide description
      primaryBtn.textContent = "Open Note"; // Change button text back
    }
  });

  cardActions.append(primaryBtn, secondaryBtn);

  // Append all the created elements to the main card container.
  mainCard.append(cardHeader, userName, infoGrid, descText, cardActions);

  // ==========================================
  // COLOR RESTORE LOGIC: If a color was previously saved for this card, apply it.
  // ==========================================
  // This ensures that the card's color persists between sessions.
  if (task.cardColor) {
    mainCard.style.backgroundColor = task.cardColor;

    if (task.cardColor === "#1a1a1a" || task.cardColor === "#9b59b6") {
      mainCard.style.color = "#ffffff";
      mainCard
        .querySelectorAll(".info-label, .note-description")
        .forEach((el) => (el.style.color = "#dddddd"));
      mainCard
        .querySelectorAll(".info-value, .user-name")
        .forEach((el) => (el.style.color = "#ffffff"));
    } else {
      mainCard.style.color = "var(--text-dark)";
      mainCard
        .querySelectorAll(".info-label, .note-description")
        .forEach((el) => (el.style.color = "var(--text-muted)"));
      mainCard
        .querySelectorAll(".info-value, .user-name")
        .forEach((el) => (el.style.color = "var(--text-dark)"));
    }
  }

  // Insert the newly created card into the DOM, between the left and right toolbars.
  const appWrapper = document.querySelector(".app-wrapper");
  const rightToolbar = document.querySelector(".right-toolbar");
  appWrapper.insertBefore(mainCard, rightToolbar);
}

// ==========================================
// 6. NEXT & PREVIOUS BUTTON LOGIC
// ==========================================
// These event listeners handle navigation between cards.
prevBtn.addEventListener("click", () => {
  let allTask = JSON.parse(localStorage.getItem("Tasks")) || [];

  // If we are not on the first card, decrement the index and show the previous card.
  if (currentIndex > 0) {
    currentIndex--;
    showSingleCard(currentIndex);
  }
});

nextBtn.addEventListener("click", () => {
  let allTask = JSON.parse(localStorage.getItem("Tasks")) || [];

  // If we are not on the last card, increment the index and show the next card.
  if (currentIndex < allTask.length - 1) {
    currentIndex++;
    showSingleCard(currentIndex);
  }
});

// ==========================================
// 7. PAGE LOAD HONE PAR PEHLA CARD DIKHAO
// ==========================================
// When the page first loads, call showSingleCard with the initial index (0) to display the first note.
showSingleCard(currentIndex);

// ==========================================
// 8. RIGHT SIDE COLOR SELECTOR LOGIC
// ==========================================
// This logic handles changing the background color of the current card.
let colorDots = document.querySelectorAll(".color-dot");
colorDots.forEach((dots) => {
  dots.addEventListener("click", (e) => {
    // Get the color value from the clicked dot's '--dot-color' CSS custom property.
    const clickedColor = e.target.style.getPropertyValue("--dot-color").trim();

    let allTask = JSON.parse(localStorage.getItem("Tasks")) || [];

    // Security check: If there are no tasks or no card is currently displayed, do nothing.
    if (allTask.length === 0 || !allTask[currentIndex]) {
      console.log("No task available to apply color to.");
      return;
    }

    // Update the 'cardColor' property of the current task object and save it back to localStorage.
    allTask[currentIndex].cardColor = clickedColor;
    localStorage.setItem("Tasks", JSON.stringify(allTask));

    let mainCard = document.querySelector(".main-card");

    if (mainCard) {
      mainCard.style.backgroundColor = clickedColor;
      if (clickedColor === "#1a1a1a" || clickedColor === "#9b59b6") {
        mainCard.style.color = "#ffffff";
        // For dark backgrounds, change text colors to be light for better readability.
        mainCard
          .querySelectorAll(".info-label, .note-description")
          .forEach((el) => (el.style.color = "#dddddd"));
        mainCard
          .querySelectorAll(".info-value, .user-name")
          .forEach((el) => (el.style.color = "#ffffff"));
      } else {
        // For light backgrounds, revert text colors to the default dark theme.
        mainCard.style.color = "var(--text-dark)";
        mainCard
          .querySelectorAll(".info-label, .note-description")
          .forEach((el) => (el.style.color = "var(--text-muted)"));
        mainCard
          .querySelectorAll(".info-value, .user-name")
          .forEach((el) => (el.style.color = "var(--text-dark)"));
      }
    }
  });
});
