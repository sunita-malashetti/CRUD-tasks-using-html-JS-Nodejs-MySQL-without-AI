const express=require("express");
const mysql=require("mysql2");
const cors=require("cors")

const app = express();
app.use(express.json());
app.use(cors());


const db=mysql.createConnection({
    host:"localhost",
    user:"root",
    password:"",
    database:"crud-tasks"
});
db.connect((error)=>{
    if(error) throw error;
    console.log("connected MYSQL");
})

app.post("/register",(request,response)=>{
    const {firstname,lastname,emailID,password}=request.body;
    console.log(request.body);
    const insSql="INSERT INTO users(firstname,lastname,emailID,password) VALUES(?,?,?,?)";
    
    db.query(insSql, [firstname,lastname,emailID,password], (error,result)=>{
        if(error) {
            console.error(error);
            return response.status(500).json({
                message:"Database error"
            });
        }
        response.json({
            message:"User registered successfully"
        });
    });

})

app.get("/users",(request,response)=>{
    const selectSql="SELECT id, firstname, lastname, emailID FROM users ORDER BY id ASC";

    db.query(selectSql, (error,users)=>{
        if(error) {
            console.error(error);
            return response.status(500).json({
                message:"Unable to retrieve users"
            });
        }

        return response.json(users);
    });
});

app.listen(3000,()=>{
    console.log("server running on http://localhost:3000");
})




// const express=require("express");
// const mysql=require("mysql2");
// const cors=require("cors");

// const app=express();
// app.use(cors)
// app.use(express.json());
// const db=mysql.createConnection({
//     host:"localhost",user:"root",password:"",database:"Crud-tasks"
// });
// db.connect((error)=>{
//     if(error)throw error;
    
//     console.log("connected to mysql");
// });

// app.post("/register",(request,response)=>{
//     const {firstname,lastname,email,password}=request.body;
//     // console.log(request.body);
//     const insSql="INSERT INTO users(firstname,lastname,email,password) VALUES(?,?,?,?)";
//     // console.log("=========================================");
//     // console.log("Yenu?",insSql);
//     db.query(insSql, [firstname,lastname,email,password], (error,result)=>{
//         if(error) {
//             console.error(error);
//             return response.status(500).json({
//                 message:"Database error"
//             });
//         }
//         response.json({
//             message:"User registered successfully"
//         });
//     });

// })

// app.listen(3000,()=>{
//     console.log("server running on http://localhost:3000");
// })