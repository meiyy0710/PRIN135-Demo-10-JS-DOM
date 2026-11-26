const element = document.querySelector("#toggle-all");
        element.addEventListener("click", () => {
            const todos = document.querySelectorAll(".todo-item");
            todos.forEach(todo => {
                todo.classList.add("completed");
                todo.querySelector("input[type=checkbox]").checked = true;
            });
        });