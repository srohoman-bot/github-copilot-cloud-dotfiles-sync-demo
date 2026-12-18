const list = document.getElementById("tasks");
const form = document.getElementById("new-task");

async function refresh() {
  const tasks = await (await fetch("/api/tasks")).json();
  list.replaceChildren(
    ...tasks.map((task) => {
      const li = document.createElement("li");
      li.textContent = task.title + (task.due ? ` (${task.due})` : "");
      if (task.done) li.className = "done";
      else {
        const button = document.createElement("button");
        button.textContent = "完了";
        button.addEventListener("click", async () => {
          await fetch(`/api/tasks/${task.id}/complete`, { method: "POST" });
          refresh();
        });
        li.append(" ", button);
      }
      return li;
    }),
  );
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const title = document.getElementById("title").value;
  const due = document.getElementById("due").value || null;
  await fetch("/api/tasks", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ title, due }),
  });
  form.reset();
  refresh();
});

refresh();
