/* frontend/app.js
   Mantén backend exactamente en: http://localhost:3001/api/words
*/

const API_URL = "http://localhost:3001/api/words";

/* ---------- Tabs ---------- */
const tabTranslate = document.getElementById("tabTranslate");
const tabManage = document.getElementById("tabManage");
const paneTranslate = document.getElementById("paneTranslate");
const paneManage = document.getElementById("paneManage");

tabTranslate.addEventListener("click", () => switchTab("translate"));
tabManage.addEventListener("click", () => switchTab("manage"));

function switchTab(tab){
  if(tab === "translate"){
    tabTranslate.classList.add("active");
    tabManage.classList.remove("active");
    paneTranslate.classList.add("active");
    paneManage.classList.remove("active");
  } else {
    tabManage.classList.add("active");
    tabTranslate.classList.remove("active");
    paneManage.classList.add("active");
    paneTranslate.classList.remove("active");
  }
}

/* ---------- Elements ---------- */
const searchInput = document.getElementById("searchInput");
const btnSearch = document.getElementById("btnSearch");
const searchResult = document.getElementById("searchResult");

const wordForm = document.getElementById("wordForm");
const wordId = document.getElementById("wordId");
const spanishInput = document.getElementById("spanish");
const englishInput = document.getElementById("english");
const categoryInput = document.getElementById("category");
const exampleInput = document.getElementById("example");
const formTitle = document.getElementById("formTitle");
const formMessage = document.getElementById("formMessage");
const tableMessage = document.getElementById("tableMessage");
const wordListTbody = document.getElementById("wordList");
const wordCount = document.getElementById("wordCount");
const btnClear = document.getElementById("btnClear");

/* ---------- Events ---------- */
btnSearch.addEventListener("click", searchWord);
wordForm.addEventListener("submit", handleFormSubmit);
btnClear.addEventListener("click", resetForm);

/* ---------- Data actions ---------- */
async function fetchWords(){
  try {
    const res = await fetch(API_URL);
    if(!res.ok) throw new Error("Error al obtener palabras");
    const data = await res.json();
    return data;
  } catch (err){
    console.error(err);
    tableMessage.textContent = "No se pudo cargar la lista. Revisa el servidor.";
    return [];
  }
}

async function loadAndRender(){
  const words = await fetchWords();
  renderTable(words);
}

function sanitize(str){
  if(str === null || str === undefined) return "";
  return String(str).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;");
}

function renderTable(words){
  wordListTbody.innerHTML = "";
  if(!words || words.length === 0){
    wordListTbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:var(--muted)">No hay palabras registradas.</td></tr>`;
    wordCount.textContent = "0";
    return;
  }

  wordCount.textContent = String(words.length);

  words.forEach(w => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${w.id}</td>
      <td>${sanitize(w.spanish)}</td>
      <td>${sanitize(w.english)}</td>
      <td>${sanitize(w.category || "")}</td>
      <td>${sanitize(w.example || "")}</td>
      <td class="actions">
        <button class="btn-edit" data-id="${w.id}">Editar</button>
        <button class="btn-delete" data-id="${w.id}">Eliminar</button>
      </td>
    `;
    wordListTbody.appendChild(tr);
  });

  // Attach listeners
  Array.from(document.querySelectorAll(".btn-delete")).forEach(b=>{
    b.addEventListener("click", async (e)=>{
      const id = e.currentTarget.getAttribute("data-id");
      if(!confirm("¿Eliminar esta palabra?")) return;
      await deleteWord(id);
      await loadAndRender();
    });
  });

  Array.from(document.querySelectorAll(".btn-edit")).forEach(b=>{
    b.addEventListener("click", async (e)=>{
      const id = e.currentTarget.getAttribute("data-id");
      await startEdit(id);
    });
  });
}

/* ---------- CRUD ---------- */
async function handleFormSubmit(e){
  e.preventDefault();
  formMessage.textContent = "";
  const id = wordId.value;
  const payload = {
    spanish: spanishInput.value.trim(),
    english: englishInput.value.trim(),
    category: categoryInput.value.trim(),
    example: exampleInput.value.trim()
  };

  if(!payload.spanish || !payload.english){
    formMessage.style.color = "var(--danger)";
    formMessage.textContent = "Completa ambos campos: Español e Inglés.";
    return;
  }

  try {
    if(id){
      const res = await fetch(`${API_URL}/${id}`, {
        method:"PUT",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify(payload)
      });
      if(!res.ok) throw new Error("Error al actualizar");
      formMessage.style.color = "var(--success)";
      formMessage.textContent = "Palabra actualizada correctamente.";
    } else {
      const res = await fetch(API_URL,{
        method:"POST",
        headers:{"Content-Type":"application/json"},
        body: JSON.stringify(payload)
      });
      if(!res.ok) throw new Error("Error al crear");
      formMessage.style.color = "var(--success)";
      formMessage.textContent = "Palabra guardada correctamente.";
    }
    resetForm();
    await loadAndRender();
  } catch(err){
    console.error(err);
    formMessage.style.color = "var(--danger)";
    formMessage.textContent = "Ocurrió un error. Revisa consola o backend.";
  }
}

async function deleteWord(id){
  try {
    const res = await fetch(`${API_URL}/${id}`, { method:"DELETE" });
    if(!res.ok) throw new Error("Error al eliminar");
  } catch(err){
    console.error(err);
    alert("No se pudo eliminar (revisa el servidor).");
  }
}

async function startEdit(id){
  try {
    const res = await fetch(`${API_URL}/${id}`);
    if(!res.ok) throw new Error("No existe");
    const w = await res.json();
    wordId.value = w.id;
    spanishInput.value = w.spanish || "";
    englishInput.value = w.english || "";
    categoryInput.value = w.category || "";
    exampleInput.value = w.example || "";
    formTitle.textContent = "Editar palabra";
    switchTab("manage");
  } catch(err){
    console.error(err);
    alert("No se pudo cargar la palabra para editar.");
  }
}

function resetForm(){
  wordId.value = "";
  spanishInput.value = "";
  englishInput.value = "";
  categoryInput.value = "";
  exampleInput.value = "";
  formTitle.textContent = "Agregar palabra";
  formMessage.textContent = "";
}

/* ---------- SEARCH / TRANSLATE ---------- */
async function searchWord(){
  const q = (searchInput.value || "").trim().toLowerCase();
  if(!q){ searchResult.textContent = "Ingresa una palabra."; return; }
  try {
    const words = await fetchWords();
    const found = words.find(w => (w.spanish || "").toLowerCase() === q || (w.english || "").toLowerCase() === q);
    if(!found){
      searchResult.innerHTML = `<span style="color:var(--danger)">❌ No se encontró traducción.</span>`;
    } else {
      searchResult.innerHTML = `
        <div><strong>Español:</strong> ${sanitize(found.spanish)}</div>
        <div><strong>Inglés:</strong> ${sanitize(found.english)}</div>
        ${found.example ? `<div><em>Ejemplo:</em> ${sanitize(found.example)}</div>` : ""}
      `;
    }
  } catch(err){
    console.error(err);
    searchResult.textContent = "Error al buscar. Revisa el servidor.";
  }
}

/* ---------- Init ---------- */
resetForm();
loadAndRender();