// Register service worker
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("./service-worker.js")
            .catch(error => console.error(error));
    });
}
// Load saved tasks
let tasks = JSON.parse(localStorage.getItem("studyTasks")) || [];

// Elements
const taskInput = document.getElementById("taskInput");
const addTask = document.getElementById("addTask");
const taskList = document.getElementById("taskList");
const tasksDone = document.getElementById("tasksDone");

// Display tasks
function displayTasks() {
    taskList.innerHTML = "";

    tasks.forEach((task, index) => {
        const li = document.createElement("li");

        const text = document.createElement("span");
        text.textContent = task.name;

        if (task.completed) {
            text.style.textDecoration = "line-through";
        }

        const complete = document.createElement("button");
        complete.textContent = task.completed ? "Undo" : "Complete";

        complete.onclick = () => {
            tasks[index].completed = !tasks[index].completed;
            saveTasks();
        };

        const remove = document.createElement("button");
        remove.textContent = "Delete";

        remove.onclick = () => {
            tasks.splice(index, 1);
            saveTasks();
        };

        li.append(text, complete, remove);
        taskList.appendChild(li);
    });

    tasksDone.textContent = tasks.filter(task => task.completed).length;
}

// Save tasks
function saveTasks() {
    localStorage.setItem("studyTasks", JSON.stringify(tasks));
    displayTasks();
}

// Add task
addTask.addEventListener("click", () => {
    const name = taskInput.value.trim();

    if (name === "") return;

    tasks.push({
        name: name,
        completed: false
    });

    taskInput.value = "";
    saveTasks();
});

displayTasks();

// Study Timer
let seconds = Number(localStorage.getItem("studySeconds")) || 0;
let timerInterval = null;

const timerDisplay = document.getElementById("timerDisplay");
const studyTime = document.getElementById("studyTime");

function updateTimer() {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;

    timerDisplay.textContent =
        String(hours).padStart(2, "0") + ":" +
        String(minutes).padStart(2, "0") + ":" +
        String(secs).padStart(2, "0");

    studyTime.textContent =
        hours > 0 ? `${hours}h ${minutes}m` : `${minutes} min`;
}

document.getElementById("startTimer").onclick = () => {
    if (timerInterval !== null) return;

    timerInterval = setInterval(() => {
        seconds++;
        localStorage.setItem("studySeconds", seconds);
        updateTimer();
    }, 1000);
};

document.getElementById("pauseTimer").onclick = () => {
    clearInterval(timerInterval);
    timerInterval = null;
};

document.getElementById("resetTimer").onclick = () => {
    clearInterval(timerInterval);
    timerInterval = null;
    seconds = 0;
    localStorage.setItem("studySeconds", seconds);
    updateTimer();
};

updateTimer();

// Daily Goal
let goalHours = Number(localStorage.getItem("dailyGoalHours")) || 2;

const goalInput = document.getElementById("goalInput");
const dailyGoal = document.getElementById("dailyGoal");
const goalProgress = document.getElementById("goalProgress");
const goalPercent = document.getElementById("goalPercent");

function updateGoal() {
    const goalSeconds = goalHours * 3600;
    const percentage = Math.min(100, Math.floor(seconds / goalSeconds * 100));

    dailyGoal.textContent = goalHours + " hours";
    goalProgress.style.width = percentage + "%";
    goalPercent.textContent = percentage + "% completed";
}

goalInput.value = goalHours;

document.getElementById("saveGoal").onclick = () => {
    const value = Number(goalInput.value);

    if (!Number.isInteger(value) || value < 1 || value > 24) {
        alert("Enter a goal between 1 and 24 hours.");
        return;
    }

    goalHours = value;
    localStorage.setItem("dailyGoalHours", goalHours);
    updateGoal();
};

// Refresh goal progress whenever timer changes
const originalUpdateTimer = updateTimer;

updateTimer = function() {
    originalUpdateTimer();
    updateGoal();
};

updateGoal();
