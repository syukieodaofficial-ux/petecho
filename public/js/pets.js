/* Petecho — pet management */
(function () {
  "use strict";
  document.addEventListener("DOMContentLoaded", () => {
    const { esc, sidebar, toast, modal, confirmDialog, readFileAsDataURL } = PE;
    const s = PE.requireAuth("customer");
    if (!s) return;

    const root = document.getElementById("app-shell");
    root.innerHTML = `
      ${sidebar("My Pets", "customer")}
      <main class="app-main" id="main">
        <div class="row-between">
          <div>
            <h1 style="font-size:1.9rem;margin:0">My Pets</h1>
            <p class="muted" style="margin:0">Profiles, collars, medical records and vaccinations.</p>
          </div>
          <button class="btn" id="add-pet"><i class="fa-solid fa-plus"></i> Add pet</button>
        </div>
        <div class="grid grid-3 mt-3" id="pet-grid"></div>
      </main>`;

    function render() {
      const pets = DB.pets(s.id);
      document.getElementById("pet-grid").innerHTML = pets.length
        ? pets
            .map(
              (p) => `
        <article class="card card-hover pet-card" data-aos="fade-up">
          ${p.photo ? `<img class="pet-photo" src="${p.photo}" alt="${esc(p.name)}">` :
            `<div class="pet-photo" style="display:grid;place-items:center;font-size:2.4rem;color:var(--primary-strong)"><i class="fa-solid fa-paw"></i></div>`}
          <div class="row-between">
            <h3 style="margin:0">${esc(p.name)}</h3>
            <span class="pill ${p.gpsOnline ? "pill-success" : "pill-danger"}">${p.gpsOnline ? "Online" : "Offline"}</span>
          </div>
          <div>
            <div class="kv"><span>Breed</span><strong>${esc(p.breed)}</strong></div>
            <div class="kv"><span>Age / Weight</span><strong>${esc(p.age)} yrs · ${esc(p.weight)} kg</strong></div>
            <div class="kv"><span>Gender</span><strong>${esc(p.gender)}</strong></div>
            <div class="kv"><span>Collar ID</span><strong>${esc(p.collarId || "Not paired")}</strong></div>
            <div class="kv"><span>Battery</span><strong>${p.battery}%</strong></div>
            <div class="kv"><span>Vaccinations</span><strong>${(p.vaccines || []).length} record(s)</strong></div>
          </div>
          <div class="row">
            <button class="btn btn-sm btn-soft" data-edit="${p.id}"><i class="fa-solid fa-pen"></i> Edit</button>
            <button class="btn btn-sm btn-ghost" data-vax="${p.id}"><i class="fa-solid fa-syringe"></i> Vaccines</button>
            <a class="btn btn-sm btn-ghost" href="/tracking.html?pet=${p.id}"><i class="fa-solid fa-location-dot"></i> Track</a>
            <button class="icon-btn" data-del="${p.id}" aria-label="Delete ${esc(p.name)}"><i class="fa-solid fa-trash"></i></button>
          </div>
        </article>`
            )
            .join("")
        : `<div class="empty" style="grid-column:1/-1"><i class="fa-solid fa-dog"></i>No pets registered yet. Add your first companion to start tracking.</div>`;
    }
    render();

    function petForm(pet) {
      const p = pet || {};
      return `
        <form id="pet-form">
          <div class="grid grid-2">
            <div class="field"><label for="pf-name">Pet name</label><input id="pf-name" name="name" required value="${esc(p.name || "")}"></div>
            <div class="field"><label for="pf-breed">Breed</label><input id="pf-breed" name="breed" required value="${esc(p.breed || "")}"></div>
            <div class="field"><label for="pf-age">Age (years)</label><input id="pf-age" name="age" type="number" min="0" step="0.5" required value="${esc(p.age ?? "")}"></div>
            <div class="field"><label for="pf-weight">Weight (kg)</label><input id="pf-weight" name="weight" type="number" min="0" step="0.1" required value="${esc(p.weight ?? "")}"></div>
            <div class="field"><label for="pf-gender">Gender</label>
              <select id="pf-gender" name="gender">
                ${["Male", "Female"].map((g) => `<option ${p.gender === g ? "selected" : ""}>${g}</option>`).join("")}
              </select></div>
            <div class="field"><label for="pf-collar">Smart collar device ID</label><input id="pf-collar" name="collarId" placeholder="PE-COLLAR-0000" value="${esc(p.collarId || "")}"></div>
          </div>
          <div class="field"><label for="pf-photo">Pet photo</label><input id="pf-photo" name="photo" type="file" accept="image/*"></div>
          <div class="field"><label for="pf-med">Medical information</label><textarea id="pf-med" name="medical" rows="3">${esc(p.medical || "")}</textarea></div>
          <div class="row" style="justify-content:flex-end">
            <button type="button" class="btn btn-ghost" data-close>Cancel</button>
            <button class="btn" type="submit">${pet ? "Save changes" : "Add pet"}</button>
          </div>
        </form>`;
    }

    function openPetModal(pet) {
      const m = modal(pet ? "Edit pet" : "Add a pet", petForm(pet));
      const form = m.el.querySelector("#pet-form");
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        readFileAsDataURL(form.photo.files[0], (photo) => {
          const data = {
            name: form.name.value.trim(),
            breed: form.breed.value.trim(),
            age: Number(form.age.value),
            weight: Number(form.weight.value),
            gender: form.gender.value,
            collarId: form.collarId.value.trim(),
            medical: form.medical.value.trim(),
          };
          if (photo) data.photo = photo;
          if (pet) {
            DB.updatePet(pet.id, data);
            toast("Pet updated.", "success");
          } else {
            DB.addPet({
              id: DB.uid("pet"), userId: s.id, photo: "", vaccines: [],
              battery: 100, signal: 88, cameraOnline: !!data.collarId, gpsOnline: !!data.collarId,
              lostMode: false, lat: 14.5995 + (Math.random() - 0.5) * 0.01, lng: 120.9842 + (Math.random() - 0.5) * 0.01,
              ...data,
            });
            DB.notify(s.id, "Pet registered", `${data.name} was added to your Petecho account.`, "system");
            toast("Pet added.", "success");
          }
          m.close();
          render();
        });
      });
    }

    function openVaccines(pet) {
      const list = () =>
        (DB.petById(pet.id).vaccines || [])
          .map(
            (v) => `<div class="kv"><span>${esc(v.name)}</span><span><strong>${esc(v.date)}</strong>
            <button class="icon-btn" data-vdel="${v.id}" aria-label="Remove record"><i class="fa-solid fa-trash"></i></button></span></div>`
          )
          .join("") || `<p class="muted">No vaccination records yet.</p>`;

      const m = modal(`Vaccination records — ${pet.name}`, `
        <div id="vax-list">${list()}</div>
        <form id="vax-form" class="grid grid-2 mt-2" style="align-items:end">
          <div class="field" style="margin:0"><label for="vx-name">Vaccine</label><input id="vx-name" required placeholder="e.g. Rabies"></div>
          <div class="field" style="margin:0"><label for="vx-date">Date given</label><input id="vx-date" type="date" required></div>
          <button class="btn btn-sm" type="submit" style="grid-column:1/-1"><i class="fa-solid fa-plus"></i> Add record</button>
        </form>`);

      const refresh = () => (m.el.querySelector("#vax-list").innerHTML = list());
      m.el.querySelector("#vax-form").addEventListener("submit", (e) => {
        e.preventDefault();
        const vaccines = (DB.petById(pet.id).vaccines || []).concat({
          id: DB.uid("vac"), name: m.el.querySelector("#vx-name").value.trim(), date: m.el.querySelector("#vx-date").value,
        });
        DB.updatePet(pet.id, { vaccines });
        e.target.reset();
        refresh();
        render();
        toast("Vaccination record added.", "success");
      });
      m.el.addEventListener("click", (e) => {
        const d = e.target.closest("[data-vdel]");
        if (!d) return;
        DB.updatePet(pet.id, { vaccines: DB.petById(pet.id).vaccines.filter((v) => v.id !== d.dataset.vdel) });
        refresh();
        render();
      });
    }

    document.getElementById("add-pet").addEventListener("click", () => openPetModal(null));
    document.getElementById("pet-grid").addEventListener("click", (e) => {
      const ed = e.target.closest("[data-edit]");
      const dl = e.target.closest("[data-del]");
      const vx = e.target.closest("[data-vax]");
      if (ed) openPetModal(DB.petById(ed.dataset.edit));
      if (vx) openVaccines(DB.petById(vx.dataset.vax));
      if (dl)
        confirmDialog("Delete this pet and all its records?", () => {
          DB.deletePet(dl.dataset.del);
          render();
          toast("Pet deleted.", "success");
        });
    });
  });
})();
