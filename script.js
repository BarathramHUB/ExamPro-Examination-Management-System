
/* ExamPro - Examination Management System */

// Load saved data from the browser
let exams = JSON.parse(localStorage.getItem("exams")) || [
    {
        id: 1,
        name: "Mid Term Examination",
        type: "Mid-Term",
        subject: "Data Structures",
        date: "2026-12-28",
        start: "10:00",
        end: "13:00",
        status: "Scheduled"
    },
    {
        id: 2,
        name: "Web Development Test",
        type: "Quiz/Test",
        subject: "Web Development",
        date: "2026-12-30",
        start: "11:00",
        end: "12:00",
        status: "Scheduled"
    }
];

let subjects = JSON.parse(localStorage.getItem("subjects")) || [
    { id: 1, name: "Data Structures", code: "CS201", credits: 4, department: "Computer Science" },
    { id: 2, name: "Web Development", code: "CS205", credits: 3, department: "Computer Science" }
];

let students = JSON.parse(localStorage.getItem("students")) || [
    { id: 1, name: "Aarav Kumar", roll: "CSE24001", className: "II B.Tech CSE", email: "aarav@example.com" },
    { id: 2, name: "Diya Sharma", roll: "CSE24002", className: "II B.Tech CSE", email: "diya@example.com" },
    { id: 3, name: "Rohan Patel", roll: "CSE24003", className: "II B.Tech CSE", email: "rohan@example.com" }
];

let tickets = JSON.parse(localStorage.getItem("tickets")) || [];
let results = JSON.parse(localStorage.getItem("results")) || [];
let answers = JSON.parse(localStorage.getItem("answers")) || [];

let currentForm = "";
let editingId = null;
let timerInterval;
let remainingTime = 900;

// Save all information
function saveData() {
    localStorage.setItem("exams", JSON.stringify(exams));
    localStorage.setItem("subjects", JSON.stringify(subjects));
    localStorage.setItem("students", JSON.stringify(students));
    localStorage.setItem("tickets", JSON.stringify(tickets));
    localStorage.setItem("results", JSON.stringify(results));
    localStorage.setItem("answers", JSON.stringify(answers));
}

// Generate a new ID
function getNewId(list) {
    if (list.length === 0) {
        return 1;
    }

    return Math.max(...list.map(item => item.id)) + 1;
}

// Change between pages
function showPage(pageName, clickedItem) {
    document.querySelectorAll(".page").forEach(page => {
        page.classList.remove("active-page");
    });

    document.getElementById(pageName).classList.add("active-page");

    document.querySelectorAll(".menu li").forEach(item => {
        item.classList.remove("active");
    });

    if (clickedItem) {
        clickedItem.classList.add("active");
    } else {
        document.querySelectorAll(".menu li").forEach(item => {
            if (item.getAttribute("onclick").includes(pageName)) {
                item.classList.add("active");
            }
        });
    }

    refreshPageData();
}

// Refresh page information
function refreshPageData() {
    document.getElementById("studentCount").textContent = students.length;
    document.getElementById("examCount").textContent = exams.length;
    document.getElementById("subjectCount").textContent = subjects.length;
    document.getElementById("resultCount").textContent = results.length;

    displayExams();
    displaySubjects();
    displayStudents();
    displayTickets();
    displayResults();
    displayAnswers();
    updateSelectOptions();
    updateReports();
}

// Display examinations
function displayExams() {
    let table = document.getElementById("examTable");
    let dashboardTable = document.getElementById("dashboardExamList");

    if (!table || !dashboardTable) return;

    let search = document.getElementById("examSearch")?.value.toLowerCase() || "";

    let filteredExams = exams.filter(exam =>
        exam.name.toLowerCase().includes(search) ||
        exam.subject.toLowerCase().includes(search)
    );

    table.innerHTML = "";

    filteredExams.forEach(exam => {
        table.innerHTML += `
            <tr>
                <td>${exam.name}</td>
                <td>${exam.type}</td>
                <td>${exam.subject}</td>
                <td>${exam.date}</td>
                <td>${exam.start} - ${exam.end}</td>
                <td><span class="status">${exam.status}</span></td>
                <td>
                    <button class="action-btn" onclick="editItem('exam', ${exam.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteItem('exam', ${exam.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    let upcoming = exams.filter(exam => exam.status === "Scheduled");

    dashboardTable.innerHTML = "";

    upcoming.slice(0, 5).forEach(exam => {
        dashboardTable.innerHTML += `
            <tr>
                <td>${exam.name}</td>
                <td>${exam.subject}</td>
                <td>${exam.date}</td>
                <td>${exam.start} - ${exam.end}</td>
                <td><span class="status">${exam.status}</span></td>
            </tr>
        `;
    });

    if (filteredExams.length === 0) {
        table.innerHTML = `<tr><td colspan="7">No examinations found.</td></tr>`;
    }

    if (upcoming.length === 0) {
        dashboardTable.innerHTML = `<tr><td colspan="5">No upcoming examinations.</td></tr>`;
    }
}

// Display subjects
function displaySubjects() {
    let table = document.getElementById("subjectTable");

    if (!table) return;

    table.innerHTML = "";

    subjects.forEach(subject => {
        table.innerHTML += `
            <tr>
                <td>${subject.name}</td>
                <td>${subject.code}</td>
                <td>${subject.credits}</td>
                <td>${subject.department}</td>
                <td>
                    <button class="action-btn" onclick="editItem('subject', ${subject.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteItem('subject', ${subject.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    if (subjects.length === 0) {
        table.innerHTML = `<tr><td colspan="5">No subjects available.</td></tr>`;
    }
}

// Display students
function displayStudents() {
    let table = document.getElementById("studentTable");

    if (!table) return;

    table.innerHTML = "";

    students.forEach(student => {
        table.innerHTML += `
            <tr>
                <td>${student.name}</td>
                <td>${student.roll}</td>
                <td>${student.className}</td>
                <td>${student.email}</td>
                <td>
                    <button class="action-btn" onclick="editItem('student', ${student.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteItem('student', ${student.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    if (students.length === 0) {
        table.innerHTML = `<tr><td colspan="5">No students registered.</td></tr>`;
    }
}

// Open form
function openForm(type, id = null) {
    currentForm = type;
    editingId = id;

    let title = document.getElementById("formTitle");
    let fields = document.getElementById("formFields");

    let oldItem = null;

    if (id !== null) {
        if (type === "exam") oldItem = exams.find(item => item.id === id);
        if (type === "subject") oldItem = subjects.find(item => item.id === id);
        if (type === "student") oldItem = students.find(item => item.id === id);
        if (type === "result") oldItem = results.find(item => item.id === id);
    }

    let formHTML = "";

    if (type === "exam") {
        title.textContent = id ? "Edit Examination" : "Add Examination";

        formHTML = `
            <label>Examination Name</label>
            <input type="text" name="name" value="${oldItem?.name || ""}" required>

            <label>Examination Type</label>
            <select name="type" required>
                <option value="Mid-Term">Mid-Term</option>
                <option value="Final">Final</option>
                <option value="Practical">Practical</option>
                <option value="Online">Online</option>
                <option value="Quiz/Test">Quiz/Test</option>
            </select>

            <label>Subject</label>
            <select name="subject" required>
                ${subjects.map(subject =>
                    `<option value="${subject.name}">${subject.name}</option>`
                ).join("")}
            </select>

            <label>Examination Date</label>
            <input type="date" name="date" value="${oldItem?.date || ""}" required>

            <label>Start Time</label>
            <input type="time" name="start" value="${oldItem?.start || ""}" required>

            <label>End Time</label>
            <input type="time" name="end" value="${oldItem?.end || ""}" required>

            <label>Status</label>
            <select name="status">
                <option>Scheduled</option>
                <option>In Progress</option>
                <option>Completed</option>
                <option>Cancelled</option>
                <option>Results Pending</option>
            </select>
        `;
    }

    if (type === "subject") {
        title.textContent = id ? "Edit Subject" : "Add Subject";

        formHTML = `
            <label>Subject Name</label>
            <input type="text" name="name" value="${oldItem?.name || ""}" required>

            <label>Subject Code</label>
            <input type="text" name="code" value="${oldItem?.code || ""}" required>

            <label>Credits</label>
            <input type="number" name="credits" min="1" value="${oldItem?.credits || ""}" required>

            <label>Department</label>
            <input type="text" name="department" value="${oldItem?.department || "Computer Science"}" required>
        `;
    }

    if (type === "student") {
        title.textContent = id ? "Edit Student" : "Add Student";

        formHTML = `
            <label>Student Name</label>
            <input type="text" name="name" value="${oldItem?.name || ""}" required>

            <label>Roll Number</label>
            <input type="text" name="roll" value="${oldItem?.roll || ""}" required>

            <label>Class</label>
            <input type="text" name="className" value="${oldItem?.className || ""}" required>

            <label>Email Address</label>
            <input type="email" name="email" value="${oldItem?.email || ""}" required>
        `;
    }

    if (type === "result") {
        title.textContent = id ? "Edit Result" : "Add Result";

        formHTML = `
            <label>Student</label>
            <select name="studentId" required>
                ${students.map(student =>
                    `<option value="${student.id}" ${oldItem?.studentId == student.id ? "selected" : ""}>${student.name} - ${student.roll}</option>`
                ).join("")}
            </select>

            <label>Examination</label>
            <select name="examId" required>
                ${exams.map(exam =>
                    `<option value="${exam.id}" ${oldItem?.examId == exam.id ? "selected" : ""}>${exam.name}</option>`
                ).join("")}
            </select>

            <label>Marks Obtained</label>
            <input type="number" name="marks" min="0" value="${oldItem?.marks ?? ""}" required>

            <label>Total Marks</label>
            <input type="number" name="total" min="1" value="${oldItem?.total || 100}" required>
        `;
    }

    fields.innerHTML = formHTML;

    if (oldItem) {
        let typeSelect = fields.querySelector('[name="type"]');
        let statusSelect = fields.querySelector('[name="status"]');

        if (typeSelect) typeSelect.value = oldItem.type;
        if (statusSelect) statusSelect.value = oldItem.status;
    }

    document.getElementById("formModal").style.display = "flex";
}

// Close form
function closeForm() {
    document.getElementById("formModal").style.display = "none";
    document.getElementById("dataForm").reset();
    editingId = null;
}

// Save form data
document.getElementById("dataForm").addEventListener("submit", function(event) {
    event.preventDefault();

    let formData = new FormData(this);
    let item = Object.fromEntries(formData.entries());

    if (currentForm === "exam") {
        if (item.end <= item.start) {
            alert("End time must be later than start time.");
            return;
        }

        if (editingId) {
            let index = exams.findIndex(exam => exam.id === editingId);
            exams[index] = { ...exams[index], ...item };
        } else {
            item.id = getNewId(exams);
            exams.push(item);
        }
    }

    if (currentForm === "subject") {
        item.credits = Number(item.credits);

        if (editingId) {
            let index = subjects.findIndex(subject => subject.id === editingId);
            subjects[index] = { ...subjects[index], ...item };
        } else {
            item.id = getNewId(subjects);
            subjects.push(item);
        }
    }

    if (currentForm === "student") {
        if (students.some(student => student.roll.toLowerCase() === item.roll.toLowerCase() && student.id !== editingId)) {
            alert("This roll number is already registered.");
            return;
        }

        if (editingId) {
            let index = students.findIndex(student => student.id === editingId);
            students[index] = { ...students[index], ...item };
        } else {
            item.id = getNewId(students);
            students.push(item);
        }
    }

    if (currentForm === "result") {
        item.studentId = Number(item.studentId);
        item.examId = Number(item.examId);
        item.marks = Number(item.marks);
        item.total = Number(item.total);

        if (item.total <= 0 || item.marks < 0 || item.marks > item.total) {
            alert("Enter valid marks.");
            return;
        }

        let student = students.find(s => s.id === item.studentId);
        let exam = exams.find(e => e.id === item.examId);

        item.student = student.name;
        item.roll = student.roll;
        item.exam = exam.name;
        item.grade = getGrade(item.marks, item.total);
        item.status = item.marks / item.total >= 0.4 ? "Passed" : "Failed";

        if (editingId) {
            let index = results.findIndex(result => result.id === editingId);
            results[index] = { ...results[index], ...item };
        } else {
            item.id = getNewId(results);
            results.push(item);
        }
    }

    saveData();
    refreshPageData();
    closeForm();
    alert("Details saved successfully!");
});

// Edit existing record
function editItem(type, id) {
    openForm(type, id);
}

// Delete record
function deleteItem(type, id) {
    if (!confirm("Are you sure you want to delete this record?")) {
        return;
    }

    if (type === "exam") exams = exams.filter(item => item.id !== id);
    if (type === "subject") subjects = subjects.filter(item => item.id !== id);
    if (type === "student") students = students.filter(item => item.id !== id);

    saveData();
    refreshPageData();
}

// Grade calculation
function getGrade(marks, total) {
    let percentage = (marks / total) * 100;

    if (percentage >= 90) return "A+";
    if (percentage >= 80) return "A";
    if (percentage >= 70) return "B";
    if (percentage >= 60) return "C";
    if (percentage >= 40) return "D";

    return "F";
}

// Update dropdown options
function updateSelectOptions() {
    let studentOptions = students.map(student =>
        `<option value="${student.id}">${student.name} (${student.roll})</option>`
    ).join("");

    let examOptions = exams.map(exam =>
        `<option value="${exam.id}">${exam.name}</option>`
    ).join("");

    document.getElementById("ticketStudent").innerHTML =
        studentOptions || '<option value="">No students available</option>';

    document.getElementById("ticketExam").innerHTML =
        examOptions || '<option value="">No examinations available</option>';

    document.getElementById("marksheetStudent").innerHTML =
        studentOptions || '<option value="">No students available</option>';
}

// Hall ticket generation
function generateTicket() {
    let studentId = Number(document.getElementById("ticketStudent").value);
    let examId = Number(document.getElementById("ticketExam").value);

    let student = students.find(s => s.id === studentId);
    let exam = exams.find(e => e.id === examId);

    if (!student || !exam) {
        alert("Please add a student and examination first.");
        return;
    }

    let alreadyGenerated = tickets.some(ticket =>
        ticket.studentId === studentId && ticket.examId === examId
    );

    if (alreadyGenerated) {
        alert("Hall ticket already generated for this student and examination.");
        return;
    }

    let ticket = {
        id: getNewId(tickets),
        studentId: studentId,
        examId: examId,
        student: student.name,
        roll: student.roll,
        exam: exam.name,
        seat: "A" + String(tickets.length + 1).padStart(3, "0")
    };

    tickets.push(ticket);

    saveData();
    displayTickets();

    alert("Hall ticket generated successfully!");
}

// Display tickets
function displayTickets() {
    let table = document.getElementById("ticketTable");

    if (!table) return;

    table.innerHTML = "";

    tickets.forEach(ticket => {
        table.innerHTML += `
            <tr>
                <td>${ticket.student}</td>
                <td>${ticket.roll}</td>
                <td>${ticket.exam}</td>
                <td>${ticket.seat}</td>
                <td>
                    <button class="action-btn" onclick="printTicket(${ticket.id})">Print</button>
                </td>
            </tr>
        `;
    });

    if (tickets.length === 0) {
        table.innerHTML = `<tr><td colspan="5">No hall tickets generated.</td></tr>`;
    }
}

// Print a hall ticket
function printTicket(id) {
    let ticket = tickets.find(item => item.id === id);

    if (!ticket) return;

    let printWindow = window.open("", "_blank");

    printWindow.document.write(`
        <html>
        <head>
            <title>Hall Ticket</title>
            <style>
                body { font-family: Arial; padding: 30px; }
                .ticket { border: 2px solid #dc2626; padding: 30px; max-width: 600px; margin: auto; }
                h2 { color: #dc2626; text-align: center; }
                p { padding: 10px; border-bottom: 1px solid #ddd; }
            </style>
        </head>
        <body>
            <div class="ticket">
                <h2>EXAMINATION HALL TICKET</h2>
                <p><b>Student Name:</b> ${ticket.student}</p>
                <p><b>Roll Number:</b> ${ticket.roll}</p>
                <p><b>Examination:</b> ${ticket.exam}</p>
                <p><b>Seat Number:</b> ${ticket.seat}</p>
            </div>
            <script>window.print();<\/script>
        </body>
        </html>
    `);

    printWindow.document.close();
}

// Online examination questions
let questions = [
    {
        question: "Which data structure follows FIFO?",
        options: ["Stack", "Queue", "Tree", "Graph"],
        answer: 1
    },
    {
        question: "Which keyword is used to declare a constant in JavaScript?",
        options: ["var", "let", "const", "int"],
        answer: 2
    },
    {
        question: "Which HTML tag creates a hyperlink?",
        options: ["<link>", "<a>", "<href>", "<url>"],
        answer: 1
    },
    {
        question: "Which method selects an HTML element by ID?",
        options: ["getElementById()", "queryClass()", "getTag()", "selectId()"],
        answer: 0
    },
    {
        question: "Which language is used to style web pages?",
        options: ["HTML", "Python", "CSS", "SQL"],
        answer: 2
    }
];

// Start online exam
function startOnlineExam() {
    clearInterval(timerInterval);
    remainingTime = 900;

    document.getElementById("examScore").textContent = "";

    let container = document.getElementById("questionContainer");
    container.innerHTML = "";

    questions.forEach((question, index) => {
        let options = "";

        question.options.forEach((option, optionIndex) => {
            options += `
                <label>
                    <input type="radio" name="question${index}" value="${optionIndex}">
                    ${option}
                </label>
            `;
        });

        container.innerHTML += `
            <div class="exam-question">
                <h3>${index + 1}. ${question.question}</h3>
                ${options}
            </div>
        `;
    });

    updateTimer();

    timerInterval = setInterval(function() {
        remainingTime--;
        updateTimer();

        if (remainingTime <= 0) {
            clearInterval(timerInterval);
            submitOnlineExam();
        }
    }, 1000);
}

// Update timer
function updateTimer() {
    let minutes = Math.floor(remainingTime / 60);
    let seconds = remainingTime % 60;

    document.getElementById("timer").textContent =
        String(minutes).padStart(2, "0") + ":" +
        String(seconds).padStart(2, "0");
}

// Submit online exam
function submitOnlineExam() {
    if (!timerInterval && remainingTime === 900) {
        alert("Please start the examination first.");
        return;
    }

    clearInterval(timerInterval);

    let score = 0;

    questions.forEach((question, index) => {
        let selected = document.querySelector(
            `input[name="question${index}"]:checked`
        );

        if (selected && Number(selected.value) === question.answer) {
            score++;
        }
    });

    document.getElementById("examScore").textContent =
        "Your Score: " + score + " / " + questions.length;

    let student = students[0];

    if (student) {
        answers.push({
            id: getNewId(answers),
            student: student.name,
            exam: "JavaScript Practice Test",
            date: new Date().toLocaleDateString(),
            status: "Submitted"
        });

        saveData();
        displayAnswers();
    }
}

// Display answer sheet records
function displayAnswers() {
    let table = document.getElementById("answerTable");

    if (!table) return;

    table.innerHTML = "";

    answers.forEach(answer => {
        table.innerHTML += `
            <tr>
                <td>${answer.student}</td>
                <td>${answer.exam}</td>
                <td>${answer.date}</td>
                <td><span class="status">${answer.status}</span></td>
            </tr>
        `;
    });

    if (answers.length === 0) {
        table.innerHTML = `<tr><td colspan="4">No answer sheets available.</td></tr>`;
    }
}

// Display results
function displayResults() {
    let table = document.getElementById("resultTable");

    if (!table) return;

    table.innerHTML = "";

    results.forEach(result => {
        let statusClass = result.status === "Passed" ? "" : "failed";

        table.innerHTML += `
            <tr>
                <td>${result.student}</td>
                <td>${result.roll}</td>
                <td>${result.exam}</td>
                <td>${result.marks} / ${result.total}</td>
                <td>${result.grade}</td>
                <td><span class="status ${statusClass}">${result.status}</span></td>
                <td>
                    <button class="action-btn" onclick="editItem('result', ${result.id})">Edit</button>
                    <button class="action-btn delete-btn" onclick="deleteResult(${result.id})">Delete</button>
                </td>
            </tr>
        `;
    });

    if (results.length === 0) {
        table.innerHTML = `<tr><td colspan="7">No results available.</td></tr>`;
    }
}

// Delete result
function deleteResult(id) {
    if (!confirm("Delete this result?")) return;

    results = results.filter(result => result.id !== id);

    saveData();
    refreshPageData();
}

// Show student marksheet
function showMarksheet() {
    let studentId = Number(document.getElementById("marksheetStudent").value);
    let student = students.find(s => s.id === studentId);

    if (!student) {
        alert("Please select a student.");
        return;
    }

    let studentResults = results.filter(result => result.roll === student.roll);

    let totalMarks = 0;
    let totalMaximum = 0;

    let rows = "";

    studentResults.forEach(result => {
        totalMarks += result.marks;
        totalMaximum += result.total;

        rows += `
            <tr>
                <td>${result.exam}</td>
                <td>${result.marks}</td>
                <td>${result.total}</td>
                <td>${result.grade}</td>
                <td>${result.status}</td>
            </tr>
        `;
    });

    let percentage = totalMaximum > 0
        ? ((totalMarks / totalMaximum) * 100).toFixed(2)
        : 0;

    document.getElementById("marksheetOutput").innerHTML = `
        <div class="marksheet">
            <h2>EXAMPRO</h2>
            <p style="text-align:center">STUDENT MARKSHEET</p>
            <br>
            <p><b>Student Name:</b> ${student.name}</p>
            <p><b>Roll Number:</b> ${student.roll}</p>
            <p><b>Class:</b> ${student.className}</p>

            <div class="table-container">
                <table>
                    <thead>
                        <tr>
                            <th>Examination</th>
                            <th>Marks</th>
                            <th>Total</th>
                            <th>Grade</th>
                            <th>Result</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${rows || '<tr><td colspan="5">No results found.</td></tr>'}
                    </tbody>
                </table>
            </div>

            <br>
            <h3>Total Marks: ${totalMarks} / ${totalMaximum}</h3>
            <h3>Percentage: ${percentage}%</h3>
            <br>
            <button onclick="window.print()">Print Marksheet</button>
        </div>
    `;
}

// Update report information
function updateReports() {
    let passed = results.filter(result => result.status === "Passed").length;
    let failed = results.filter(result => result.status === "Failed").length;

    let totalMarks = results.reduce((sum, result) => sum + result.marks, 0);
    let average = results.length ? (totalMarks / results.length).toFixed(2) : 0;

    let percentage = results.length
        ? ((passed / results.length) * 100).toFixed(1)
        : 0;

    document.getElementById("passedCount").textContent = passed;
    document.getElementById("failedCount").textContent = failed;
    document.getElementById("averageMarks").textContent = average;
    document.getElementById("passPercentage").textContent = percentage + "%";

    document.getElementById("reportSummary").innerHTML = `
        <p>Total Students: ${students.length}</p>
        <p>Total Examinations: ${exams.length}</p>
        <p>Total Published Results: ${results.length}</p>
        <p>Passed Students: ${passed}</p>
        <p>Failed Students: ${failed}</p>
        <p>Average Marks: ${average}</p>
    `;
}

// Download report as CSV
function downloadReport() {
    if (results.length === 0) {
        alert("There are no results to download.");
        return;
    }

    let csv = "Student,Roll Number,Examination,Marks,Total,Grade,Status\n";

    results.forEach(result => {
        csv += [
            result.student,
            result.roll,
            result.exam,
            result.marks,
            result.total,
            result.grade,
            result.status
        ].map(value => `"${String(value).replaceAll('"', '""')}"`).join(",") + "\n";
    });

    let file = new Blob([csv], { type: "text/csv" });
    let link = document.createElement("a");

    link.href = URL.createObjectURL(file);
    link.download = "ExamPro-Results.csv";
    link.click();

    URL.revokeObjectURL(link.href);
}

// Start the application
saveData();
refreshPageData();
startOnlineExam();
clearInterval(timerInterval);
remainingTime = 900;
updateTimer();
