const express=require('express');
const socket =require("socket.io");//real time connection
const http=require("http");
const {Chess}=require("chess.js");
const path=require("path");
const { log } = require('console');


const app=express();  //routing part and all
const server=http.createServer(app);

//instanciate socket in http server
const io=socket(server);     //soket needs http server

const chess=new Chess();    //rules of all chess

let players={};
let currentPlayer="w";

app.set("view engine","ejs");  //similar to html
app.use(express.static(path.join(__dirname,"public"))); 

app.get("/",(req,res)=>{
   res.render("index",{title:"Chess Game"});
});

io.on("connection",(uniquesocket)=>{
    console.log("connected");
   if(!players.white){
    players.white=uniquesocket.id;
    uniquesocket.emit("playerRole","w");

   }
  else if(!players.black){
    players.black=uniquesocket.id;
    uniquesocket.emit("playerRole","b");
  }
  else{
    uniquesocket.emit("spectatorRole");
  }

  uniquesocket.on("disconnect",()=>{
    if(uniquesocket.id==players.white){
       delete players.white;
    }
    else if(uniquesocket.id==players.black){
          delete players.white;
    }
  });

  uniquesocket.on("move",(move)=>{
    try{
        if(chess.turn()=='w' && uniquesocket.id!==players.white)
            return;
        if(chess.turn()=='b' && uniquesocket.id!==players.black)
            return;

        const result=chess.move(move);
        if(result){
            currentPlayer=chess.turn();
            io.emit("move",move);
            io.emit("boardState",chess.fen())         //used fen notation of current board state
        }else{
            console.log("INVALID MOVE:",move);
            uniquesocket.emit("invalidMove",move);
        }

    }catch(err){
      console.log(err);
      uniquesocket.emit("Invalid move :",move);
    }
  })
});

server.listen(3000,()=>{
    console.log("listening on port 3000");
});