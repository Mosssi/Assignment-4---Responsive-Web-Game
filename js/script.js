
const code_length = 4;
const max_attempts =5;
let secretCode =[];
let currentRow = 0;
let currentGuess = "";
let isGameOver = false;

function initGame() {
  secretCode =[];
  currentRow =0;
  currentGuess= "";
  isGameOver = false;

//clear the board
document.getElementById("board").innerHTML="";

//hide popup window
document.getElementById("cover").classList.remove("show");

//restart keyboard colors
document.querySelectorAll(".key").forEach(k => {
  k.classList.remove("correct","present","absent")
});

//generate password
for(let i=0; i < code_length; i++){
  secretCode.push(Math.floor(Math.random()*10).toString());
}
console.log("Secret:",secretCode);

createBoard();
}

//create board
function createBoard() {
  const board = document.getElementById("board");
  for (let i=0; i<max_attempts; i++){
    const row = document.createElement("div");
    row.className = "board_row"

    for (let j = 0; j < code_length; j++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      tile.id = `tile-${i}-${j}`;//add id to each tile
      row.appendChild(tile);
    }
    board.appendChild(row)
  }
}

//add lisner
document.addEventListener("keydown", (e) => {
  if(isGameOver) return;
  const key = e.key;
  if(key === "Enter")checkGuess();
  else if (key === "Backspace") deleteNumber();
  else if (/^[0-9]$/.test(key)) addNumber(key)
 });

 document.querySelectorAll(".key").forEach(key => {
  key.addEventListener("click", (e) => {
    if(isGameOver) return;
    const btn = e.target;

    const val = btn.getAttribute("data_key");
    if(btn.id === "enter") checkGuess();
    else if (btn.id ==="del") deleteNumber();
    else addNumber(val)
  })
 })

 //logic
 function addNumber(num){
  if(currentGuess.length < code_length){
    currentGuess += num;
    updateGrid();
  }
 }

 function deleteNumber() {
  currentGuess = currentGuess.slice(0,-1);
  updateGrid();
 }

 function updateGrid(){
  for (let i=0; i< code_length; i++){
    const tile = document.getElementById(`tile-${currentRow}-${i}`);
    tile.textContent = currentGuess[i] || "";
    if(currentGuess[i]){
      tile.setAttribute("data-status","active");
      tile.style.borderColor = "#818384";
    }else{
      tile.removeAttribute("data-status");
      tile.style.borderColor ="#3a3a3c";
    }
  }
}

//core logic： compare
function checkGuess() {
  if(currentGuess.length !== code_length){
    showToast("Not enough numbers");
    return;
  }

const guessArray = currentGuess.split("");
const secretCopy =[...secretCode];
const resultColors = new Array(code_length).fill("absent");

//find green
for(let i = 0; i <code_length; i++){
  if(guessArray[i] === secretCopy[i]) {
    resultColors[i]= "correct";
    secretCopy[i] = null;
    guessArray[i] = null;
  }
}

//find yellow
for (let i =0; i<code_length; i++){
  if(guessArray[i] !== null ){
    const idx = secretCopy.indexOf(guessArray[i]);
    if(idx !== -1){
      resultColors[i] = "present";
      secretCopy[idx]= null;
    }
  }
}
  revealColors(resultColors);
}

function revealColors(colors){
  colors.forEach((color,i) => {
    setTimeout(() => {
      const tile = document.getElementById(`tile-${
        currentRow}-${i}`);
        tile.classList.add(color);
        tile.style.color = "white";
        tile.style.border = "none";

        const keyNum = currentGuess[i];
        const keyBtn = document.querySelector(`.key[data_key="${keyNum}"]`);

        if(keyBtn){
          if (color === 'correct'){
            keyBtn.classList.remove('present','absent');
            keyBtn.classList.add('correct');
          } else if (color === 'present' && !keyBtn.classList.contains('correct')){
            keyBtn.classList.add('present');
          }else if (color === 'absent' && !keyBtn.classList.contains('correct')&& !keyBtn.classList.contains('present')){
            keyBtn.classList.add('absent')
          }
        }
    }, i *200);
  });

  setTimeout(() => {
    if (colors.every(c => c === "correct")){
      showPopup(true); //win
      isGameOver = true;
    }else if (currentRow === max_attempts -1){
      showPopup(false);//loser
      isGameOver = true;
    }else {
      currentRow++;
      currentGuess = "";
    }
  },code_length *200+100)
}

//popup
function showToast(msg){
  const container = document.getElementById
  ("toast_container");
  const div = document.createElement("div");
  div.className = "toast";
  div.textContent = msg;
  container.appendChild(div);

  //animation
  requestAnimationFrame(() =>{
    div.classList.add("show");
  });

  setTimeout(() =>{
    div.classList.remove("show");
    setTimeout(() => div.remove(),300)
  },1500);
}

//popup
function showPopup(win){
  const cover = document.getElementById
  ("cover");
  const title = document.getElementById("pop_title");
  const msg = document.getElementById("pop_msg");

  if (win){
    title.textContent = "You Won!";
    msg.textContent = "Awesome job! You guessed the code!";
  } else{
    title.textContent = "Game Over";
    msg.textContent = `The code was :${secretCode.join('')}`
  }
  cover.classList.add("show");

}

//play again
document.getElementById("btn_restart").addEventListener("click",initGame)

initGame()