/* Trackside structures are instanced in a rolling 400 m window. Each
   location is sampled on the same world spline as the asphalt. */
window.ATRScene=function({Box,Mesh,Group,Instances,Standard,Basic,Color,texture,plane,merge,point}){
  const world=new Group(), dummy=new Group(), color=new Color(), box=new Box(1,1,1);
  const solids=new Instances(box,new Standard({roughness:.68,metalness:.22}),3400);
  const lights=new Instances(box,new Basic({toneMapped:false}),1600);
  for(const mesh of [solids,lights]){
    mesh.count=0;mesh.frustumCulled=false;world.add(mesh);
  }
  // Baked shop windows on shared, instanced geometry along the pavement.
  function shop(name,tone,industrial){
    const art=texture(512,256,(c,w,h)=>{
      c.fillStyle='#131b29';c.fillRect(0,0,w,h);
      c.fillStyle=tone;c.fillRect(0,5,w,6);c.fillRect(0,66,w,3);
      c.textAlign='center';c.font='900 41px sans-serif';c.fillStyle='#f0f3fb';c.fillText(name,256,53,394);
      for(let j=0;j<6;j++){
        let x=j*84+7;
        c.fillStyle=industrial?'#34506c':'#8e6957';c.fillRect(x,76,78,164);
        c.fillStyle=industrial?'#99d1ed':'#ffdcac';c.fillRect(x+2,78,74,11);
        c.fillStyle='#101c29';c.fillRect(x,105,78,5);
        for(let y=0;y<4;y++){
          c.fillStyle=industrial?'#202e40':'#493935';c.fillRect(x,139+y*27,78,5);
          for(let k=0;k<6;k++){
            const ht=6+(j*29+y*21+k*97)%15;
            c.fillStyle=['#2e3c50','#909594','#b47542','#4e5961'][(j+k+y)%4];
            c.fillRect(x+3+k*12,139+y*27-ht,9,ht);
          }
        }
        c.fillStyle='#a5c6e134';c.fillRect(x+11,77,10,159);
        c.fillStyle='#dfeeff21';c.fillRect(x+22,77,16,159);
      }
    });
    const m=new Instances(new plane(1,1),new Basic({map:art,side:2}),100);
    m.count=0;m.frustumCulled=false;world.add(m);return m;
  }
  const shops=[shop('NORTHLINE','#75ccff',true),shop('APEX  MOTOR','#ff722b',false),shop('MARKET  24','#ffe6ad',false),shop('RUSH   //   GT','#4fffee',true)];
  function placeShop(s,dir,index){
    const mesh=shops[index],q=point(s,dir*9.32);
    dummy.position.set(q.x,2.24,q.z);dummy.rotation.set(0,-q.h-dir*Math.PI/2,0);
    dummy.scale.set(8.65,4.25,1);dummy.updateMatrix();
    mesh.setMatrixAt(mesh.count++,dummy.matrix);
  }
  // The coat receives a parallax-corrected reflection of the side of the
  // street. Reproject each shading ray in road space, including the roof lights.
  const windows=texture(2048,1536,(ctx,w,h)=>{
    const art=window.UG_ART?.tower;
    ctx.fillStyle='#141c28';ctx.fillRect(0,0,w,h);
    if(art?.naturalWidth)ctx.drawImage(art,0,0,w,h);
    else if(art)art.addEventListener('load',()=>{ctx.drawImage(art,0,0,w,h);windows.needsUpdate=true;},{once:true});
  });
  const panes=Array.from({length:4},(_,i)=>{
    const geometry=new plane(1,1),uv=geometry.attributes.uv;
    for(let v=0;v<uv.count;v++)uv.setXY(v,(i+.003+.994*uv.getX(v))*.25,.132+uv.getY(v)*.867);
    const m=new Instances(geometry,new Basic({map:windows,color:0xe5eaf6,side:2}),100);
    m.count=0;m.frustumCulled=false;world.add(m);return m;
  });
  function tower(t,z,dir,idx){
    const height=Math.min(49,11+Math.floor((.5+.5*Math.sin(z*.213+dir))*32*t.hf));
    const depth=12.5+(z%30===10?2.5:0);
    block(solids,z+5,dir*(depth+4.4),height/2+4.7,8.66,height,9.78,0x151e2a);
    const m=panes[idx],place=(d,side,w,yaw)=>{
      const p=point(d,side);dummy.position.set(p.x,4.7+height/2,p.z);
      dummy.rotation.set(0,-p.h+yaw,0);dummy.scale.set(w,height,1);dummy.updateMatrix();
      m.setMatrixAt(m.count++,dummy.matrix);
    };
    place(z+5,dir*depth,9.76,-dir*Math.PI/2);
    place(z+.03,dir*(depth+4.4),8.62,0);
    block(lights,z+5,dir*(depth+4.4),height+4.74,8.92,.085,9.88,idx%2?0xffab74:0x80bbec,1.3);
    for(let x=0;x<3;x++)block(solids,z+1+x*3.8,dir*(depth-.04),height/2+4.7,.22,height,.117,0x273644);
  }
  function clearcoat(r,t,s,state){
    const mat=r.body?.material;
    if(!mat||r.kind!=='gt')return;
    if(!mat.roadCoat){
      const prev=mat.onBeforeCompile,fx=mat.roadCoat={value:{x:0,y:0,z:0,w:0}};
      mat.customProgramCacheKey=()=> 'rush-gt-coat-v4';
      mat.onBeforeCompile=(shader,renderer)=>{
        prev.call(mat,shader,renderer);
        shader.uniforms.ugFacade={value:windows};shader.uniforms.ugOrigin=fx;
        shader.fragmentShader='uniform sampler2D ugFacade; uniform vec4 ugOrigin;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(ugOrigin.w>.001){
          vec3 viewRay=normalize(vViewPosition);
          vec3 wr=inverseTransformDirection(reflect(-viewRay,normal),viewMatrix);
          vec2 h=vec2(cos(ugOrigin.z),sin(ugOrigin.z));
          vec3 ray=vec3(dot(wr.xz,h),wr.y,dot(wr.xz,vec2(h.y,-h.x)));
          float edge=1.0-smoothstep(.04,.95,dot(normal,viewRay));
          float lateralSign=ray.x>0.0?1.0:-1.0;
          float travel=(11.8-lateralSign*(vCar.x+ugOrigin.y))/max(abs(ray.x),.055);
          float vertical=(vCar.y+travel*ray.y)/48.;
          float forward=ugOrigin.x-vCar.z+travel*ray.z;
          vec2 facadeUV=vec2(fract(forward/48.),clamp(vertical,.001,.998));
          vec3 panes=textureLod(ugFacade,facadeUV,1.15+travel*.034).rgb;
          float mask=smoothstep(-.005,.035,vertical)*(1.-smoothstep(.8,1.,vertical));
          float ledDist=(6.6-vCar.y)/max(ray.y,.02);
          vec2 lamp=vec2(abs(ugOrigin.y+vCar.x+ray.x*ledDist)-5.2,mod(ugOrigin.x-vCar.z+ray.z*ledDist+10.,20.)-10.);
          vec3 glint=vec3(1.,.81,.59)*exp(-dot(lamp*vec2(.93,2.65),lamp*vec2(.93,2.65)))*smoothstep(.07,.28,ray.y);
          if(ugOrigin.w>1.5){
            mask=.28;
            float gap=abs(mod(ugOrigin.x-vCar.z+ray.z*ledDist+5.,10.)-5.);
            glint=vec3(.86,.95,1.)*(1.-smoothstep(.06,.38,gap))*smoothstep(.10,.24,ray.y);
          }
          float layer=min(1.,ugOrigin.w);
          outgoingLight*=1.-mask*.18*layer;
          outgoingLight+=layer*(panes*mask*(.11+.27*edge)+glint*(.34+edge*1.43));
        }
        #include <opaque_fragment>`);
      };
      mat.needsUpdate=true;
    }
    const o=mat.roadCoat.value;
    o.x=s;o.y=(state.playerX||0)*5.8;o.z=point(s).h;
    o.w=!state.ugClass||state.orbit!=null?0:t.inside?.(s)?2:t.street?1:t.L>.5?.62:0;
  }
  const labels=new Map();
  let last='',board;
  function block(mesh,s,x,y,w,h,d,hex,power=1,tilt=0){
    if(mesh.count>=mesh.instanceMatrix.count)return;const q=point(s,x);
    dummy.position.set(q.x,y,q.z);
    dummy.rotation.set(0,-q.h,tilt,'YXZ');
    dummy.scale.set(w,h,d);dummy.updateMatrix();
    const i=mesh.count++;
    mesh.setMatrixAt(i,dummy.matrix);
    mesh.setColorAt(i,color.setHex(hex).multiplyScalar(power));
  }
  function sign(s,t){
    if(!labels.has(t)){
      const art=texture(1024,128,(ctx,w,h)=>{
        ctx.fillStyle='#111a24';ctx.fillRect(0,0,w,h);
        ctx.fillStyle='#'+(t.accent||0x75cfff).toString(16).padStart(6,'0');
        for(const x of [0,w-142])for(let j=0;j<4;j++){
          const a=x+j*36;ctx.beginPath();ctx.moveTo(a,108);ctx.lineTo(a+25,20);ctx.lineTo(a+42,20);ctx.lineTo(a+17,108);ctx.fill();
        }
        ctx.fillStyle='#f4f7ff';ctx.textAlign='center';ctx.font='900 84px sans-serif';
        ctx.fillText(t.hall||'HARBOUR TUNNEL',w/2,94,660);
      });
      const label=new Mesh(new plane(12,1.5),new Basic({map:art}));
      labels.set(t,label);world.add(label);
    }
    board=labels.get(t);board.visible=true;
    const q=point(s-.28);board.position.set(q.x,6.24,q.z);board.rotation.y=-q.h;
  }
  function scenery(t,s,id){
    const start=Math.floor(s/20)*20-40,key=id+':'+start;
    if(last===key)return;
    last=key;
    if(board)board.visible=false;
    solids.count=lights.count=0;for(const m of [...panes,...shops])m.count=0;
    const accent=t.accent||0x36deeb,metal=0x435066;
    const [first,length,repeat]=t.tun||[0,0,0];
    const height=id==='airport'?11:id==='glass'?9:id==='labyrinth'?5.6:7.7;
    const city=t.street||t.L>.6;
    for(let z=start;z<start+400;z+=10){
      if(z<0)continue;
      const offset=repeat&&z>=first?(z-first)%repeat:-1;
      const inside=offset>=0&&offset<length;
      const turn=window.R3D.curvature(z);
      const side=turn>0?-1:1;
      if(Math.abs(turn)>.005 && !inside){
        // Fluorescent chevrons, mounted on the outside of sharp corners.
        block(solids,z,side*6.76,1.23,1.09,1.12,.16,0x121820);
        for(const dir of [-1,1])block(lights,z-.1,side*6.76,1.23+dir*.19,.62,.13,.05,0xffb327,2.4,dir*side*.72);
      }
      for(const dir of [-1,1]){
        const curb=dir*6.27;
        // Edge markers, drain grilles and pavement.
        block(lights,z,curb,.044,.13,.03,.33,Math.abs(turn)>.006?0xff762e:0xceeaff,1.4);
        block(solids,z+5,dir*6.07,.012,.075,.02,10,0x202630);
        if(z%30===10){
          block(solids,z,dir*5.81,.014,.34,.022,.86,0x191f27);
          for(let j=0;j<6;j++)block(solids,z-.35+j*.14,dir*5.81,.029,.32,.017,.038,0x566274);
        }
        if(!inside&&city&&z%40===0){
          // Service covers, curb faces and painted road joints.
          block(solids,z+2,dir*4.7,.016,.5,.026,.66,0x313543);
          for(let j=0;j<5;j++)block(solids,z+1.8+j*.104,dir*4.7,.032,.44,.01,.018,0x141923);
          block(solids,z+5,dir*6.57,.11,.25,.22,10,0x949298)
        }
        if(inside||!city||dir>0&&t.lake&&!t.street)continue;
        if(t.street||id==='metro'||id==='downtown'){
          block(solids,z+5,dir*8.81,.035,4.16,.15,10.2,0x576172);
          if((z+(dir>0?10:0))%40!==0){
            tower(t,z,dir,((z/10)+(dir>0?2:0))%4);
            // Projecting awnings, recessed doors and individually lit bays.
            block(solids,z+5,dir*8.96,3.185,.82,.125,8.52,z%30?0x232b39:0x864125);
            for(let j=0;j<4;j++){
              block(solids,z+.71+j*2.86,dir*9.18,1.66,.28,3.19,.13,0x19202c);
              block(lights,z+1.51+j*1.94,dir*8.88,3.111,.13,.03,1.31,0xffd4a6,1.53)
            }
            if(z%30===0){
              // A crew on the protected sidewalk beyond the barriers.
              for(let j=0;j<3;j++){
                const h=1.65+(z+j*7)%17*.01,x=dir*(7.83+.41*(j%2)),s=z+1+j*1.15;
                for(const k of [-1,1]){
                  block(solids,s+k*.108,x,h*.245,.17,h*.5,.148,0x172636);
                  block(solids,s+k*.247,x-dir*.085,h*.682,.22,h*.30,.105,0x364254);
                }
                block(solids,s,x,h*.663,.24,h*.337,.432,[0x816b57,0x364254,0x923621][j]);
                block(solids,s,x,h*.91,.204,.263,.203,[0xbb8868,0x965735,0xd4ac88][j]);
                block(solids,s,x,h*.985,.228,.10,.229,0x241c17)
              }
            }
            placeShop(z+5,dir,(Math.floor(z/30)+(dir>0?1:3))%4);
            block(solids,z+5,dir*9.94,2.48,1.05,4.96,9.2,0x1d2836);
            block(solids,z+5,dir*8.96,4.52,1.74,.18,9.3,0x232d3c);
            block(lights,z+5,dir*8.06,4.46,.09,.082,9.25,z%30?accent:0xffaa72,2);
            for(const y of [1.6,2.2,2.8])block(lights,z,dir*8.2,y,.065,.24,.12,accent,1.25);
          }
        }
        if(z%40===20){
          block(solids,z,dir*7.1,3.5,.13,7,.14,metal);
          block(solids,z,dir*6,7,2.4,.14,.18,metal);
          block(lights,z,dir*5.18,6.89,1,.06,.24,0xffedcd,3);
          block(solids,z,dir*7.25,4.7,1.03,2.8,.16,0x161e28);
          for(let j=0;j<4;j++)block(lights,z-.11,dir*7.25,4.15+j*.39,.72,.11,.05,accent,2,dir*.48);
        }
      }
      if(!inside&&city&&z%80===0){
        // A second skyline beyond the continuous row of shop fronts.
        const x=side*(39+z%19),h=46+(z*7)%87;
        block(solids,z,x,h/2-4,15,h+8,20,0x25374b);
        block(lights,z,x,h,15.15,.42,20.2,accent,1.2);
        for(let floor=9;floor<h-2;floor+=4)block(lights,z,x-side*7.53,floor,.18,.7,16,floor%3?0x6992ad:0xefbc83,.56);
      }
      if(inside&&t.hall){
        // A roof with real depth and open loading bays. Project each bay
        // separately so even tight corners keep their whole racing width.
        const port=offset===0||offset===length-10;
        block(solids,z+5,0,height,32,.55,15,0x2b3442);
        block(solids,z,0,height-.48,25,.6,.42,metal);
        block(lights,z,0,height-.81,9,.065,.3,0xe0edff,4);
        if(port){
          const gate=z+(offset===0?0:10);
          block(solids,gate,0,height+3.95,39,8,.45,0x333d4a);
          block(solids,gate,0,(height+5.4)/2,34,height-5.38,.44,0x384452);
          for(let j=0;j<3;j++)block(lights,gate-.25,0,height+1.3+j*2,31,.72,.1,0xa6cedc,.9);
          if(!offset)sign(gate,t);
          for(const dir of [-1,1]){
            block(solids,gate,dir*13.25,2.7,12,5.4,.52,metal);
            block(lights,gate-.3,dir*7.33,2.73,.23,5.5,.25,accent,3);
          }
          block(lights,gate-.31,0,5.38,14.9,.13,.24,accent,3);
        }
        for(const dir of [-1,1]){
          block(solids,z+5,dir*12,height/2,.6,height,14,0x435468);
          block(solids,z,dir*7.75,height/2,.63,height,.77,metal);
          block(solids,z,dir*7.75,.63,.72,1.25,.85,accent);
          block(lights,z+5,dir*7.24,1.1,.08,.09,10.5,accent,2);
          for(const y of [2.15,3.25,4.35])block(solids,z+5,dir*7.99,y,.12,.11,10.42,0x27384c);
          if(z%40===0){
            for(let j=0;j<4;j++)block(lights,z-.44,dir*7.64,.4+.32*j,.46,.13,.06,0xffc228,1.36,dir*.38);
          }
          block(lights,z+5,dir*5.5,height-1,.13,.15,10.5,accent,3);
          block(solids,z,dir*6.6,height-1.52,3.14,.21,.34,metal,1,dir*.7);
          if(id==='glass'||id==='airport'){
            block(lights,z+5,dir*11.5,height*.58,.1,height*.45,9,0x90c1db,.84);
            for(let j=1;j<10;j+=2)block(solids,z+j,dir*11.3,height*.58,.18,height*.5,.19,metal);
          }else{
            // Shipping containers stacked between structural columns.
            const h=z%30?2.3:4.55;
            block(solids,z+5,dir*9.78,h/2,2.6,h,7.4,z%20?0x963c21:0x37567b);
            for(let j=2;j<=8;j++)block(solids,z+j,dir*8.44,h/2,.16,h,.16,metal);
          }
        }
      }else if(!inside&&city&&z%240===120){
        block(solids,z,0,9,55,4,5,metal);
        for(const dir of [-1,1])block(lights,z+dir*2.55,0,9,49,1.9,.1,0x80a7c9);
        for(let x=-24;x<25;x+=3)block(solids,z,x,9,.19,3,5.4,0x1f293a);
        block(lights,z,0,6.93,42,.09,.28,accent,1.9);
      }
    }
    for(const m of [solids,lights,...shops,...panes]){
      m.instanceMatrix.needsUpdate=true;
      if(m.instanceColor)m.instanceColor.needsUpdate=true;
    }
  }
  function kit(r,state){
    if(!r.trimPack){
      const hatch=r.kind==='hatch',coupe=r.kind==='gt',w=r.S.w;
      const dark=[],led=[],titanium=[],amber=[];
      const part=(set,x,y,z,a,b,d,yaw=0,tilt=0)=>set.push(new Box(a,b,d).rotateX(tilt).rotateY(yaw).translate(x,y,z));
      for(const sign of [-1,1]){
        // Carbon dive planes, sill highlights and rear diffuser fences.
        for(let j=0;j<2;j++)part(dark,sign*w*.89,.25+j*.063,-r.S.l+.29,.25,.02,.32,sign*-.35,.17);
        part(titanium,sign*w*1.023,.25,0,.014,.019,1.83);
        part(dark,sign*.67,.247,r.S.l-.13,.037,.16,.46,0,-.18);
        if(hatch){
          part(dark,sign*.51,1.35,1.64,.07,.1,.35,0,.18);
          part(led,sign*.405,.958,2.097,.40,.021,.022,sign*-.046);
        }
        if(!coupe){
          for(let j=0;j<3;j++)part(amber,sign*(.743+.038*j),.39,r.S.l-.123,.018,.115,.07,sign*.17,.18);
        }
      }
      // Roof line, sill blades, grille and recessed tail details.
      for(const d of [-1,1]){
        part(dark,d*w*.878,.218,-r.S.l+.21,.35,.034,.32,d*.14);
        part(titanium,d*w*.967,.257,.49,.025,.026,1.63);
        if(!coupe){
          for(let j=0;j<3;j++)part(dark,d*w*.81,.342+.039*j,r.S.l-.08,.205,.017,.08,d*.21);
          part(led,d*w*.66,hatch?.945:.87,r.S.l-.01,.425,.026,.047,d*.083);
        }
      }
      if(!coupe&&!hatch){
        part(dark,0,1.015,r.S.l-.21,1.52,.047,.18,0,.155);
        part(led,0,1.018,r.S.l-.115,.55,.014,.02);
      }
      if(hatch){
        part(dark,0,1.405,1.73,1.38,.042,.27,0,.12);
        part(led,0,1.392,1.87,.52,.022,.02);
      }
      if(coupe){
        for(let j=0;j<7;j++)part(dark,0,.984+j*.035,1.53-j*.091,1.17-j*.025,.026,.086,0,.12);
        part(led,0,.795,2.129,.32,.017,.04);
      }
      const group=new Group();
      const light=new Basic({color:0xc60c06});
      for(const [shapes,mat] of [[dark,new Standard({color:0x191d26,roughness:.26,metalness:.42})],[led,light],[titanium,new Standard({color:0xa4b7c5,roughness:.21,metalness:.83})],[amber,new Basic({color:0xe7401d})]]){
        if(shapes.length)group.add(new Mesh(merge(shapes),mat));
      }
      r.shell.add(group);r.trimPack={group,light};
    }
    const elite=state.ugClass==='elite';
    r.trimPack.group.visible=!!state.ugClass&&(r.kind!=='gt'||elite);
    r.trimPack.light.color.setRGB(state.braking?10:2,.017,.005);
    if(r.kind==='gt')r.group.scale.set(elite?1.11:1.075,elite?.92:.943,1);
  }
  return (scene,car,state,t,s,id)=>{
    if(!world.parent)scene.add(world);
    world.visible=!!state.ugClass&&state.orbit==null;
    if(world.visible)scenery(t,s,id);
    clearcoat(car,t,s,state);
    if(state.ugClass||car.trimPack)kit(car,state);
  };
};
