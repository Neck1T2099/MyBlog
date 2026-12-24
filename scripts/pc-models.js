// Small, self-contained product models. Dimensions are relative to each part.
// The labelled side of each component faces +Z. No device data is collected here.
window.createPartsViewer = function (canvas, source) {
    const T = window.THREE;
    const renderer = new T.WebGLRenderer({ canvas, alpha:true, antialias:true, preserveDrawingBuffer:true });
    const scene = new T.Scene();
    const camera = new T.OrthographicCamera(-1, 1, 1, -1, .1, 100);
    camera.position.z = 30;
    scene.add(new T.HemisphereLight(0xfffaff, 0xaaaaff, 1.65));
    function light(color, power, x,y,z) {
        const lamp = new T.DirectionalLight(color, power);
        lamp.position.set(x,y,z);
        scene.add(lamp);
    }
    light(0xfff9ed, 2.15, -4,6,6);
    light(0xa6cfff, 1.75, 4,-1,2);
    light(0xc29aff, 3.2, 1,4,-4);

    const dark = 0x151821, steel = 0x78818b, silver = 0xc3c9cf, white = 0xe7ebef;
    const gold = 0xeeb55a, black = 0x080a10, grey = 0x393e47;
    const materials = new Map();
    const model = new T.Group();
    scene.add(model);
    let parent, width, height, radius, pose, localBounds;
    function material(color) {
        if (color.isMaterial) return color;
        if (!materials.has(color)) {
            materials.set(color, new T.MeshPhongMaterial({color, specular:0x303038, shininess:38}));
        }
        return materials.get(color);
    }
    function add(geometry,color,x,y,z) {
        const mesh = new T.Mesh(geometry,material(color));
        mesh.position.set(x,y,z);
        parent.add(mesh);
        return mesh;
    }
    function box(x,y,z,w,h,d,color,bevel=0) {
        if (!bevel) return add(new T.BoxGeometry(w,h,d),color,x,y,z);
        const a = w/2, b = h/2, r = bevel;
        const path = new T.Shape();
        path.moveTo(-a+r,-b);
        for (const [px,py] of [[a-r,-b],[a,-b+r],[a,b-r],[a-r,b],[-a+r,b],[-a,b-r],[-a,-b+r]]) path.lineTo(px,py);
        path.closePath();
        const edge = Math.min(d/5,r/4);
        return add(new T.ExtrudeGeometry(path,{depth:d-2*edge,bevelSegments:2,
            bevelThickness:edge, bevelSize:edge, steps:1}),color,x,y,z-d/2+edge);
    }
    function disk(x,y,z,r,d,color,segments=40) {
        const mesh = add(new T.CylinderGeometry(r,r,d,segments),color,x,y,z);
        mesh.rotation.x=Math.PI/2;
        return mesh;
    }
    function ring(x,y,z,r,line,color) {
        return add(new T.TorusGeometry(r,line,8,64),color,x,y,z);
    }
    function group(x,y,z,build) {
        const outer = parent;
        parent = new T.Group();
        outer.add(parent);
        parent.position.set(x,y,z);
        build();
        const finished = parent;
        parent = outer;
        return finished;
    }
    function print(x,y,z,w,h,paint) {
        const sheet=document.createElement('canvas');
        sheet.width=768;
        sheet.height=Math.max(32,Math.round(768*h/w));
        const ctx=sheet.getContext('2d');
        ctx.scale(7.68,7.68);
        paint(ctx,100*h/w);
        const map = new T.CanvasTexture(sheet);
        map.colorSpace=T.SRGBColorSpace;
        map.anisotropy=4;
        const ink=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,alphaTest:.02});
        return add(new T.PlaneGeometry(w,h),ink,x,y,z);
    }
    function label(text,x,y,z,w,h,color='#eef1fa',font='bold') {
        return print(x,y,z,w,h,(ctx,H)=>{
            ctx.fillStyle=color;
            ctx.font=font+' '+H+'px Arial';
            ctx.textAlign='center';
            ctx.textBaseline='middle';
            ctx.fillText(text,50,H*.55,98);
        });
    }
    function rgb(x,y,z,w,h) {
        return print(x,y,z,w,h,(ctx,H)=>{
            const gradient=ctx.createLinearGradient(0,0,100,0);
            ['#62e7ff','#b3acff','#ff6bd9','#ffe491','#78f7e2'].forEach((color,i)=>gradient.addColorStop(i/4,color));
            ctx.fillStyle=gradient;
            ctx.fillRect(0,0,100,H);
        });
    }
    function contacts(x,y,z,n,pitch,h) {
        for(let i=0;i<n;i++) box(x+i*pitch,y,z,pitch*.68,h,.014,gold);
    }
    // The source photos were inspected on a 400 x 400 reference grid.
    // UVs sample the unmodified files. A four-corner mapping straightens
    // oblique panels, while cylinders use their own circular UVs.
    let textures = {};
    function skin(key, rect, x,y,z,w,h, round=false) {
        const geometry = round ? new T.CircleGeometry(w/2,80) : new T.PlaneGeometry(w,h,24,16);
        const uv = geometry.attributes.uv;
        const [l,t,r,b] = rect;
        const quad = rect.length === 4 ? [l,t, r,t, r,b, l,b] : rect;
        for (let i=0; i<uv.count; i++) {
            const u=uv.getX(i), v=uv.getY(i);
            const mix = k => ((1-u)*quad[k]+u*quad[k+2])*v + ((1-u)*quad[k+6]+u*quad[k+4])*(1-v);
            uv.setXY(i, mix(0)/400, 1-mix(1)/400);
        }
        const ink=new T.MeshBasicMaterial({map:textures[key],alphaTest:.45});
        return add(geometry, ink, x,y,z);
    }
    function cpu() {
        box(0,0,0,3.54,4.42,.15,0x075065,.06);
        skin('cpu',[4,3,396,396],0,0,.079,3.55,4.44);
        box(0,0,.138,2.88,3.95,.115,silver,.16);
        box(0,0,.138,3.42,1.58,.116,silver,.13);
        skin('cpu',[39,17,362,373],0,.05,.20,2.92,4.0);
        for (const side of [-1,1]) {
            skin('cpu',side<0?[9,145,39,247]:[362,145,391,247],side*1.59,.01,.201,.27,1.16);
        }
        print(0,0,-.08,3.42,4.32,(ctx,H)=>{
            ctx.fillStyle='#ffcb6e';
            for(let i=0;i<40;i++) for(let j=0;j<52;j++)
                if(i<10||i>=30||j<12||j>=40) ctx.fillRect(i*2.5,j*H/52,1.86,1.94);
        }).rotation.y=Math.PI;
        for(let x=-.6;x<=.6;x+=.23) for(let y=-1;y<1;y+=.22) box(x,y,-.11,.15,.1,.06,steel);
    }
    function gpu() {
        box(0,0,0,6.6,2.41,.84,grey,.1);
        for(let i=0;i<80;i++) box(-3.17+i*.081,0,0,.034,2.54,.87,steel);
        box(0,0,-.52,6.76,2.55,.14,silver,.15);
        box(0,0,.52,6.76,2.54,.21,white,.1);
        box(-3.42,-.22,-.07,.064,3.19,1.03,steel);
        box(-1.46,-1.4,-.48,1.86,.36,.06,dark);
        contacts(-2.34,-1.48,-.44,42,.043,.15);
        skin('gpu',[32,122,381,265],0,.04,.635,6.9,2.83);
        skin('back',[35,130,378,274],0,-.036,-.606,6.86,2.88).rotation.y=Math.PI;
        skin('io',[144,98,229,340],-3.46,-.22,-.07,1.11,3.21).rotation.y=-Math.PI/2;
        for (const u of [93,206,318]) {
            const x=(u-206.5)*.01977;
            disk(x,-.02,.656,1.045,.04,steel);
            skin('gpu',[u-53,144,u+53,250],x,-.02,.68,2.10,2.10,true);
            disk(x,-.02,.715,.33,.07,silver);
            skin('gpu',[u-16,181,u+16,213],x,-.02,.754,.65,.65,true);
        }
        for(const x of [-1.08,1.06]) for(const s of [-1,1])
            box(x,.88*s,.641,.24,.31,.033,white,.06).rotation.z=.74;
        box(.45,1.31,.16,4.95,.07,.76,white);
        label('GEFORCE RTX',.5,1.354,.14,3.35,.43,'#262939').rotation.x=-Math.PI/2;
        for(let i=0;i<6;i++) box(-2.99+i*.138,1.3,-.05,.069,.07,.64,grey);
        rgb(2.55,1.356,.22,.71,.12).rotation.x=-Math.PI/2;
    }
    function cooler() {
        group(-1,.52,0,()=>{
            box(0,0,0,5.55,2.34,.65,silver,.09);
            box(0,0,.49,5.52,2.36,.41,white,.05);
            skin('cooler',[8,95,287,217],0,0,.707,5.58,2.44);
            for(const x of [-1.29,1.15]) {
                disk(x,-.06,.723,1.15,.03,silver);
                const u=x<0?83:205;
                skin('cooler',[u-58,103,u+58,217],x,-.06,.75,2.30,2.30,true);
                disk(x,-.06,.80,.35,.1,white);
                skin('cooler',[u-17,143,u+17,177],x,-.06,.853,.677,.677,true);
            }
            for(let i=0;i<45;i++)box(i*.115-2.53,0,-.346,.045,2.12,.06,steel);
        });
        for (const d of [0,1]) {
            const y=1.03-d*1.13;
            const path=new T.CatmullRomCurve3([
                [1.57,y,.52],[2.13,y-.24,.88],[2.93+d*.73,-.84-d*.18,1.06],
                [2.44+d*.68,-2.02,.89],[1.22,-2.53-d*.18,1.21],[.3+d*.34,-2.43,1.24]
            ].map(p=>new T.Vector3(...p)));
            add(new T.TubeGeometry(path,52,.135,12),white,0,0,0);
            disk(1.57,y,.52,.2,.39,silver);
        }
        group(.47,-1.33,1.2,()=>{
            box(0,0,0,2.01,1.84,1.1,white,.08);
            skin('cooler',[142,182,242,196,228,289,129,273],0,0,.558,2,1.85);
            for(let side of [-1,1]) for(let i=0;i<13;i++)
                box(1.014*side,0,-.44+i*.071,.02,1.48,.03,0x8e97a0);
            disk(0,0,-.6,.79,.11,0xd18c60);
        }).rotation.z=-.135;
    }
    function ram() {
        for(let i=0;i<4;i++) group((i-1.5)*.24,i*.12,-i*.69,()=>{
            box(0,0,0,5.9,1.53,.26,dark,.09);
            skin('ram',[63,203,398,78,387,229,77,386],0,0,.139,5.92,1.56);
            box(0,.82,0,5.72,.24,.21,white,.08);
            rgb(0,.82,.111,5.64,.218);
            rgb(0,.947,0,5.66,.196).rotation.x=-Math.PI/2;
            box(0,-.87,0,5.7,.21,.08,dark);
            contacts(-2.8,-.88,.05,47,.058,.158);
            contacts(.06,-.88,.05,48,.058,.158);
            label('CORSAIR',0,0,-.143,1.72,.28).rotation.y=Math.PI;
        });
    }
    function board() {
        box(0,0,0,4.88,6.1,.1,0x1b2025,.035);
        const X = u => (u-198.5)*4.88/207;
        const Y = v => (205.5-v)*6.1/351;
        function feature(l,t,r,b,h,color=grey) {
            const x=X((l+r)/2), y=Y((t+b)/2), w=X(r)-X(l), d=Y(t)-Y(b);
            if(h) box(x,y,.05+h/2,w,d,h,color,.018);
            skin('board',[l,t,r,b],x,y,.054+h,w,d);
        }
        feature(95,30,302,381,0);
        feature(87,31,166,200,.78);
        feature(166,40,248,69,.49);
        feature(189,87,232,174,.19,silver);
        feature(98,205,246,230,.22);
        feature(185,250,295,295,.29,dark);
        feature(118,322,297,350,.27);
        for(let i=0;i<4;i++)feature(251+i*8,49,258+i*8,207,.26,black);
        for(const [x,y,w] of [[131,234,91],[132,310,88],[131,356,89],[292,94,10]]) {
            feature(x,y,x+w,y+(w===10?68:13),.24);
        }
        for(let i=0;i<10;i++) disk(X(173),Y(81+i*11),.14,.067,.19,steel);
        for(let i=0;i<6;i++)box(-2.65,-.12+i*.54,.39,.09,.38,.35,steel);
        for(let i=0;i<38;i++) {
            const x=Math.sin(87*i)*2, y=Math.cos(37*i)*2.6;
            box(x,y,-.06,.026,.64,.01,0x55585e);
            disk(x,y,-.067,.044,.02,silver);
        }
        box(-.22,1.34,-.13,1.18,1.45,.12,grey,.1);
    }
    function nvme() {
        box(-.14,0,0,6.03,1.73,.115,dark,.045);
        box(.02,0,.06,6.29,1.64,.03,dark);
        skin('nvme',[10,39,390,368],0,0,.082,6.4,1.76);
        box(-.16,0,.133,5.20,1.15,.095,black);
        skin('nvme',[35,90,344,309],-.16,0,.186,5.2,1.16);
        ring(-3.18,0,.1,.15,.03,gold);
        label('SAMSUNG   990 PRO',0,0,-.065,3.72,.4).rotation.y=Math.PI;
    }
    function sata() {
        box(0,0,0,5.5,3.83,.41,grey,.1);
        skin('sata',[5,4,397,396],0,0,.214,5.48,3.81);
        for(const side of [-.92,.58]){
            box(-2.77,side,-.07,.15,1.36,.2,black);
            for(let i=0;i<12;i++) box(-2.856,side-.55+i*.1,-.065,.024,.044,.09,gold);
        }
        box(0,0,-.22,4.3,2.68,.03,silver);
        label('A400   480GB',0,.37,-.24,3.44,.55,'#1c1c25').rotation.y=Math.PI;
        for(let i=0;i<33;i++) box(-1.55+.095*i,-.37,-.246,.02+i%3*.02,.54,.01,dark);
    }
    function hdd() {
        box(0,0,0,3.9,5.6,.93,dark,.19);
        box(0,0,.46,3.84,5.49,.16,silver,.17);
        skin('hdd',[7,4,390,392],0,0,.548,3.84,5.49);
        box(0,-1.44,-.48,3.42,2.21,.12,0x165552);
        box(.57,-1.3,-.56,.91,.89,.1,dark);
        disk(0,.8,-.52,.72,.16,grey);
        contacts(-1.46,-2.63,-.55,24,.098,.145);
    }
    function psu() {
        // ROG-THOR-1200P2-GAMING, 190 × 150 × 86 mm. The OLED faces +Z.
        const w=5.7, d=4.5, h=2.58;
        box(0,0,0,w,h,d,0x212126,.01);
        skin('thor-display',[63,133,348,264],0,0,2.255,w,h);
        skin('thor-back',[292,153,51,100,116,65,346,114],0,0,-2.255,w,h).rotation.y=Math.PI;
        skin('thor-base',[89,59,325,357],0,-1.295,0,d,w).rotation.set(Math.PI/2,0,Math.PI/2);

        // Raise the diagonal grille bars above the photographed fan.
        group(0,1.295,0,()=>{
            skin('thor-grille',[66,110,332,319],0,0,0,w,d);
            for(let i=-1;i<=13;i++) {
                const x=67.4+22.64*i;
                const edge=(u,top)=>{
                    const v=top ? Math.max(110,210+(u-332)/1.242) : Math.min(319,210+(u-66)/1.242);
                    return [u-1.242*(v-210),v];
                };
                const path=new T.Shape();
                const points=[edge(x,true),edge(x+8.8,true),edge(x+8.8,false),edge(x,false)];
                for(const [j,[u,v]] of points.entries()) {
                    const X=((u-66)/266-.5)*w, Y=(.5-(v-110)/209)*d;
                    if(j===0) path.moveTo(X,Y);
                    else path.lineTo(X,Y);
                }
                path.closePath();
                const bar=new T.ExtrudeGeometry(path,{depth:.031,bevelEnabled:false});
                const {position,uv}=bar.attributes;
                for(let j=0;j<position.count;j++) {
                    uv.setXY(j,(199+266*position.getX(j)/w)/400,(185.5+209*position.getY(j)/d)/400);
                }
                add(bar,new T.MeshBasicMaterial({map:textures['thor-grille']}),0,0,0);
            }
        }).rotation.x=-Math.PI/2;

        function endPanel(key,side,l,t,r,b,details) {
            group(side*2.855,0,0,()=>{
                skin(key,[l,t,r,b],0,0,0,d,h);
                for(const [u,v,a,bottom] of details) {
                    const x=((u+a-2*l)/(2*(r-l))-.5)*d;
                    const y=(.5-(v+bottom-2*t)/(2*(b-t)))*h;
                    const width=(a-u)*d/(r-l),height=(bottom-v)*h/(b-t);
                    box(x,y,.026,width,height,.052,black);
                    skin(key,[u,v,a,bottom],x,y,.054,width,height);
                }
            }).rotation.y=side*Math.PI/2;
        }
        const ports=[];
        for(const y of [154,193,232]) {
            for(const x of [83,130,177]) ports.push([x,y,x+(x===177&&y===232?48:39),y+23]);
            if(y<232) for(const x of [233,263,293]) ports.push([x,y,x+29,y+23]);
        }
        ports.push([236,232,320,255]);
        endPanel('thor-ports',1,50,118,355,292,ports);
        endPanel('thor-inlet',-1,49,124,347,293,[[192,184,220,211],[234,186,263,227],[268,182,331,230]]);
    }
    const parts = {
        cpu:[cpu,-.45,.42,.25], cooler:[cooler,.19,-.36,.13],
        ram:[ram,.61,-.48,.08], gpu:[gpu,.38,-.46,.09],
        board:[board,-.17,-.28,.08], nvme:[nvme,-.52,-.4,.21],
        sata:[sata,-.54,.38,.16], hdd:[hdd,-.55,.31,-.42],
        psu:[psu,.36,-.5,0]
    };

    function clear() {
        const disposable = new Set();
        model.traverse(mesh=>{
            if (!mesh.isMesh) return;
            disposable.add(mesh.geometry);
            disposable.add(mesh.material);
            if (mesh.material.map) disposable.add(mesh.material.map);
        });
        disposable.forEach(item=>item.dispose());
        model.clear();
        materials.clear();
    }
    const loader = new T.TextureLoader();
    async function load(id, current = () => true) {
        const keys = id === 'psu' ? ['thor-display','thor-back','thor-ports','thor-inlet','thor-base','thor-grille']
            : id === 'gpu' ? ['gpu','back','io'] : [id];
        const images = await Promise.all(keys.map(async key => {
            const ext = key.startsWith('thor-') ? '.webp' : ['cpu','hdd','sata'].includes(key) ? '.jpeg' : '.png';
            const texture = await loader.loadAsync(source(key+ext));
            texture.colorSpace = T.SRGBColorSpace;
            texture.anisotropy = 4;
            return [key,texture];
        }));
        if (!current()) {
            images.forEach(([,texture]) => texture.dispose());
            return;
        }
        textures = Object.fromEntries(images);
        clear();
        model.rotation.set(0,0,0);
        const [build,...angles]=parts[id];
        pose=angles;
        parent = new T.Group();
        model.add(parent);
        build();
        const bounds = new T.Box3().setFromObject(parent);
        parent.position.sub(bounds.getCenter(new T.Vector3()));
        localBounds=bounds.translate(parent.position);
        radius=bounds.getBoundingSphere(new T.Sphere()).radius;
    }
    function draw(w,h,yaw=0,pitch=0,zoom=1,thumbnail=false) {
        if(width!==w || height!==h) {
            renderer.setSize(w,h,false);
            width=w; height=h;
        }
        model.rotation.set(pose[0]+pitch,pose[1]+yaw,pose[2],'XYZ');
        const aspect=w/h;
        // Frame long parts more closely, keeping their corners visible during rotation.
        model.updateMatrix();
        const extent=localBounds.clone().applyMatrix4(model.matrix).max;
        let half=Math.max(radius*.74/Math.min(1,aspect), extent.y*1.08, extent.x*1.08/aspect);
        camera.position.set(0,0,30);
        if(thumbnail){
            const bounds = new T.Box3().setFromObject(model,true);
            const size = bounds.getSize(new T.Vector3());
            const center = bounds.getCenter(new T.Vector3());
            camera.position.set(center.x,center.y,30);
            half=Math.max(size.y,size.x/aspect)*.54;
        }
        half/=zoom;
        Object.assign(camera,{top:half,bottom:-half,left:-half*aspect,right:half*aspect});
        camera.updateProjectionMatrix();
        renderer.render(scene,camera);
    }
    return {load,draw,clear};
};
