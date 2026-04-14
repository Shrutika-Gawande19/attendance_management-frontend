const API = "https://attendance-management-backend-idkh.onrender.com/students";
const today = new Date().toISOString().split("T")[0];

// ----------- PAGE DETECTION -----------
const isDashboard = document.getElementById("currentDate");
const isHistory = document.getElementById("dateDropdown");

// ----------- UPDATE DATE HEADING -----------
function updateDateHeading() {
  const dateInput = document.getElementById("date");
  const heading = document.getElementById("currentDate");

  if (dateInput && heading) {
    const selectedDate = dateInput.value || today;
    heading.innerText = "Date: " + selectedDate;
  }
}

// ----------- INIT -----------
if (isDashboard) {
  const dateInput = document.getElementById("date");

  if (dateInput) {
    dateInput.value = today;
  }

  updateDateHeading(); // ✅ set initial heading
  fetchStudents();
}

if (isHistory) {
  loadDates();
}

// ----------- FETCH STUDENTS -----------
async function fetchStudents() {
  updateDateHeading(); // ✅ update when date changes

  let date;

  if (isDashboard) {
    date = document.getElementById("date").value || today;
  } else if (isHistory) {
    date = document.getElementById("dateDropdown").value;
  }

  if (!date) return;

  const res = await fetch(`${API}?date=${date}`);
  const data = await res.json();

  displayStudents(data);
}

// ----------- DISPLAY -----------
function displayStudents(students) {
  const list = document.getElementById("studentList");
  list.innerHTML = "";

  if (students.length === 0) {
    list.innerHTML = "<p>No records found</p>";
    return;
  }

  students.forEach(student => {
    const li = document.createElement("li");
    li.className = student.isPresent ? "present" : "absent";

    li.innerHTML = `
      <span>${student.name}</span>
      <div class="actions">
        <button onclick="toggleAttendance('${student._id}')">✔</button>
        <button onclick="deleteStudent('${student._id}')">🗑</button>
      </div>
    `;

    list.appendChild(li);
  });
}

// ----------- ADD STUDENT -----------
async function addStudent() {
  const input = document.getElementById("studentName");
  const name = input.value;

  if (!name.trim()) {
    alert("Enter student name");
    return;
  }

  await fetch(API, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ name })
  });

  input.value = "";
  fetchStudents();
}

// ----------- DELETE -----------
async function deleteStudent(id) {
  await fetch(`${API}/${id}`, { method: "DELETE" });
  fetchStudents();
}

// ----------- TOGGLE -----------
async function toggleAttendance(id) {
  let date;

  if (isDashboard) {
    date = document.getElementById("date").value || today;
  } else if (isHistory) {
    date = document.getElementById("dateDropdown").value;
  }

  await fetch(`${API}/${id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify({ date })
  });

  fetchStudents();
}

// ----------- LOAD DATES (HISTORY) -----------
async function loadDates() {
  const res = await fetch(`${API}/dates`);
  const dates = await res.json();

  const dropdown = document.getElementById("dateDropdown");
  dropdown.innerHTML = "";

  if (dates.length === 0) {
    dropdown.innerHTML = "<option>No records</option>";
    return;
  }

  dates.sort().reverse();

  dates.forEach(date => {
    const option = document.createElement("option");
    option.value = date;
    option.textContent = date;
    dropdown.appendChild(option);
  });

  fetchStudents();
}

// ----------- REPORT -----------
async function loadReport() {
  const res = await fetch(`${API}/report`);
  const data = await res.json();

  const container = document.getElementById("report");
  if (!container) return;

  container.innerHTML = "<h3>📊 Attendance Report</h3>";

  data.forEach(s => {
    const p = document.createElement("p");
    p.innerText = `${s.name} - ${s.percentage}%`;
    container.appendChild(p);
  });
}