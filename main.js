const canvas = document.querySelector("#canvas");
const ctx = canvas.getContext("2d");
const body = document.querySelector("body");
const sizeCanvas = 500;
const secondCanvas = document.querySelector("#secondCanvas");
const inputColor = document.querySelector(".iptColor");
const rangeLinesStrokes = document.querySelector(".linesWeigth");
let mouseOnScreen = false;
let currentImg = null;

let mousePressed = false;
let novoBeginPath = false;
let arrPaths = [];
let arrLines = [];
let mousePosY = 0;
let mousePosX = 0;

let canvasOpt = {
  height: (window.innerHeight / 100) * 80,
  width: (window.innerWidth / 100) * 90,
  bg: "white",
  bg: "white",
  canvasColor: "black",
  peso: rangeLinesStrokes.value,
  fontFamily: "serif",
  fontSize: "48px"
}

canvas.height = canvasOpt.height;
canvas.width = canvasOpt.width;

function draw(x, y) {
  mouseOnScreen = true;
  ctx.strokeStyle = canvasOpt.canvasColor;
  ctx.lineWidth = canvasOpt.peso;
  const { left, right } = canvas.getBoundingClientRect();
  mousePosX = (x - left) - 5;
  mousePosY = y - 5;
  const minDist = 2;
  if (mousePressed) {
    const last = arrLines[arrLines.length - 1];
    if (!last) return arrLines.push({ x: mousePosX, y: mousePosY, color: canvasOpt.canvasColor, peso: canvasOpt.peso, type: "line" });
    const dx = mousePosX - last.x;
    const dy = mousePosY - last.y;

    if (dx * dx + dy * dy > minDist * minDist) arrLines.push({ x: mousePosX, y: mousePosY, color: canvasOpt.canvasColor, peso: canvasOpt.peso, type: "line" });
    ctx.lineTo(mousePosX, mousePosY, 10, 10);
    novoBeginPath = true;
    ctx.stroke();
  } else if (novoBeginPath) {
    ctx.moveTo(mousePosX, mousePosY);
    ctx.beginPath();
    novoBeginPath = false;
    ctx.stroke();
  }
}

function reDrawText(textSaved) {
  if (textSaved.type === "line" || textSaved.type === "image") return;
  ctx.fillStyle = textSaved.color;
  ctx.font = `${textSaved.fontSize} ${textSaved.fontFamily}`;
  ctx.fillText(textSaved.content, textSaved.x, textSaved.y);
}

function reDrawImage(imageSaved) {
  if (imageSaved.type === "line" || imageSaved.type === "text") return;
  const imagem = new Image();
  imagem.src = `${imageSaved.content}`
  imagem.onload = () => {
    ctx.drawImage(imagem, imageSaved.x, imageSaved.y);
  }
}

function reDraw() {
  //limpando a tela
  //remover essa linha e calcular corretamente o tamanho do canvas
  let tempSolution = 2000;
  ctx.clearRect(0, 0, tempSolution, tempSolution);
  //redesenhando as linhas salvas
  if (arrPaths.length > 0) {
    arrPaths.forEach((e, i) => {
      ctx.beginPath();
      let index = 0;
      e.forEach((f, i) => {
        reDrawImage(f);
        ctx.lineWidth = f.peso
        if (index === 0) ctx.moveTo(f.x, f.y);

        ctx.strokeStyle = f.color;
        ctx.fillStyle = f.color;
        ctx.lineTo(f.x, f.y);
        index++
        ctx.stroke();
        reDrawText(f);
      })
    })
    ctx.beginPath();
  }
}

function ctrlZ(e) {
  if (e.ctrlKey && e.key === "z" && arrPaths.length >= 0) {
    arrPaths.pop();
    reDraw();
    return
  }
}

//Mudanças de cores e tamanhos de pinceis 
function changeColor(colorSelected) {
  console.log(colorSelected);
  canvasOpt.canvasColor = colorSelected;
  ctx.fillStyle = canvasOpt.canvasColor;
  ctx.strokeStyle = canvasOpt.canvasColor;
}

function changeBrushSize(e) {
  const peso = e.target.value;
  canvasOpt.peso = peso;
}

// Adicionando imagens
async function paste(e) {
  const copys = await navigator.clipboard.read();
  const firstItem = copys[0];

  if (firstItem.types.includes("image/png")) {
    const blob = await firstItem.getType("image/png");
    var url = URL.createObjectURL(blob);
    currentImg = url;
    return { content: currentImg, type: "image" }

  } else if (firstItem.types.includes("text/plain")) {
    const texto = await navigator.clipboard.readText();
    return { content: texto, type: "text" }
  }
  return { content: null, type: null }
}

function addTextInCanvas(content) {
  ctx.font = `${canvasOpt.fontSize} ${canvasOpt.fontFamily}`
  ctx.fillText(content, mousePosX, mousePosY);
  arrLines.push({ x: mousePosX, y: mousePosY, color: canvasOpt.canvasColor, content: content, fontSize: canvasOpt.fontSize, fontFamily: canvasOpt.fontFamily, type: "copy/text" });
  arrPaths.push([...arrLines]);
  arrLines = [];
}

function addImageInCanvas(img) {
  const imagem = new Image();
  imagem.src = `${img.content}`
  imagem.onload = () => {
    ctx.drawImage(imagem, mousePosX, mousePosY);
  }

  arrLines.push({ x: mousePosX, y: mousePosY, color: canvasOpt.canvasColor, content: img.content, fontSize: canvasOpt.fontSize, fontFamily: canvasOpt.fontFamily, type: "image" });
  arrPaths.push([...arrLines]);
  arrLines = [];

}

async function putPaste(e) {
  if (e.ctrlKey && e.key === "v") {
    const copy = await paste();

    if (copy.content === null && copy.type === null) return
    else if (copy.type === "text") {
      addTextInCanvas(copy.content);
    } else if (copy.type === "image") {
      console.log("passou por aqui", copy.content);
      addImageInCanvas(copy);
    }
    console.log("ola")
  }
}
// Adicionando textos 
//Adicionando imagens e circulos

canvas.addEventListener("mousedown", () => { mousePressed = true });

function retireLine(e) {
  mouseOnScreen = false;
  mousePressed = false;
  ctx.moveTo(e.clientX, e.clientY);
  if (arrLines.length > 0) {
    arrPaths.push([...arrLines]);
    arrLines = [];
  }
  reDraw();
}

["mouseup", "mouseout"].forEach(ev => canvas.addEventListener(`${ev}`, (e) => retireLine(e)));

body.addEventListener("keydown", (e) => putPaste(e))
body.addEventListener("keypress", (e) => ctrlZ(e))

inputColor.addEventListener("change", (e) => changeColor(e.target.value));
canvas.addEventListener("mousemove", ({ clientX, clientY }) => draw(clientX, clientY));
rangeLinesStrokes.addEventListener("change", (e) => changeBrushSize(e))


