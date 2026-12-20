var nameInput = document.getElementById("fullName");
var phoneInput = document.getElementById("phoneNumber");
var emailInput = document.getElementById("emailAddress");
var addressInput = document.getElementById("address");
var groupInput = document.getElementById("group");
var notesInput = document.getElementById("notes");
var favoriteInput = document.getElementById("isFavorite");
var emergencyInput = document.getElementById("isEmergency");
var photoInput = document.getElementById("photoInput");
var photoPreview = document.querySelector(".contact-photo-preview");

var saveBtn = document.getElementById("saveContactBtn");
var updateBtn = document.getElementById("updateContactBtn");
var searchInput = document.getElementById("searchInput");
var rowData = document.getElementById("rowData");

var contacts = [];
var currentIndex = 0;
var photoData = "";
var colors = ["bg-danger", "bg-primary", "bg-success", "bg-warning", "bg-info", "bg-secondary"];

if (localStorage.getItem("contacts")) {
  contacts = JSON.parse(localStorage.getItem("contacts"));
}
displayContacts(contacts);
updateStats();

function getInitials(name) {
  var words = name.split(" ");
  var initials = words[0][0];
  if (words.length > 1) {
    initials += words[1][0];
  }
  return initials.toUpperCase();
}

function getAvatar(c) {
  if (c.photo) {
    return `<img src="${c.photo}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
  }
  return getInitials(c.name);
}

function saveAndRefresh() {
  localStorage.setItem("contacts", JSON.stringify(contacts));
  displayContacts(contacts);
  updateStats();
  searchInput.value = "";
}

photoInput.addEventListener("change", function () {
  var file = photoInput.files[0];
  if (!file) return;

  if (file.size > 500 * 1024) {
    Swal.fire("Error", "Image must be less than 500KB", "error");
    photoInput.value = "";
    return;
  }

  var reader = new FileReader();
  reader.onload = function () {
    photoData = reader.result;
    photoPreview.innerHTML = `<img src="${photoData}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
  };
  reader.readAsDataURL(file);
});

function validateContact(name, phone, email, ignoreIndex) {
  var nameRegex = /^[\p{L}\s.'-]{2,50}$/u;
  if (!nameRegex.test(name)) {
    return "Name must be 2-50 letters only";
  }

  var phoneRegex = /^01[0125][0-9]{8}$/;
  if (!phoneRegex.test(phone)) {
    return "Phone must be a valid Egyptian number (e.g., 01012345678)";
  }

  if (email !== "") {
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRegex.test(email)) {
      return "Email format is not valid";
    }
  }

  for (var i = 0; i < contacts.length; i++) {
    if (i !== ignoreIndex && contacts[i].phone === phone) {
      return "This phone number already exists";
    }
  }

  return "";
}

function addContact() {
  var contact = {
    name: nameInput.value.trim(),
    phone: phoneInput.value.trim(),
    email: emailInput.value.trim(),
    address: addressInput.value.trim(),
    group: groupInput.value,
    notes: notesInput.value.trim(),
    isFavorite: favoriteInput.checked,
    isEmergency: emergencyInput.checked,
    photo: photoData,
    color: colors[Math.floor(Math.random() * colors.length)],
  };

  var error = validateContact(contact.name, contact.phone, contact.email, -1);
  if (error !== "") {
    Swal.fire("Invalid data", error, "error");
    return;
  }

  contacts.push(contact);
  saveAndRefresh();
  clearForm();
  closeModal();
  Swal.fire("Added!", "Contact added successfully", "success");
}

function displayContacts(list) {
  if (list.length === 0) {
    rowData.innerHTML = `<p class="alert alert-danger text-center">No contacts found</p>`;
    return;
  }

  var box = "";
  for (var i = 0; i < list.length; i++) {
    var c = list[i];
    var realIndex = contacts.indexOf(c);

    box += `
    <div class="col-md-6">
      <div class="contact-card">
        <div class="contact-header">
          <div class="contact-avatar ${c.color}">${getAvatar(c)}</div>
          <div class="contact-info"><h4>${c.name}</h4></div>
        </div>
        <div class="contact-details">
          <div class="contact-detail phone">
            <i class="fas fa-phone"></i><span>${c.phone}</span>
          </div>
          ${c.email ? `<div class="contact-detail email"><i class="fas fa-envelope"></i><span>${c.email}</span></div>` : ""}
          ${c.address ? `<div class="contact-detail address"><i class="fas fa-map-marker-alt"></i><span>${c.address}</span></div>` : ""}
        </div>
        <div class="contact-tags">
          ${c.group ? `<span class="tag ${c.group}">${c.group}</span>` : ""}
          ${c.isEmergency ? `<span class="tag emergency"><i class="fas fa-heartbeat"></i> Emergency</span>` : ""}
        </div>
        <div class="contact-actions">
          <a class="contact-action call" href="tel:${c.phone}" title="Call"><i class="fas fa-phone"></i></a>
          ${c.email
            ? `<a class="contact-action email" href="mailto:${c.email}" title="Email"><i class="fas fa-envelope"></i></a>`
            : `<span class="contact-action email disabled" title="No email" style="opacity:0.4; cursor:not-allowed;"><i class="fas fa-envelope"></i></span>`}
          <button class="contact-action favorite ${c.isFavorite ? "active" : ""}" onclick="toggleFavorite(${realIndex})" title="Favorite">
            <i class="${c.isFavorite ? "fas" : "far"} fa-star"></i>
          </button>
          <button class="contact-action emergency ${c.isEmergency ? "active" : ""}" onclick="toggleEmergency(${realIndex})" title="Emergency">
            <i class="${c.isEmergency ? "fas" : "far"} fa-heart"></i>
          </button>
          <button class="contact-action" onclick="setFormForUpdate(${realIndex})" title="Edit">
            <i class="fas fa-edit"></i>
          </button>
          <button class="contact-action delete" onclick="deleteContact(${realIndex})" title="Delete">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    </div>`;
  }
  rowData.innerHTML = box;
}

function updateStats() {
  var favs = contacts.filter(function (c) { return c.isFavorite; });
  var emergencies = contacts.filter(function (c) { return c.isEmergency; });

  document.getElementById("totalContacts").innerHTML = contacts.length;
  document.getElementById("contactsCount").innerHTML = contacts.length;
  document.getElementById("favoritesCount").innerHTML = favs.length;
  document.getElementById("emergencyCount").innerHTML = emergencies.length;

  document.getElementById("favoritesList").innerHTML = sidebarList(favs);
  document.getElementById("emergencyList").innerHTML = sidebarList(emergencies);
}

function sidebarList(list) {
  var box = "";
  for (var i = 0; i < list.length; i++) {
    box += `
    <div class="sidebar-contact-card">
      <div class="sidebar-contact-avatar ${list[i].color}">${getAvatar(list[i])}</div>
      <div class="sidebar-contact-info">
        <h5>${list[i].name}</h5>
        <p>${list[i].phone}</p>
      </div>
      <a class="sidebar-call-btn favorites-call" href="tel:${list[i].phone}">
        <i class="fas fa-phone"></i>
      </a>
    </div>`;
  }
  return box;
}

function toggleFavorite(index) {
  contacts[index].isFavorite = !contacts[index].isFavorite;
  saveAndRefresh();
}

function toggleEmergency(index) {
  contacts[index].isEmergency = !contacts[index].isEmergency;
  saveAndRefresh();
}

function deleteContact(index) {
  Swal.fire({
    title: "Are you sure?",
    text: "This contact will be deleted",
    icon: "warning",
    showCancelButton: true,
    confirmButtonText: "Yes, delete",
  }).then(function (result) {
    if (result.isConfirmed) {
      contacts.splice(index, 1);
      saveAndRefresh();
    }
  });
}

function setFormForUpdate(index) {
  currentIndex = index;
  var c = contacts[index];

  nameInput.value = c.name;
  phoneInput.value = c.phone;
  emailInput.value = c.email;
  addressInput.value = c.address;
  groupInput.value = c.group;
  notesInput.value = c.notes;
  favoriteInput.checked = c.isFavorite;
  emergencyInput.checked = c.isEmergency;

  photoData = c.photo || "";
  if (c.photo) {
    photoPreview.innerHTML = `<img src="${c.photo}" style="width:100%; height:100%; border-radius:50%; object-fit:cover;">`;
  }

  saveBtn.classList.add("d-none");
  updateBtn.classList.remove("d-none");
  document.getElementById("addContactModalLabel").innerHTML = "Edit Contact";

  bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal")).show();
}

function updateContact() {
  var error = validateContact(
    nameInput.value.trim(),
    phoneInput.value.trim(),
    emailInput.value.trim(),
    currentIndex
  );
  if (error !== "") {
    Swal.fire("Invalid data", error, "error");
    return;
  }

  var c = contacts[currentIndex];
  c.name = nameInput.value.trim();
  c.phone = phoneInput.value.trim();
  c.email = emailInput.value.trim();
  c.address = addressInput.value.trim();
  c.group = groupInput.value;
  c.notes = notesInput.value.trim();
  c.isFavorite = favoriteInput.checked;
  c.isEmergency = emergencyInput.checked;
  c.photo = photoData;

  saveAndRefresh();
  clearForm();
  closeModal();
  Swal.fire("Updated!", "Contact updated successfully", "success");
}

searchInput.addEventListener("input", function () {
  var term = searchInput.value.trim().toLowerCase();
  var result = contacts.filter(function (c) {
    return (
      c.name.toLowerCase().includes(term) ||
      c.phone.includes(term) ||
      c.email.toLowerCase().includes(term)
    );
  });
  displayContacts(result);
});

function clearForm() {
  document.getElementById("contactForm").reset();
  saveBtn.classList.remove("d-none");
  updateBtn.classList.add("d-none");
  document.getElementById("addContactModalLabel").innerHTML = "Add New Contact";
  photoData = "";
  photoInput.value = "";
  photoPreview.innerHTML = `<i class="fas fa-user"></i>`;
}

function closeModal() {
  bootstrap.Modal.getOrCreateInstance(document.getElementById("addContactModal")).hide();
}

document.getElementById("addContactModal").addEventListener("hidden.bs.modal", clearForm);

saveBtn.addEventListener("click", addContact);
updateBtn.addEventListener("click", updateContact);