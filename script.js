function validateForm(){
    // console.log(document.getElementById("firstName").value);
    // console.log(document.getElementById("lastname").value);
    // console.log(document.getElementById("emailID").value);
    // console.log(document.getElementById("password").value);

    // return false;
 
   // alert("Form submitted successfully!");

   const userData={
    firstName: document.getElementById("firstName").value,
    lastName: document.getElementById("lastname").value,
    emailID: document.getElementById("emailID").value,
    password: document.getElementById("password").value,
   }
   console.log(userData);
   const response=fetch("http://localhost:3000/register",{
    method:"post",headers:{
        "Content-Type":"application/json"},
        body:JSON.stringify(userData)});
        const result=response.json();
        console.log(result);
   return false;
}
