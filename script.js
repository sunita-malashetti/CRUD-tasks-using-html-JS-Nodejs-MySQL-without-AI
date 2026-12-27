async function ValidateForm(event) {
    event.preventDefault();

    const userData ={
        firstname:document.getElementById("firstName").value,
        lastname:document.getElementById("lastName").value,
        emailID:document.getElementById("emailID").value,
        password:document.getElementById("password").value
    }

    try {
        const response = await fetch("http://localhost:3000/register", {
            method:"POST",
            headers:{
                "Content-Type":"application/json"
            },
            body:JSON.stringify(userData)
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.message || "Registration failed");
        }

        console.log(result.message);
    } catch (error) {
        console.error("Registration request failed:", error);
    }
}

async function loadUsers() {
    const status = document.getElementById("usersStatus");
    const userTableBody = document.getElementById("userTableBody");

    status.textContent = "Loading users...";
    userTableBody.replaceChildren();

    try {
        const response = await fetch("http://localhost:3000/users");
        const users = await response.json();

        if (!response.ok) {
            throw new Error(users.message || "Unable to retrieve users");
        }

        if (users.length === 0) {
            status.textContent = "No users found.";
            return;
        }

        users.forEach((user, index) => {
            const row = document.createElement("tr");
            const idCell = document.createElement("td");
            const firstNameCell = document.createElement("td");
            const lastNameCell = document.createElement("td");
            const emailCell = document.createElement("td");

            idCell.textContent = index + 1;
            firstNameCell.textContent = user.firstname;
            lastNameCell.textContent = user.lastname;
            emailCell.textContent = user.emailID;
            row.append(idCell, firstNameCell, lastNameCell, emailCell);
            userTableBody.appendChild(row);
        });

        status.textContent = `Loaded ${users.length} user(s).`;
    } catch (error) {
        status.textContent = error.message || "Unable to connect to the server";
        console.error("User retrieval failed:", error);
    }
}





// async function validateForm(event){
//     event.preventDefault();
//     // console.log(document.getElementById("firstName").value);
//     // console.log(document.getElementById("lastname").value);
//     // console.log(document.getElementById("emailID").value);
//     // console.log(document.getElementById("password").value);

//     // return false;
 
//    // alert("Form submitted successfully!");

//    const userData={
//     firstName: document.getElementById("firstName").value,
//     lastName: document.getElementById("lastName").value,
//     emailId: document.getElementById("emailId").value,
//     password: document.getElementById("password").value,
//    }
//    console.log(userData);
//    try{
//    const response=await fetch("http://localhost:3000/register",{
//     method:"post",
//     headers:{
//         "Content-Type":"application/json"
//     },
//         body:JSON.stringify(userData)
//     });
//         const result=await response.json();
//         console.log(result);
  
//     }catch(error){  
//         console.error(error);
    
//     }
//      return false;
// }