console.log('alo')

const main = document.querySelector('main');

const contentWrap = document.querySelector('.content-wrap');

let rockPath = 'img/rocks/';
const pathsArr = [];

for (let i = 1; i <= 16; i++){
    let rock = rockPath + `${i}.png`;
    pathsArr.push(rock);
}

console.log(pathsArr);

pathsArr.forEach((img)=>{
    console.log(img);
    const rockEl = document.createElement('img');
    rockEl.setAttribute('class', 'rock-img');
    rockEl.setAttribute('src', img);
	console.log('alo', rockEl)
	const rockWrap = document.createElement('div');
	rockWrap.setAttribute('class', 'rock-wrap');
	rockWrap.appendChild(rockEl);
    contentWrap.appendChild(rockWrap);
});

//
const rockWraps = document.querySelectorAll('.rock-wrap');

rockWraps.forEach((el, index)=>{
	console.log(el, index)
})

const blowTool = document.querySelector('.puhalica');

function updateBlowTool(event) {
    let x = event.pageX;
    let y = event.pageY;
    blowTool.style.top = y + 'px';
    blowTool.style.left = x + 'px';
    if(x > window.innerWidth/2){
        blowTool.style.transform = 'rotateY(180deg) translateX(50%)';
    } else {
        blowTool.style.transform = 'rotateY(0deg)';
    }
}

const enterBtn = document.getElementById('enter');
const welcomeScreen = document.querySelector('.welcome');

enterBtn.addEventListener('click', ()=>{
	document.body.removeChild(welcomeScreen)
})

// change
document.body.addEventListener("mousemove", updateBlowTool);


///

const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');

//skontati
const dpr = window.devicePixelRatio || 1;



//what to blow with
const blowToolImg = {
  blower: 'img/blower.png',
  leaf:   'img/list_tru.png',      
};


// ako je select=blower, pada lisce, ako je select=leaf, padaju puhalice
const leafs   = ['img/rocks/1.png', 'img/rocks/11.png', 'img/rocks/6.png'];
const blowers = ['img/b1.png', 'img/b2.png', 'img/b3.png', 'img/b4.png'];

const load = srcs => srcs.map(src => Object.assign(new Image(), { src }));

// ako je select=blower, pada lisce, ako je select=leaf, padaju puhalice
const particleImgs = {
  blower: load(leafs),    
  leaf:   load(blowers),  
};

const blowerSwitch = document.getElementById('blower-switch');

let isBlower = true;

// function toggleBlowTool(){
    
//     isBlower = false;
//     console.log('toggled', isBlower);

// }
// //toggle leaves
// blowerSwitch.addEventListener("change", toggleBlowTool);


function resize() {
  canvas.width = innerWidth * dpr;
  canvas.height = innerHeight * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resize();
addEventListener('resize', resize);

function currentSet() {
  return particleImgs[isBlower ? 'blower' : 'leaf'];
}

const toolEl = document.querySelector('.puhalica');   

function applyMode() {
  toolEl.style.backgroundImage = isBlower ? 'var(--blower)' : 'var(--leaf)';
}

blowerSwitch.addEventListener('change', () => {
  isBlower = !blowerSwitch.checked;   
  applyMode();
});

applyMode();

// promijeni u particles i skontaj sta radi

//mozda current set
let test = currentSet();
console.log('tets', test)
const leafImgs = test.map(src => Object.assign(new Image(), { src }));


const leaves = Array.from({ length: 500 }, () => ({
  x: Math.random() * innerWidth,
  y: Math.random() * innerHeight,
  vx: 0, vy: 0,
  rot: Math.random() * Math.PI * 2,
  vrot: 0,
  // bilo od 25 do 150
  size: 20 + Math.random() * 150,
  //img: leafImgs[Math.floor(Math.random() * leafImgs.length)],
  variant: Math.floor(Math.random() * 3),
  mass: 0.6 + Math.random() * 0.8,      // light leaves fly further
  
  flutter: Math.random() * Math.PI * 2, // phase for wobble
}));

const mouse = { x: innerWidth / 2, y: innerHeight / 2, px: 0, py: 0, angle: 0, down: false };

addEventListener('mousemove', e => {
  const dx = e.clientX - mouse.x, dy = e.clientY - mouse.y;

  if (Math.hypot(dx, dy) > 3) mouse.angle = Math.atan2(dy, dx); // blow in movement direction
  mouse.x = e.clientX; mouse.y = e.clientY;
});

addEventListener('mousedown', () => mouse.down = true);

addEventListener('mouseup', () => mouse.down = false);

const RANGE = 300;          // how far the blower reaches
const CONE = Math.PI / 4;   // half-angle of the blow cone

function update() {
  for (const l of leaves) {
    if (mouse.down) {
      const dx = l.x - mouse.x, dy = l.y - mouse.y;
      const dist = Math.hypot(dx, dy);
      if (dist < RANGE) {
        const angleToLeaf = Math.atan2(dy, dx);
        let diff = Math.abs(angleToLeaf - mouse.angle);
        if (diff > Math.PI) diff = Math.PI * 2 - diff;
        if (diff < CONE) {
			//bilo l.mass
          const strength = (1 - dist / RANGE) * 1.8 / l.mass * (isBlower ? 3 : 1);
          l.vx += Math.cos(mouse.angle) * strength + (Math.random() - 0.5) * 0.6;
          l.vy += Math.sin(mouse.angle) * strength + (Math.random() - 0.5) * 0.6;
          l.vrot += (Math.random() - 0.5) * 0.15;
        }
      }
    }
    // integrate
    l.x += l.vx; l.y += l.vy; l.rot += l.vrot;
    l.vx *= 0.96; l.vy *= 0.96; l.vrot *= 0.95; // air drag
  }
}

function draw() {

  ctx.clearRect(0, 0, innerWidth, innerHeight);
  //
  const set = currentSet();


  for (const l of leaves) {
   // if (l.x < -100 || l.x > innerWidth + 100 || l.y < -100 || l.y > innerHeight + 100) continue;
   //
    const img = set[l.variant % set.length];
	if (!img || !img.complete || !img.naturalWidth) continue;

	if (!img.complete) continue;
		ctx.save();
		ctx.translate(l.x, l.y);
		ctx.rotate(l.rot);
		ctx.drawImage(img, -l.size / 2, -l.size / 2, l.size, l.size);
		ctx.restore();
	}
}

(function loop() { update(); draw(); requestAnimationFrame(loop); })();