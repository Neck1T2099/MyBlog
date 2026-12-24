const greeting = document.querySelector('details');
const input = greeting.querySelector('input');
const welcome = document.querySelector('#welcome');

function greet(name) {
    input.value = name;
    welcome.textContent = name ? 'Welcome, ' + name : 'Welcome to my blog';
}

try { greet(localStorage.getItem('username') || ''); } catch {}
greeting.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const name = input.value.trim();
    greet(name);
    try { localStorage.setItem('username', name); } catch {}
    greeting.open = false;
    greeting.querySelector('summary').focus();
});

// Paint at low resolution so the landscape keeps crisp pixel edges.
const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
function landscape() {
    const h = canvas.height = 220;
    const w = canvas.width = Math.round(h * canvas.clientWidth / canvas.clientHeight);
    const moon = Math.floor(w * .746);
    let seed = 49;
    function random() {
        seed = seed * 16807 % 2147483647;
        return seed / 2147483647;
    }
    function box(x,y,width,height,color) {
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(x),Math.floor(y),Math.ceil(width),Math.ceil(height));
    }
    const sky = ctx.createLinearGradient(0,0,0,h);
    ['#100f26','#292052','#68419c','#e387bd','#39245f'].forEach((color,i) => sky.addColorStop(i/4,color));
    box(0,0,w,h,sky);
    const glow = ctx.createRadialGradient(moon,84,15,moon,84,102);
    glow.addColorStop(0,'#ffb3cf99');
    glow.addColorStop(1,'#ff8daa00');
    box(0,0,w,h,glow);
    for(let i=0;i<w*.57;i++) {
        const x=random()*w, y=random()*125;
        box(x,y,1,1,random()>.5?'#ffebff':'#b19bde88');
        if(i%19===0) {
            box(x-1,y,3,1,'#fff2eb');
            box(x,y-2,1,5,'#fff2eb');
        }
    }
    for(const [x,y] of [[moon-61,36],[moon+94,17]]) {
        for(let i=0;i<32;i++) box(x-i,y+i/2,2,1,'rgba(250,220,255,'+i/32+')');
    }
    for(let y=-26;y<=26;y++) {
        const r=Math.round(Math.sqrt(690-y*y));
        box(moon-r,79+y,r*2+1,1,y<6?'#fff5df':'#ffdfce');
    }
    for(let i=0;i<46;i++) {
        const x=random()*w,y=88+random()*57;
        for(let j=0;j<7;j++) box(x+random()*40,y+random()*6,random()*36,1+random()*2,'#ffb9cf35');
    }
    const shore=174;
    function pine(x,y,size,color) {
        box(x,y-size,1,size,color);
        for(let j=2;j<size*.92;j++) {
            const r=Math.floor((j%6+j*.4)*(.22+random()*.32));
            box(x-r,y-size+j,2*r+1,1,color);
        }
    }
    for(let layer=0;layer<4;layer++) {
        const color=['#8650a0','#533580','#342363','#201845'][layer];
        let noise=0;
        for(let x=0;x<w;x++) {
            noise=noise*.93+random()*3-1.5;
            const d=Math.min(1,Math.abs(x-moon)/120);
            const y=shore-29+layer*9-d*(32+14*Math.sin(x/17+layer*4)+9*Math.sin(x/8+layer))+noise;
            box(x,y,1,shore-y,color);
            if(layer>=2 && random()<.45) pine(x,y,random()*layer*3,color);
        }
    }
    box(0,shore,w,h-shore,'#493579');
    for(let y=shore;y<h;y++) {
        const spread=(y-shore)*.66;
        for(let j=0;j<40;j++) box(random()*w,y,random()*30,1,'#21194377');
        for(let j=0;j<6;j++) box(moon+(random()-.5)*(28+spread*3)-6,y,random()*16,1,j===0?'#ffcdba':'#f18cca66');
    }
    const ink='#0d0c19';
    for(let x=0;x<w;x++) {
        const d=Math.abs(x-moon);
        const y=229-Math.min(69,d*.34)+5*Math.sin(x/20);
        box(x,y,1,80,ink);
        if(d>56 && random()<.25) pine(x,y,Math.min(86,(d-50)*.68)*(.25+.75*random()),ink);
    }
}
new ResizeObserver(landscape).observe(canvas);
