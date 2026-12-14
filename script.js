//tasks array
let tasks = JSON.parse(localStorage.getItem("tasks")) || [];

//statuses array for movement 
const statuses = ["todo", "in-progress", "done"];


const board = document.querySelector(".board");

const todoColumn = document.getElementById("todo");
const inProgressColumn = document.getElementById("in-progress");
const doneColumn = document.getElementById("done");


const todoList = todoColumn.querySelector(".task-list");
const inProgressList = inProgressColumn.querySelector(".task-list");
const doneList = doneColumn.querySelector(".task-list");



const todoCount = document.getElementById("todoCount");
const progressCount = document.getElementById("progressCount");
const doneCount = document.getElementById("doneCount");


const taskForm = document.getElementById("taskForm");
const taskInput = document.getElementById("taskTitle");
const priorityInput = document.getElementById("priority");
const dueDateInput = document.getElementById("dueDate");


const importButton = document.getElementById("importTasks");
const importMessage = document.getElementById("importMessage");

const searchInput = document.getElementById("searchInput");




//saveTasks func
function saveTasks() {
    localStorage.setItem("tasks", JSON.stringify(tasks));
}

async function importTasks() {

    try {

        importMessage.textContent = "Importing...";
        importButton.disabled = true;

        const response = await fetch("https://jsonplaceholder.typicode.com/todos?_limit=5");

        if (!response.ok) {
            throw new Error("Failed to fetch tasks");
        }

        const data = await response.json();

        const newTasks = data.map(item => ({
            id: Date.now() + item.id,
            title: item.title,
            priority: "medium",
            status: item.completed ? "done" : "todo",
            dueDate: ""
        }));

        tasks.push(...newTasks);

        saveTasks();
        render();

        importMessage.textContent = "Tasks imported successfully!";

    } catch (error) {

        importMessage.textContent = "Failed to import tasks. Please try again.";
        console.error(error);

    } finally {

        importButton.disabled = false;

    }
}

importButton.addEventListener("click", importTasks);

//render func
function render() {
    todoList.innerHTML = "";
    inProgressList.innerHTML = "";
    doneList.innerHTML = "";

    const searchText = searchInput.value.toLowerCase();

    const filteredTasks = tasks.filter(task =>
        task.title.toLowerCase().includes(searchText)
    );

    todoCount.textContent = tasks.filter(task => task.status === "todo").length;
    progressCount.textContent = tasks.filter(task => task.status === "in-progress").length;
    doneCount.textContent = tasks.filter(task => task.status === "done").length;

    filteredTasks.forEach(task => {
        const card = document.createElement("div");
        card.setAttribute("draggable", "true");

        card.addEventListener("dragstart", function (event) {
            if (event.target.closest("button")) {
                event.preventDefault();
                return;
            }
            event.dataTransfer.setData("text/plain", task.id)
        });
        card.classList.add("task-card");


        const taskMeta = document.createElement("div");
        taskMeta.classList.add("task-meta");

        const priority = document.createElement("span");
        priority.classList.add(`priority-${task.priority}`);
        priority.textContent = task.priority;

        const due = document.createElement("span");
        due.classList.add("due");

        if (task.dueDate) {
            const date = new Date(task.dueDate + "T00:00:00");

            const formattedDate = date.toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short"
            });

            due.textContent = `Due ${formattedDate}`;
        }

        const taskTitle = document.createElement("h2");
        taskTitle.classList.add("task-title");
        taskTitle.textContent = task.title;

        const leftButton = document.createElement("button");
        leftButton.setAttribute(
            "aria-label",
            `Move ${task.title} to previous column`
        );
        leftButton.classList.add("leftButton");
        leftButton.textContent = "← Left";
        leftButton.dataset.action = "left";
        leftButton.dataset.id = task.id;
        leftButton.disabled = task.status === "todo";


        const rightButton = document.createElement("button");
        rightButton.setAttribute(
            "aria-label",
            `Move ${task.title} to next column`
        );
        rightButton.classList.add("rightButton")
        rightButton.textContent = "Right →";
        rightButton.dataset.action = "right";
        rightButton.dataset.id = task.id;
        rightButton.disabled = task.status === "done";


        const deleteButton = document.createElement("button");
        deleteButton.setAttribute(
            "aria-label",
            `Delete ${task.title}`
        );
        deleteButton.classList.add("deleteButton");
        deleteButton.textContent = "Delete";
        deleteButton.dataset.action = "delete";
        deleteButton.dataset.id = task.id;



        taskMeta.appendChild(priority);
        taskMeta.appendChild(due);
        card.appendChild(taskMeta);
        card.appendChild(taskTitle);
        card.appendChild(leftButton);
        card.appendChild(rightButton);
        card.appendChild(deleteButton);


        if (task.status === "todo") {
            todoList.appendChild(card);
        } else if (task.status === "in-progress") {
            inProgressList.appendChild(card);
        } else {
            doneList.appendChild(card);
        }

    });

}

// add task feature
taskForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const title = taskInput.value.trim();
    const priority = priorityInput.value;
    const dueDate = dueDateInput.value;

    if (title === "") {
        alert("Please enter a task!");
        return;
    }

    const newTask = {
        id: Date.now(),
        title: title,
        priority: priority,
        status: "todo",
        dueDate: dueDate
    };

    tasks.push(newTask);

    saveTasks();

    render();

    taskForm.reset();
});




//move and delete operations
board.addEventListener("click", function (event) {

    const button = event.target.closest("button");

    if (!button) return;

    const action = button.dataset.action;
    const taskId = Number(button.dataset.id);


    // DELETE TASK
    if (action === "delete") {

        const confirmDelete = confirm("Are you sure you want to delete this task?");

        if (!confirmDelete) return;

        const taskIndex = tasks.findIndex(task => task.id === taskId);

        if (taskIndex !== -1) {
            tasks.splice(taskIndex, 1);
        }

        saveTasks();
        render();
    }


    // MOVE TASK

    if (action === "left" || action === "right") {

        const task = tasks.find(task => task.id === taskId);

        if (!task) return;

        const currentIndex = statuses.indexOf(task.status);

        let newIndex = currentIndex;

        if (action === "left") {
            newIndex--;
        }
        else if (action === "right") {
            newIndex++;
        }

        // Prevent moving outside the columns
        if (newIndex < 0 || newIndex >= statuses.length) {
            return;
        }

        task.status = statuses[newIndex];

        saveTasks();
        render();
    }


});



const columns = [
    todoColumn,
    inProgressColumn,
    doneColumn
];


columns.forEach(column => {

    column.addEventListener("dragover", function (event) {
        event.preventDefault();

        column.classList.add("drag-over");
    });

    column.addEventListener("dragleave", function () {
        column.classList.remove("drag-over");
    });

    column.addEventListener("drop", function (event) {

        event.preventDefault();

        const taskId = event.dataTransfer.getData("text/plain");

        const task = tasks.find(task => task.id == taskId);

        if (!task) return;

        task.status = column.dataset.status;

        columns.forEach(col => {
            col.classList.remove("drag-over");
        });

        column.addEventListener("dragenter", function (event) {
            event.preventDefault();
            column.classList.add("drag-over");
        });

        saveTasks();
        render();

    });

});


render();

console.log(tasks);

searchInput.addEventListener("input", render);



