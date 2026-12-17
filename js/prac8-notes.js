const board = document.querySelector("#board");
const newNoteBtn = document.querySelector("#new-note-btn");

const colors = ["#fef08a", "#bfdbfe", "#bbf7d0", "#fecdd3", "#e9d5ff"];
let topZ = 1;
let offset = 30;

function createNote(initialText = "Click to edit...") {
  const note = document.createElement("div");
  note.className = "note";

  const color = colors[Math.floor(Math.random() * colors.length)];
  const tilt = (Math.random() * 6 - 3).toFixed(1);

  note.style.backgroundColor = color;
  note.style.transform = `rotate(${tilt}deg)`;
  note.style.left = offset + "px";
  note.style.top = offset + "px";
  note.style.zIndex = ++topZ;
  offset = (offset + 30) % 240;

  const delBtn = document.createElement("button");
  delBtn.className = "note-del";
  delBtn.textContent = "×";
  delBtn.addEventListener("click", () => note.remove());

  const body = document.createElement("div");
  body.className = "note-body";
  body.contentEditable = "true";
  body.textContent = initialText;

  note.appendChild(delBtn);
  note.appendChild(body);
  board.appendChild(note);

  note.addEventListener("mousedown", (e) => {
    note.style.zIndex = ++topZ;
    if (e.target === delBtn || e.target === body) return;

    const shiftX = e.clientX - note.offsetLeft;
    const shiftY = e.clientY - note.offsetTop;

    function onMove(ev) {
      note.style.left = ev.clientX - shiftX + "px";
      note.style.top = ev.clientY - shiftY + "px";
    }

    function onUp() {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    }

    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  });
}

newNoteBtn.addEventListener("click", () => createNote());

createNote("Buy milk\nCall Riya");
createNote("Quiz on Friday\nRead chapter 5");
