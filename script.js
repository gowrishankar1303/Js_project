const habitForm = document.getElementById("habitForm");
const habitInput = document.getElementById("habitInput");
const habitList = document.getElementById("habitList");
const emptyMessage = document.getElementById("emptyMessage");

let habits = JSON.parse(localStorage.getItem("habits")) || [];

function todayKey() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function saveHabits() {
  localStorage.setItem("habits", JSON.stringify(habits));
}

function calculateStreak(habit) {
  let streak = 0;
  const completedDates = new Set(habit.completedDates || []);
  const date = new Date();
  // Count from today, or yesterday if today has not been completed yet.
  if (!completedDates.has(todayKey())) date.setDate(date.getDate() - 1);
  while (true) {
    const local = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
    const key = local.toISOString().slice(0, 10);
    if (!completedDates.has(key)) break;
    streak++;
    date.setDate(date.getDate() - 1);
  }
  return streak;
}

function renderHabits() {
  habitList.innerHTML = "";
  const today = todayKey();
  let completed = 0;

  habits.forEach((habit) => {
    const isDone = (habit.completedDates || []).includes(today);
    if (isDone) completed++;

    const item = document.createElement("div");
    item.className = `habit${isDone ? " done" : ""}`;

    const checkbox = document.createElement("input");
    checkbox.type = "checkbox";
    checkbox.checked = isDone;
    checkbox.setAttribute("aria-label", `Mark ${habit.name} complete`);
    checkbox.addEventListener("change", () => {
      habit.completedDates = habit.completedDates || [];
      if (checkbox.checked) {
        if (!habit.completedDates.includes(today)) habit.completedDates.push(today);
      } else {
        habit.completedDates = habit.completedDates.filter(date => date !== today);
      }
      saveHabits();
      renderHabits();
    });

    const name = document.createElement("span");
    name.className = "habit-name";
    name.textContent = habit.name;

    const streak = document.createElement("span");
    streak.className = "streak";
    streak.textContent = `🔥 ${calculateStreak(habit)} day streak`;

    const remove = document.createElement("button");
    remove.className = "delete-btn";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", `Delete ${habit.name}`);
    remove.addEventListener("click", () => {
      habits = habits.filter(entry => entry.id !== habit.id);
      saveHabits();
      renderHabits();
    });

    item.append(checkbox, name, streak, remove);
    habitList.appendChild(item);
  });

  const total = habits.length;
  const percent = total ? Math.round((completed / total) * 100) : 0;
  document.getElementById("totalHabits").textContent = total;
  document.getElementById("completedHabits").textContent = completed;
  document.getElementById("progressText").textContent = `${percent}%`;
  document.getElementById("progressBar").style.width = `${percent}%`;
  document.getElementById("progressCaption").textContent = `${completed} of ${total} habits completed`;
  emptyMessage.style.display = total ? "none" : "block";
}

habitForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const name = habitInput.value.trim();
  if (!name) return;
  habits.push({ id: Date.now(), name, completedDates: [] });
  saveHabits();
  habitInput.value = "";
  renderHabits();
  habitInput.focus();
});

document.getElementById("todayDate").textContent =
  new Date().toLocaleDateString(undefined, { weekday: "long", month: "long", day: "numeric", year: "numeric" });

renderHabits();
