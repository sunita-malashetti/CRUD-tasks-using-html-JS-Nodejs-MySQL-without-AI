const express=require("express");
const mysql=require("mysql2");
const cors=require("cors");

const app=express();
app.use(cors)
app.use(express.json());
const db=mysql.createConnection({
    host:"localhost",user:"root",password:"",database:"Crud-tasks"
});
db.connect((error)=>{
    if(error){
        throw error;
    }
    console.log("connected to mysql");
});

app.post("/register",(request,response)=>{
    const {firstName,lastName,emailId,password}=request.body;
    const insSql="INSERT INTO users(firstName,lastName,emailId,password) VALUES(FisrtName,LastName,emailId,password)";
    db.query(insSql),[firstName,lastName,emailID,password],(error,result)=>{
        if(error) {
            res.json({message:"user registered successfully"});
            console.error(error);
            return result.json({message:"database error"});
        }
    }
        
});

app.listen(3000,()=>{
    console.log("Server running on http://localhost:3000");
})
