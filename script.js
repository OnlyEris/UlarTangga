const papan = document.getElementById("papan");
const logEl = document.getElementById("log");
const rollBtn = document.getElementById("rollBtn");
const mulaiBtn = document.getElementById("mulaiBtn");
const jumlahPemain = document.getElementById("jumlahPemain");
const posisiList = document.getElementById("posisiList");
const giliranEl = document.getElementById("giliran");
const diceEl = document.getElementById("dice");
const canvas = document.getElementById("garis");
const ctx = canvas.getContext("2d");

let pemain = 2;
let posisi = [];
let giliran = 0;

// Mapping ular & tangga
const tangga = {4:14, 9:31, 20:38, 28:84, 40:59, 51:67, 63:81, 71:91};
const ular = {17:7, 54:34, 62:19, 64:60, 87:24, 93:73, 95:75, 99:78};

// Nomor yang memiliki kartu challenge
const challengeTiles = [7, 17, 23, 69, 80, 97, 31, 60, 45, 65];

const challengeList = [
  "Sebutkan nama-nama Nabi",
  "Bacakan surat Al-Fatihah",
  "Bacakan surat  An-Nashr",
  "Sebutkan Rukun Iman",
  "Sebutkan Rukun Islam",
  "Bacakan surat Al-Lahab",
  "Bacakan doa sebelum tidur",
  "Bacakan surat Al-Kautsar",
  "Kitab suci apa yang diturunkan kepada Nabi Dawud AS?",
  "Siapa nama ayah Nabi Muhammad SAW?"
];

function tulisLog(t){
    let p = document.createElement("div");
    p.textContent = t;
    logEl.prepend(p);
}

function buatPapan(){
  papan.innerHTML = "";
  for(let row=0; row<10; row++){
    const start = 100 - row*10;
    const end = start - 9;

    if(row % 2 === 0){
      for(let i=start; i>=end; i--) buatCell(i);
    } else {
      for(let i=end; i<=start; i++) buatCell(i);
    }
  }
}

function buatCell(n){
  const c = document.createElement("div");
  c.className = "cell " + ((n%2) ? "odd" : "even");
  c.dataset.num = n;
  c.textContent = n;

  // Tambah icon kartu challenge
  if (challengeTiles.includes(n)) {
    const icon = document.createElement("span");
    icon.textContent = "🎴";
    icon.style.fontSize = "14px";
    icon.style.position = "absolute";
    icon.style.marginTop = "-12px";
    c.appendChild(icon);
  }

  papan.appendChild(c);
}

function getCellCenter(num){
  const cell = document.querySelector(`.cell[data-num='${num}']`);
  const r = cell.getBoundingClientRect();
  const p = papan.getBoundingClientRect();
  return { x: r.left - p.left + 20, y: r.top - p.top + 20 };
}

function gambarUlarTangga(){
  ctx.clearRect(0,0,400,400);
  ctx.lineWidth = 4;

  ctx.strokeStyle = "#22c55e"; // tangga
  for(const a in tangga){
    const A = getCellCenter(a);
    const B = getCellCenter(tangga[a]);
    ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke();
  }

  ctx.strokeStyle = "#ef4444"; // ular
  for(const a in ular){
    const A = getCellCenter(a);
    const B = getCellCenter(ular[a]);
    ctx.beginPath(); ctx.moveTo(A.x,A.y); ctx.lineTo(B.x,B.y); ctx.stroke();
  }
}

function updateUI(){
  posisiList.innerHTML = posisi.map((p,i)=>`P${i+1}: ${p}`).join("<br>");

  document.querySelectorAll('.token').forEach(t=>t.remove());

  posisi.forEach((pos,i)=>{
    const sel = document.querySelector(`.cell[data-num='${pos}']`);
    const tk = document.createElement('div');
    tk.className = 'token';
    tk.style.background = i===0?"#ef4444": i===1?"#10b981": i===2?"#3b82f6":"#a855f7";
    tk.style.marginLeft = (i*6)+"px";
    sel.appendChild(tk);
  });

  giliranEl.textContent = "Pemain " + (giliran+1);
}

function tampilkanChallenge(){
  const txt = document.getElementById("challengeText");
  const popup = document.getElementById("challengePopup");

  txt.textContent = challengeList[Math.floor(Math.random()*challengeList.length)];
  popup.classList.remove("hidden");
}

function tutupChallenge(){
  document.getElementById("challengePopup").classList.add("hidden");
}

mulaiBtn.onclick = ()=>{
  pemain = parseInt(jumlahPemain.value);
  posisi = Array(pemain).fill(1);
  giliran = 0;

  rollBtn.disabled = false;
  tulisLog("Game dimulai dengan "+pemain+" pemain");
  updateUI();
};

rollBtn.onclick = ()=>{
  const d = Math.floor(Math.random()*6)+1;
  diceEl.textContent = d;
  tulisLog(`P${giliran+1} melempar: ${d}`);

  let tujuan = posisi[giliran] + d;
  if(tujuan <= 100) posisi[giliran] = tujuan;

  if(tangga[tujuan]){ posisi[giliran] = tangga[tujuan]; tulisLog(`Naik tangga ke ${posisi[giliran]}`); }
  if(ular[tujuan]){ posisi[giliran] = ular[tujuan]; tulisLog(`Turun ular ke ${posisi[giliran]}`); }

  // cek kartu challenge
  if(challengeTiles.includes(posisi[giliran])){
      tampilkanChallenge();
  }

  updateUI();

  // cek menang
  if(posisi[giliran] === 100){
    alert(`Pemain ${giliran+1} menang!`);
    rollBtn.disabled = true;
    return;
  }

  // next turn
  giliran = (giliran+1) % pemain;
  updateUI();
};

buatPapan();
gambarUlarTangga();
