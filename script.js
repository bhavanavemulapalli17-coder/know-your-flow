
// KNOW YOUR FLOW - CYCLE TRACKER

const lastPeriodInput = document.getElementById("lastPeriod");
const cycleLengthInput = document.getElementById("cycleLength");
const calculateBtn = document.getElementById("calculateBtn");
const clearBtn = document.getElementById("clearBtn");
const cycleResult = document.getElementById("cycleResult");

// Today's date in local time
const today = new Date();
today.setHours(0, 0, 0, 0);

const formatDate = (date) => {
    return new Intl.DateTimeFormat("en-IN", {
        day: "numeric",
        month: "long",
        year: "numeric"
    }).format(date);
};

// Prevent selecting a future date
lastPeriodInput.max = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
].join("-");

// Calculate cycle
function calculateCycle() {

    const lastPeriod = lastPeriodInput.value;
    const cycleLength = Number(cycleLengthInput.value);

    if (!lastPeriod) {
        alert("Please select your last period start date.");
        return;
    }

    if (!Number.isInteger(cycleLength) ||
        cycleLength < 21 || cycleLength > 45) {
        alert("Please enter a cycle length between 21 and 45 days.");
        return;
    }

    const [year, month, day] = lastPeriod.split("-").map(Number);

    const startDate = new Date(year, month - 1, day);

    if (startDate > today) {
        alert("Please select a date that is not in the future.");
        return;
    }

    // Estimate the next period date
    const nextPeriod = new Date(startDate);
    nextPeriod.setDate(nextPeriod.getDate() + cycleLength);

    while (nextPeriod < today) {
        nextPeriod.setDate(
            nextPeriod.getDate() + cycleLength
        );
    }

    const millisecondsPerDay = 24 * 60 * 60 * 1000;

    const daysLeft = Math.round(
        (nextPeriod - today) / millisecondsPerDay
    );

    // Display result
    cycleResult.style.display = "block";

    cycleResult.innerHTML = `
        <strong>Your cycle estimate 🌸</strong><br>
        Estimated next period: ${formatDate(nextPeriod)}<br>
        ${daysLeft === 0
            ? "Estimated date is today."
            : daysLeft + " day(s) until the estimated date."}
        <br><br>
        <small>
            This is only a calendar estimate, not a medical prediction.
            Cycles can vary, especially during the teenage years.
        </small>
    `;

    // Save details in this browser
    localStorage.setItem("flowLastPeriod", lastPeriod);
    localStorage.setItem("flowCycleLength", cycleLength);
}

// Calculate button
calculateBtn.addEventListener("click", calculateCycle);

// Clear saved details
clearBtn.addEventListener("click", function () {

    localStorage.removeItem("flowLastPeriod");
    localStorage.removeItem("flowCycleLength");

    lastPeriodInput.value = "";
    cycleLengthInput.value = 28;

    cycleResult.style.display = "none";
    cycleResult.innerHTML = "";
});

// Restore previously saved details
const savedDate = localStorage.getItem("flowLastPeriod");
const savedLength = localStorage.getItem("flowCycleLength");

if (savedDate) {
    lastPeriodInput.value = savedDate;
}

if (savedLength) {
    cycleLengthInput.value = savedLength;
}

console.log("Know Your Flow is ready! 🌸");
// KNOW YOUR FLOW - INTERACTIVE CALENDAR

const monthYear = document.getElementById("monthYear");
const calendarDays = document.getElementById("calendarDays");
const prevMonth = document.getElementById("prevMonth");
const nextMonth = document.getElementById("nextMonth");
const selectedDateDisplay = document.getElementById("selectedDate");

let calendarDate = new Date();
let selectedDate = null;

// Format a date as YYYY-MM-DD using local time
function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Get the next estimated period date
function getEstimatedDate() {
    const savedDate = localStorage.getItem("flowLastPeriod");
    const savedLength = Number(
        localStorage.getItem("flowCycleLength")
    );

    if (!savedDate || !savedLength) {
        return null;
    }

    const [year, month, day] = savedDate.split("-").map(Number);

    const start = new Date(year, month - 1, day);
    const estimate = new Date(start);

    estimate.setDate(estimate.getDate() + savedLength);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    while (estimate < today) {
        estimate.setDate(estimate.getDate() + savedLength);
    }

    return getDateKey(estimate);
}

// Display the calendar
function renderCalendar() {

    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();

    const firstDay = new Date(year, month, 1).getDay();
    const totalDays = new Date(year, month + 1, 0).getDate();

    const todayKey = getDateKey(new Date());
    const estimatedDate = getEstimatedDate();

    monthYear.textContent = calendarDate.toLocaleDateString(
        "en-IN",
        {
            month: "long",
            year: "numeric"
        }
    );

    calendarDays.innerHTML = "";

    // Empty spaces before the first day
    for (let i = 0; i < firstDay; i++) {
        const empty = document.createElement("button");
        empty.className = "empty";
        empty.disabled = true;

        calendarDays.appendChild(empty);
    }

    // Create calendar dates
    for (let day = 1; day <= totalDays; day++) {

        const date = new Date(year, month, day);
        const dateKey = getDateKey(date);

        const button = document.createElement("button");

        button.textContent = day;

        if (dateKey === todayKey) {
            button.classList.add("today");
        }

        if (dateKey === estimatedDate) {
            button.classList.add("predicted");
        }

        if (dateKey === selectedDate) {
            button.classList.add("selected");
        }

        button.setAttribute(
            "aria-label",
            `Select ${date.toDateString()}`
        );

        button.addEventListener("click", function () {

            selectedDate = dateKey;

            selectedDateDisplay.textContent =
                "Selected date: " + formatDate(date);

            renderCalendar();
        });

        calendarDays.appendChild(button);
    }
}

// Previous month
prevMonth.addEventListener("click", function () {
    calendarDate.setMonth(calendarDate.getMonth() - 1);
    renderCalendar();
});

// Next month
nextMonth.addEventListener("click", function () {
    calendarDate.setMonth(calendarDate.getMonth() + 1);
    renderCalendar();
});

// Initial calendar display
renderCalendar();
// KNOW YOUR FLOW - MOOD AND SYMPTOM TRACKER

const moodButtons = document.querySelectorAll(".mood-option");
const symptomCheckboxes = document.querySelectorAll(
    ".symptom-options input"
);

const dailyNotes = document.getElementById("dailyNotes");
const saveMoodBtn = document.getElementById("saveMoodBtn");
const moodMessage = document.getElementById("moodMessage");
const moodHistory = document.getElementById("moodHistory");

let selectedMood = "";

// Today's date
function getTodayKey() {
    const today = new Date();

    return [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
}

// Select mood
moodButtons.forEach(button => {

    button.addEventListener("click", function () {

        moodButtons.forEach(item => {
            item.classList.remove("active");
        });

        button.classList.add("active");

        selectedMood = button.dataset.mood;
    });

});

// Get saved entries
function getMoodEntries() {
    try {
        const entries = JSON.parse(
            localStorage.getItem("flowMoodEntries") || "[]"
        );

        return Array.isArray(entries) ? entries : [];
    } catch (error) {
        return [];
    }
}

// Save daily entry
saveMoodBtn.addEventListener("click", function () {

    if (!selectedMood) {
        moodMessage.textContent = "Please select your mood first.";
        return;
    }

    const symptoms = Array.from(symptomCheckboxes)
        .filter(item => item.checked)
        .map(item => item.value);

    const notes = dailyNotes.value.trim();

    const entries = getMoodEntries();
    const today = getTodayKey();

    const newEntry = {
        date: today,
        mood: selectedMood,
        symptoms: symptoms,
        notes: notes
    };

    // Update today's entry instead of creating duplicates
    const existingIndex = entries.findIndex(
        entry => entry.date === today
    );

    if (existingIndex !== -1) {
        entries[existingIndex] = newEntry;
    } else {
        entries.push(newEntry);
    }

    try {
        localStorage.setItem(
            "flowMoodEntries",
            JSON.stringify(entries)
        );

        moodMessage.textContent = "Your entry has been saved! ♡";

        displayMoodHistory();

    } catch (error) {
        moodMessage.textContent =
            "Unable to save. Your browser storage may be full.";
    }

});

// Display previous entries
function displayMoodHistory() {

    const entries = getMoodEntries();

    moodHistory.innerHTML = "";

    if (entries.length === 0) {
        moodHistory.textContent =
            "No entries yet. Start your wellness journal!";
        return;
    }

    entries.sort((a, b) => b.date.localeCompare(a.date));

    entries.forEach(entry => {

        const card = document.createElement("div");
        card.className = "mood-entry";

        const heading = document.createElement("h4");
        heading.textContent = `${entry.date} — ${entry.mood}`;

        const symptoms = document.createElement("p");
        symptoms.textContent =
            "Symptoms: " +
            (entry.symptoms?.join(", ") || "Not recorded");

        const notes = document.createElement("p");
        notes.textContent =
            "Notes: " + (entry.notes || "No notes");

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-entry";
        deleteButton.textContent = "Delete entry";

        deleteButton.addEventListener("click", function () {

            const updatedEntries = getMoodEntries().filter(
                item => item.date !== entry.date
            );

            localStorage.setItem(
                "flowMoodEntries",
                JSON.stringify(updatedEntries)
            );

            displayMoodHistory();
        });

        card.append(heading, symptoms, notes, deleteButton);

        moodHistory.appendChild(card);

    });

}

// Load previous entries
displayMoodHistory();

// KNOW YOUR FLOW - CYCLE INSIGHTS

const averageCycle = document.getElementById("averageCycle");
const totalEntries = document.getElementById("totalEntries");
const latestMood = document.getElementById("latestMood");

const cycleHistory = document.getElementById("cycleHistory");
const wellnessHistory = document.getElementById("wellnessHistory");

// Display cycle information
function displayCycleInsights() {

    const savedDate = localStorage.getItem("flowLastPeriod");
    const savedLength = localStorage.getItem("flowCycleLength");

    if (savedLength) {
        averageCycle.textContent = savedLength + " days";
    } else {
        averageCycle.textContent = "--";
    }

    cycleHistory.innerHTML = "";

    if (savedDate && savedLength) {

        const dateParts = savedDate.split("-").map(Number);
        const startDate = new Date(
            dateParts[0],
            dateParts[1] - 1,
            dateParts[2]
        );

        const dateText = startDate.toLocaleDateString(
            "en-IN",
            {
                day: "numeric",
                month: "long",
                year: "numeric"
            }
        );

        const dateItem = document.createElement("div");
        dateItem.className = "history-item";

        const dateHeading = document.createElement("p");
        dateHeading.textContent = "Last recorded period start: " + dateText;

        const lengthText = document.createElement("p");
        lengthText.textContent =
            "Your entered average cycle length: " +
            savedLength + " days";

        dateItem.append(dateHeading, lengthText);
        cycleHistory.appendChild(dateItem);

    } else {

        cycleHistory.textContent =
            "No cycle information saved yet. Visit the Cycle Tracker to get started.";
    }
}

// Display wellness insights
function displayWellnessInsights() {

    let entries = [];

    try {
        entries = JSON.parse(
            localStorage.getItem("flowMoodEntries") || "[]"
        );

        if (!Array.isArray(entries)) {
            entries = [];
        }
    } catch (error) {
        entries = [];
    }

    // Total wellness entries
    totalEntries.textContent = entries.length;

    // Sort newest entries first
    entries.sort((a, b) => b.date.localeCompare(a.date));

    // Most recent mood
    if (entries.length > 0) {
        latestMood.textContent = entries[0].mood;
    } else {
        latestMood.textContent = "--";
    }

    wellnessHistory.innerHTML = "";

    if (entries.length === 0) {

        wellnessHistory.textContent =
            "Your wellness entries will appear here once you start tracking.";

        return;
    }

    // Display saved wellness history
    entries.forEach(entry => {

        const item = document.createElement("div");
        item.className = "history-item";

        const heading = document.createElement("p");
        heading.textContent =
            entry.date + " — Mood: " + entry.mood;

        const symptoms = document.createElement("p");
        symptoms.textContent =
            "Symptoms: " +
            (entry.symptoms?.join(", ") || "Not recorded");

        const notes = document.createElement("p");
        notes.textContent =
            "Notes: " + (entry.notes || "No notes");

        item.append(heading, symptoms, notes);

        wellnessHistory.appendChild(item);

    });
}

// Refresh all insights
function updateInsights() {
    displayCycleInsights();
    displayWellnessInsights();
}

// Initial display
updateInsights();



