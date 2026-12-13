//tasks array
const tasks = [];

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




//render func

function render() {
    todoList.innerHTML = "";
    inProgressList.innerHTML = "";
    doneList.innerHTML = "";


    todoCount.textContent = tasks.filter(task => task.status === "todo").length;

    progressCount.textContent = tasks.filter(task => task.status === "in-progress").length;

    doneCount.textContent = tasks.filter(task => task.status === "done").length;

    tasks.forEach(task => {
        const card = document.createElement("div");
        card.classList.add("task-card");

        const taskMeta = document.createElement("div");
        taskMeta.classList.add("task-meta");

        const priority = document.createElement("span");
        priority.classList.add(`priority-${task.priority}`);
        priority.textContent = task.priority;

        const due = document.createElement("span");
        due.classList.add("due");
        due.textContent = task.dueDate;

        const taskTitle = document.createElement("h2");
        taskTitle.classList.add("task-title");
        taskTitle.textContent = task.title;

        const leftButton = document.createElement("button");
        leftButton.classList.add("leftButton");
        leftButton.textContent = "← Left";
        leftButton.dataset.action = "left";
        leftButton.dataset.id = task.id;
        leftButton.disabled = task.status === "todo";
        

        const rightButton = document.createElement("button");
        rightButton.classList.add("rightButton")
        rightButton.textContent = "Right →";
        rightButton.dataset.action = "right";
        rightButton.dataset.id = task.id;
        rightButton.disabled = task.status === "done";

        
        const deleteButton = document.createElement("button");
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

    render();

    taskForm.reset();
});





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

        render();
    }


});


render();


console.log(tasks);