const socket =io();    //automatically sends req to backend can host in multiple tabs
const chess=new Chess();
const boardElement=document.querySelector(".chessboard");
const turnMessage=document.querySelector("#turnMessage");
let draggedPiece=null;
let sourceSquare=null;
let playerRole=null;


const renderBoard=()=>{
    const board=chess.board();
    boardElement.innerHTML="";  //if any exist set to null
    board.forEach((row,rowindex)=>{
         row.forEach((square,squareindex)=>{
        const squareElement=document.createElement("div");                    //for pattern not white or black
        squareElement.classList.add("square",(rowindex+squareindex)%2==0?"light" : "dark"); //pattern pf white and black
   
    squareElement.dataset.row=rowindex;
    squareElement.dataset.col=squareindex;

    if(square){
       const pieceElement =document.createElement("div"); 
       pieceElement.classList.add("piece",square.color==='w' ? "white":"black");
       pieceElement.innerText=getPieceUnicode(square);
       pieceElement.draggable= playerRole===square.color && chess.turn()===playerRole;

       pieceElement.addEventListener("dragstart",(e)=>{
          if(pieceElement.draggable){
            draggedPiece=pieceElement;
            sourceSquare={row:rowindex,col:squareindex};
            e.dataTransfer.setData("text/plain",""); //cross platforms while dragging
          }
       });
       pieceElement.addEventListener("dragend",(e)=>{
        draggedPiece=null;
        sourceSquare=null;
       });
       squareElement.appendChild(pieceElement);
    }
     squareElement.addEventListener("dragover",(e)=>{
        e.preventDefault();
     });

     squareElement.addEventListener("drop",(e)=>{
      e.preventDefault();
      if(draggedPiece){
        const targetSource={
            row:parseInt(squareElement.dataset.row),
            col:parseInt(squareElement.dataset.col)
        };
        handleMove(sourceSquare,targetSource);
      }
     });
     boardElement.appendChild(squareElement);
    });
    
 });
if(playerRole==='b'){
    boardElement.classList.add("flipped")
}
else{
    boardElement.classList.remove("flipped")
}

if(playerRole){
    if(chess.turn()===playerRole){
        turnMessage.innerText="Your Turn";
        turnMessage.computedStyleMap.color="#a7f43c"
    }
    else{
         turnMessage.innerText="Opponent's Turn";
        turnMessage.computedStyleMap.color="#f87171"
    }
}else{
    turnMessage.innerText="Spectating Game";
    turnMessage.style.color="white";
}
   
};

const handleMove=(source,target)=>{
const move={
    from:`${String.fromCharCode(97+source.col)}${8-source.row}` ,           //97 a
    to:  `${String.fromCharCode(97+target.col)}${8-target.row}` ,
    promotion:'q'
};
socket.emit("move",move);
};

const getPieceUnicode=(piece)=>{    //shapes of pieces
 const unicodePieces={
         p: "♟",
   r: "♜",
   n: "♞",
   b: "♝",
   q: "♛",
   k: "♚",
   P: "♙",
   R: "♖",
   N: "♘",
   B: "♗",
   Q: "♕",
   K: "♔"
 };
 const key=piece.color==="w" ? piece.type.toUpperCase() : piece.type;
 return unicodePieces[key];
};
socket.on("playerRole",(role)=>{
    playerRole=role;
    renderBoard();
})

socket.on("spectatorRole",()=>{
playerRole=null;
renderBoard();
})
socket.on("boardState",(fen)=>{
    chess.load(fen);
    renderBoard();
});
socket.on("move",(move)=>{
    chess.move(move);
    renderBoard();
});
renderBoard();