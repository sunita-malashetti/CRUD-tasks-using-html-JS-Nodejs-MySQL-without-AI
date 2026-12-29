const userForm = document.getElementById("userForm");
const userTableBody = document.getElementById("userTableBody");
const directoryStatus = document.getElementById("directoryStatus");
const formStatus = document.getElementById("formStatus");
const emptyState = document.getElementById("emptyState");
const userCount = document.getElementById("userCount");
const formTitle = document.getElementById("form-title");
const formHint = document.getElementById("form-hint");
const submitButton = document.getElementById("submitButton");
const cancelButton = document.getElementById("cancelButton");
const passwordInput = document.getElementById("password");
const passwordHint = document.getElementById("passwordHint");

let editingUserId = null;

async function apiRequest(url, options = {}) {
    const response = await fetch(url, options);
    let result;
    try {
        result = await response.json();
    } catch {
        throw new Error("The server returned an invalid response. Please try again.");
    }

    if (!response.ok) {
        throw new Error(result.message || "The request could not be completed.");
    }
    return result;
}

function showFormStatus(message, kind = "") {
    formStatus.textContent = message;
    formStatus.dataset.kind = kind;
}

function setEditMode(user) {
    editingUserId = user.id;
    userForm.elements.firstname.value = user.firstname;
    userForm.elements.lastname.value = user.lastname;
    userForm.elements.emailID.value = user.emailID;
    passwordInput.value = "";
    passwordInput.required = false;
    passwordInput.placeholder = "Leave blank to keep current password";
    passwordHint.textContent = "Leave blank to keep the current password, or enter a new one.";
    formTitle.textContent = "Update account";
    formHint.textContent = "Change the details for this person.";
    submitButton.textContent = "Save changes";
    cancelButton.hidden = false;
    showFormStatus("");
    document.getElementById("firstName").focus();
}

function resetForm() {
    editingUserId = null;
    userForm.reset();
    passwordInput.required = true;
    passwordInput.placeholder = "At least 8 characters";
    passwordHint.textContent = "Use at least 8 characters. Passwords are securely hashed.";
    formTitle.textContent = "Create an account";
    formHint.textContent = "Add a person to your directory.";
    submitButton.textContent = "Create account";
    cancelButton.hidden = true;
    showFormStatus("");
}

function addCell(row, text) {
    const cell = document.createElement("td");
    cell.textContent = text;
    row.appendChild(cell);
    return cell;
}

function renderUsers(users) {
    userTableBody.replaceChildren();
    userCount.textContent = `${users.length} ${users.length === 1 ? "person" : "people"}`;
    emptyState.hidden = users.length !== 0;

    for (const user of users) {
        const row = document.createElement("tr");
        const nameCell = document.createElement("td");
        const name = document.createElement("div");
        name.className = "user-name";

        const avatar = document.createElement("span");
        avatar.className = "avatar";
        avatar.setAttribute("aria-hidden", "true");
        avatar.textContent = `${user.firstname.charAt(0)}${user.lastname.charAt(0)}`;
        const fullName = document.createElement("span");
        fullName.textContent = `${user.firstname} ${user.lastname}`;
        name.append(avatar, fullName);
        nameCell.appendChild(name);
        row.append(nameCell);

        addCell(row, user.emailID);
        const actionsCell = document.createElement("td");
        const actions = document.createElement("div");
        actions.className = "row-actions";

        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "button button-secondary button-small";
        editButton.textContent = "Edit";
        editButton.setAttribute("aria-label", `Edit ${user.firstname} ${user.lastname}`);
        editButton.addEventListener("click", () => setEditMode(user));

        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "button button-danger button-small";
        deleteButton.textContent = "Delete";
        deleteButton.setAttribute("aria-label", `Delete ${user.firstname} ${user.lastname}`);
        deleteButton.addEventListener("click", () => deleteUser(user));

        actions.append(editButton, deleteButton);
        actionsCell.appendChild(actions);
        row.appendChild(actionsCell);
        userTableBody.appendChild(row);
    }
}

async function loadUsers() {
    directoryStatus.textContent = "Loading people…";
    try {
        const users = await apiRequest("/api/users");
        renderUsers(users);
        directoryStatus.textContent = users.length ? "Everyone in your directory." : "Your directory is ready.";
    } catch (error) {
        directoryStatus.textContent = error.message;
        emptyState.hidden = true;
    }
}

async function deleteUser(user) {
    if (!window.confirm(`Delete ${user.firstname} ${user.lastname} from the directory?`)) {
        return;
    }

    directoryStatus.textContent = "Deleting person…";
    try {
        const result = await apiRequest(`/api/users/${user.id}`, { method: "DELETE" });
        if (editingUserId === user.id) {
            resetForm();
        }
        await loadUsers();
        showFormStatus(result.message, "success");
    } catch (error) {
        directoryStatus.textContent = error.message;
    }
}

userForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    showFormStatus("");
    if (!userForm.reportValidity()) {
        return;
    }

    const user = {
        firstname: userForm.elements.firstname.value.trim(),
        lastname: userForm.elements.lastname.value.trim(),
        emailID: userForm.elements.emailID.value.trim(),
        password: passwordInput.value
    };
    const isEditing = editingUserId !== null;

    try {
        const result = await apiRequest(
            isEditing ? `/api/users/${editingUserId}` : "/api/users",
            {
                method: isEditing ? "PUT" : "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(user)
            }
        );
        resetForm();
        await loadUsers();
        showFormStatus(result.message, "success");
    } catch (error) {
        showFormStatus(error.message, "error");
    }
});

cancelButton.addEventListener("click", resetForm);
loadUsers();
