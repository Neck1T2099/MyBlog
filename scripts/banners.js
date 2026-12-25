// Pixel art in the landscape's 220-row coordinate system. Draw once per palette.
window.drawBanner = function (scene, {detail:ctx, water, width, center, light, random}) {
    const hue = (night, day) => light ? day : night;
    const ink = hue('#120f28','#173744'), shade = hue('#2a2049','#325768');
    const middle = hue('#503363','#53757b'), rim = hue('#b36693','#e4955f');
    const gold = hue('#ffb571','#ffce71'), cream = '#fff1be';
    const red = hue('#be4766','#c14c41'), coral = hue('#fc7c80','#ff9261');
    const rand = n => Math.floor(random()*n);
    ctx.translate(center,0);
    function rect(x,y,w,h,color) {
        ctx.fillStyle=color;
        ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));
    }
    function line(x,y,u,v,color,size=1) {
        const n=Math.max(Math.abs(x-u),Math.abs(y-v),1);
        for(let i=0;i<=n;i++) rect(x+(u-x)*i/n,y+(v-y)*i/n,size,size,color);
    }
    function glow(x,y,r,color) {
        const g=ctx.createRadialGradient(x,y,0,x,y,r);
        g.addColorStop(0,color);
        g.addColorStop(1,'transparent');
        rect(x-r,y-r,2*r,2*r,g);
    }
    function city() {
        const game=scene==='curtu';
        const horizon=game ? 204 : 174;
        const faces=light ? ['#bb9290','#997b77','#5d757b','#335365'] :
            game ? ['#b26880','#764363','#443052','#241c3d'] : ['#9d5aa1','#684384','#422c68','#211b45'];
        if(game) glow(0,125,183,hue('#fc856787','#ffaf5770'));
        function tower(x,y,w,level) {
            const wall=faces[level], shadow=faces[level+1] || ink;
            rect(x,y,w,horizon-y,wall);
            rect(x+w*.69,y,w*.31,horizon-y,shadow);
            rect(x,y,w,1,rim);
            rect(x+2,y-3,w*.38,3,wall);
            if(rand(3)===0) rect(x+w*.35,y-10,1,10,wall);
            for(let j=y+4;j<horizon-2;j+=5) {
                for(let i=x+2;i<x+w-2;i+=4) {
                    if(rand(9)<(light ? 1 : 3)) rect(i,j,2,2,rand(3) ? gold : '#ffd7c3');
                    else if(rand(2)) rect(i,j,2,2,light ? '#d2ded35e' : '#cca6ff33');
                }
            }
        }
        for(let l=0;l<3;l++) {
            for(let x=-center;x<width-center;) {
                const w=10+rand(22);
                const h=14+rand(33)+Math.min(50,Math.abs(x)/3)-l*10;
                tower(x,horizon-Math.max(8,Math.floor(h)),w,l);
                x+=w+rand(5);
            }
        }
        if(game) {
            // Rooftops, water tank, railings and lantern from the intro skyline.
            for(let x=-center;x<width-center;x+=50) tower(x,152+rand(28),50,3);
            for(const x of [-120,125]) {
                rect(x,102,40,47,ink);
                for(let i=3;i<40;i+=5) rect(x+i,103,2,43,shade);
                for(let i=0;i<14;i++) rect(x-3+i*1.6,102-i,46-i*3.2,1,ink);
                for(let i=0;i<3;i++) rect(x-1,104+i*20,42,3,ink);
                for(let i=0;i<2;i++) rect(x+4+i*28,148,4,36,ink);
                line(x+6,150,x+32,176,ink,2);
                line(x+32,150,x+6,176,ink,2);
            }
            for(let x=-center;x<width-center;x+=52) rect(x,160,4,46,ink);
            for(const y of [159,181]) {
                rect(-center,y,width,5,ink);
                rect(-center,y,width,1,rim);
            }
            rect(-center,201,width,20,ink);
            const x=width<450 ? 70 : 83;
            rect(x-4,86,8,124,ink);
            rect(x-2,91,2,107,middle);
            rect(x-16,56,33,38,ink);
            rect(x-12,59,25,29,gold);
            rect(x-10,60,17,26,cream);
            rect(x+6,59,3,29,shade);
            for(let i=0;i<20;i++) rect(x-21+i,55-i,43-i*2,2,ink);
            rect(x-2,31,5,8,ink);
            glow(x,74,60,'#ffb04a7d');
            return;
        }
        // De Rotterdam and the inclined pylon of the Erasmusbrug.
        for(const [x,y,w] of [[-120,76,23],[-94,69,19],[-72,84,20]]) {
            tower(x,y,w,2);
            tower(x+4,112,w,2);
            for(let i=y+2;i<112;i+=3) rect(x,i,w,1,'#eed0ea52');
        }
        const p=width<320 ? 60 : 83;
        const cable=hue('#edb8e3','#fff2ce');
        for(let i=0;i<13;i++) line(p-9+i*2,43+i*6,p-124+i*12,150,cable);
        for(let i=0;i<3;i++) line(p-10+i,39,p+60+i*6,151,cable);
        line(p-10,38,p+19,124,shade,5);
        line(p+19,124,p+9,171,shade,6);
        line(p-10,38,p+19,124,cream,3);
        line(p+19,124,p+9,171,cream,3);
        rect(p-10,36,3,3,coral);
        rect(-center,150,width,6,ink);
        rect(-center,150,width,2,cable);
        for(let x=p-198;x<width-center;x+=52) rect(x,156,6,18,ink);
        for(let x=p-200;x<width-center;x+=15) {
            rect(x,143,1,7,shade);
            rect(x-1,143,3,1,cream);
            glow(x,143,7,'#ffb06b75');
        }
        rect(-center,171,width,3,ink);
        for(let i=0;i<32;i++) {
            const x=rand(width);
            water.fillStyle=rand(2) ? '#fdba8477' : '#fff3de90';
            for(let j=0;j<10;j++) water.fillRect(x+rand(5),174+rand(28),2+rand(6),1);
        }
    }

    function journal() {
        // Window frame and a desk lit by the last light over the hills.
        for(const x of [-100,155]) {
            rect(x,0,10,177,ink);
            rect(x+1,0,2,166,middle);
            rect(x-1,0,1,160,rim);
        }
        rect(-center,159,width,9,ink);
        rect(-center,161,width,3,middle);
        rect(-center,168,width,52,hue('#4b2845','#87584b'));
        for(let i=0;i<190;i++) rect(rand(width)-center,168+rand(49),rand(52),1,rand(2)?'#ffb86b24':'#1f10283d');
        for(let i=0;i<3;i++) {
            const x=81+rand(10), y=158-i*13;
            rect(x,y,64,14,ink);
            rect(x+2,y+2,61,10,[red,middle,'#358785'][i]);
            rect(x+4,y+4,48,6,'#ffd9a1');
            rect(x+5,y+7,44,1,'#c18379');
            rect(x+55,y+2,2,9,gold);
        }
        // Glazed mug with a small heart and strands of steam.
        rect(-56,140,21,21,ink);
        rect(-52,145,14,11,rim);
        rect(-50,146,11,8,shade);
        rect(-45,133,35,38,ink);
        rect(-43,136,31,32,red);
        rect(-39,139,26,25,coral);
        rect(-42,134,29,3,cream);
        rect(-41,134,27,2,'#633447');
        for(let i=0;i<5;i++) rect(-31+i,150+i,10-i*2,2,cream);
        rect(-31,148,4,2,cream);
        rect(-25,148,4,2,cream);
        // Pages fan outward from a curved spine.
        for(let j=0;j<31;j++) {
            const w=46+Math.floor(j*.45);
            const y=159+j;
            for(const s of [-1,1]) {
                const x=36+(s===1 ? 0 : -w);
                rect(x-3,y+1,w+6,9,ink);
                rect(x-1,y,w+2,7,'#c8796a');
                rect(x,y,w,5,'#ffcc91');
                rect(x,y,w,2,cream);
            }
        }
        for(let i=0;i<6;i++) {
            rect(-6-i*2,163+4*i,28+rand(9),1,'#bd8e83');
            rect(43,163+4*i,13+rand(24),1,'#bd8e83');
        }
        line(36,159,36,190,'#b27b6e',2);
        line(37,189,42,203,red,4);
        line(64,182,91,153,ink,5);
        line(66,182,93,154,gold,2);
        line(65,185,61,190,ink,2);
        glow(26,164,92,'#ffb75a31');
    }

    function projects() {
        function island(x,y,w) {
            for(let j=0;j<w;j++) {
                const depth=(1-Math.abs(2*j/w-1))*.42*w+9+rand(7);
                rect(x+j,y,1,depth,ink);
                rect(x+j,y,1,depth*.72,shade);
                rect(x+j,y,1,9+rand(6),middle);
                rect(x+j,y,1,4+rand(4),hue('#397583','#46806a'));
                rect(x+j,y,1,2+rand(2),'#87d6a5');
                if(rand(7)===0) rect(x+j,y-3,1,4,'#a8e8a9');
            }
            for(let j=0;j<w/5;j++) rect(x+rand(w-4),y+9+rand(8),3,2,rim);
        }
        island(-99,136,60);
        island(1,124,45);
        island(79,106,81);
        const x=111;
        rect(x,40,4,67,ink);
        rect(x,41,2,64,cream);
        rect(x-2,36,7,6,gold);
        for(let i=0;i<41;i++) {
            const wave=3*Math.sin(i/7);
            rect(x+4+i,47+wave,1,23,red);
            rect(x+4+i,47+wave,1,16,coral);
        }
        for(let i=0;i<5;i++) rect(x+17+i,56+i,11-2*i,3,cream);
        rect(x+17,54,4,3,cream);
        rect(x+24,54,4,3,cream);
        for(const [u,v] of [[-32,114],[-8,104],[18,96],[44,91],[69,89]]) {
            glow(u,v,17,'#ffcc564d');
            rect(u-5,v-6,11,13,'#9b4a3c');
            rect(u-4,v-7,9,14,'#ffb530');
            rect(u-3,v-6,6,12,'#ffdf68');
            rect(u-2,v-5,2,8,cream);
            rect(u+1,v-4,1,8,'#dc7a3d');
        }
    }

    function contacts() {
        const x=width<370 ? 48 : 75;
        // Airmail trail behind a folded paper plane.
        for(let i=0;i<128;i++) {
            const t=i/127;
            if(i%11<6) rect(-69+i,128-15*Math.sin(t*7)-60*t**5,2,2,'#fff6dcc9');
        }
        for(let i=0;i<40;i++) {
            rect(94-i,26+i*.46,1,i*.22+1,cream);
            rect(94-i,26+i*.68,1,i*.25+1,'#d7b6dc');
        }
        line(94,26,70,62,cream,2);
        line(70,62,67,45,'#ebc8d8',2);
        rect(x+22,125,14,86,ink);
        rect(x+24,135,6,61,'#905065');
        rect(x-9,136,84,7,shade);
        for(let i=0;i<90;i++) {
            const rise=Math.floor(Math.sqrt(380-Math.max(0,19-i,i-70)**2));
            rect(x+i,94-rise,1,43+rise,ink);
            if(i<87) {
                rect(x+i,97-rise,1,37+rise,red);
                rect(x+i,97-rise,1,5,coral);
                rect(x+i,128,1,6,'#822d51');
            }
        }
        for(let i=0;i<39;i++) {
            const rise=Math.floor(Math.sqrt(380-(i-19)**2));
            rect(x+i,94-rise,1,42+rise,ink);
            if(i>2&&i<36) rect(x+i,98-rise,1,35+rise,shade);
        }
        rect(x+54,60,5,53,ink);
        rect(x+55,61,3,47,cream);
        rect(x+54,58,22,12,coral);
        rect(x+55,59,20,3,gold);
        rect(x+52,107,9,9,ink);
        rect(x+54,109,5,5,gold);
        rect(x-12,107,44,30,ink);
        rect(x-10,109,40,26,'#ffdeaf');
        line(x-10,134,x+9,117,'#de998a',2);
        line(x+28,134,x+10,117,'#de998a',2);
        for(let i=0;i<16;i++) rect(x-10+i*1.25,109+i,40-2.5*i,1,cream);
        line(x-10,109,x+10,124,rim,2);
        line(x+10,124,x+29,109,rim,2);
        rect(x+7,120,8,7,red);
        for(let i=0;i<130;i++) {
            const u=x-42+rand(136), v=168+rand(40);
            line(u,207,u+rand(7)-3,v,rand(2)?ink:shade,2);
            if(rand(5)===0) rect(u,v,3,3,rand(2)?gold:coral);
        }
    }
    ({rotterdam:city,curtu:city,blog:journal,projects,contacts})[scene]();
};

// Small highlights share the sky's animation clock and reduced-motion behavior.
window.drawBannerHighlights = function (scene, ctx, center, t) {
    ctx.save();
    ctx.translate(center,0);
    ctx.fillStyle='#fff6d7';
    if (scene==='blog') {
        for(let i=0;i<2;i++) for(let j=0;j<21;j++) {
            const drift=Math.sin(j*.32+i-t*1.6)*2.1;
            ctx.globalAlpha=.5*(1-j/21);
            ctx.fillRect(-32+i*8+Math.round(drift),129-j,2,1);
        }
    } else if (scene==='projects') {
        for (const [i,y] of [114,104,96,91,89].entries()) {
            const x=-29+25*i;
            ctx.globalAlpha=Math.max(0,Math.sin(t*1.5-i*.84))**12;
            ctx.fillRect(x-2,y-6,5,1);
            ctx.fillRect(x,y-9,1,7);
        }
    } else if (scene==='rotterdam') {
        const x=Math.floor(t*13)%(ctx.canvas.width+12)-center-6;
        ctx.globalAlpha=.88;
        ctx.fillRect(x,148,4,2);
        ctx.fillStyle='#ff9979';
        ctx.fillRect(-x,149,3,1);
    }
    ctx.restore();
};
