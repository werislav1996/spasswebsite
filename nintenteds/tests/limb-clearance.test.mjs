import test from 'node:test';
import assert from 'node:assert/strict';

globalThis.window=globalThis;
await import('../../assets/cast/three.min.js');
const {createTed}=await import('../ted/model.js');
const {V}=await import('../ted/fur.js');

// The rig and its deformed meshes are real. Only painting the coat into
// an HTML canvas is unnecessary for these geometry checks in Node.
function model(){
  const noop=()=>{},context={fillRect:noop,beginPath:noop,moveTo:noop,lineTo:noop,stroke:noop};
  const previous=globalThis.document;
  globalThis.document={createElement:()=>({getContext:()=>context})};
  try{return createTed()}
  finally{if(previous===undefined)delete globalThis.document;else globalThis.document=previous}
}
function advance(ted,action,ticks){
  for(let i=0;i<ticks;i++)ted.update(1/60,{action,freezeLook:true});
  ted.root.updateMatrixWorld(true);
}

// Independent of the solver's ellipsoids. Read the rigged body, retaining
// every third ring and angular sample of the 72 × 96 surface. The sign of
// the nearest triangle distinguishes a buried point from an exposed one.
function surface(ted){
  const body=ted.body.body,vertices=[],tri=new THREE.Triangle(),delta=V(),normal=V();
  for(let y=0;y<=96;y+=3)for(let x=0;x<=72;x+=3)
    vertices.push(body.getVertexPosition(y*73+x,V()));
  return (point,outward)=>{
    let dist=Infinity,sign=0;
    function face(a,b,c){
      tri.a=vertices[a];tri.b=vertices[b];tri.c=vertices[c];
      // At the two poles the last ring collapses onto a single vertex.
      // Degenerate triangles have no outward normal for a signed distance.
      if(tri.getArea()<1e-10)return;
      tri.closestPointToPoint(point,delta);
      delta.subVectors(point,delta);
      if(delta.lengthSq()<dist){
        dist=delta.lengthSq();
        sign=Math.sign(delta.dot(tri.getNormal(normal)));
        outward?.copy(normal);
      }
    }
    for(let i=0;i<vertices.length-25;i++){
      if(i%25===24)continue;
      face(i,i+25,i+1);face(i+1,i+25,i+26);
    }
    return Math.sqrt(dist)*sign;
  };
}
function lowest(leg){
  const a=leg.skin.geometry.attributes.position,p=V();
  let h=Infinity;
  for(let i=0;i<a.count;i++)h=Math.min(h,p.fromBufferAttribute(a,i).applyMatrix4(leg.skin.matrixWorld).y);
  return h;
}

test('Eingerollte Vorderpfoten und Hinterläufe bleiben beim Hinlegen neben Brust und Hüfte',()=>{
  const ted=model();
  for(const action of ['lie','curlPaws','side','backSleep']){
    for(const steps of [18,17,55]){
      advance(ted,action,steps);
      const distance=surface(ted);
      for(const leg of ted.legs){
        const a=leg.skin.geometry.attributes.position;
        const lower=V().fromBufferAttribute(a,23*37).lerp(V().fromBufferAttribute(a,23*37+18),.5);
        const paw=distance(leg.paw.position),shaft=distance(lower);
        // The rounded leg blends into the coat. Never lose the entire
        // lower leg (radius ≈ 44 mm) or the centre of a folded paw.
        assert.ok(paw>-.006,action+' · Pfote '+paw);
        assert.ok(shaft>-.033,action+' · Lauf '+shaft);
        if(!leg.front&&action==='lie')
          assert.ok((leg.paw.position.x-ted.body.bones[2].position.x)*leg.s>.08);
      }
    }
  }
});

test('Beim Aufstehen aus der Seitenlage tragen die beiden unteren Pfoten den Rumpf',()=>{
  const ted=model();
  advance(ted,'sideSleep',146);
  for(let i=0;i<60;i++){
    advance(ted,'rise',1);
    if(i<16||i>48)continue;
    for(const leg of ted.legs.filter(l=>l.s<0)){
      const height=lowest(leg);
      assert.ok(height>=0&&height<.004,'Schritt '+i+' · Bodenabstand '+height);
      if(!leg.front&&i>=24){
        const toe=leg.paw.localToWorld(V(0,0,.06));
        const heel=leg.paw.getWorldPosition(V());
        assert.ok(toe.y-heel.y<.022,'Die Zehen stehen beim Abstützen zu steil');
      }
    }
  }
});

test('Kopf und Schwanz bleiben auch zwischen den Grundhaltungen ausserhalb des Rumpfs',()=>{
  const ted=model(),tail=ted.hits.find(o=>o.userData.zone==='tail');
  const ring=tail.geometry.attributes.position;
  for(const action of ['walk','run','sniff','eat','earScratch','wash','sit','wrap','lie','sideSleep','rise']){
    for(let frame=0;frame<90;frame+=3){
      advance(ted,action,3);
      const gap=ted.head.position.distanceTo(ted.body.bones[5].position);
      assert.ok(gap>.188,action+' · Kopf und Schulter '+gap);
      const nose=V(0,-.052,.18).multiply(ted.head.scale).applyQuaternion(ted.head.quaternion).add(ted.head.position);
      assert.ok(surface(ted)(nose)>.028,action+' · Schnauze im Fell');
      const tip=V().fromBufferAttribute(ring,ring.count-1);
      assert.ok(tip.distanceTo(ted.body.bones[2].position)>.194,action+' · Schwanzspitze am Becken');
      for(const leg of ted.legs.slice(2)){
        assert.ok(tip.distanceTo(leg.paw.position)>.072,action+' · Schwanzspitze an der Pfote');
      }
    }
  }
});

test('An Schulter und Keule geht die Lichtkante in das bewegte Rumpffell über',()=>{
  const ted=model(),p=V(),outward=V(),n=V();
  for(const action of ['walk','run','sideSleep','rise','wash']){
    const hits=[0,0],smooth=[0,0];
    for(const ticks of [25,13,19]){
      advance(ted,action,ticks);
      const distance=surface(ted);
      for(const leg of ted.legs){
        const {position,normal}=leg.skin.geometry.attributes;
        const b=leg.front?0:1;
        for(let i=0;i<36;i+=4){
          assert.ok(distance(p.fromBufferAttribute(position,i))<-.02,action+' · sichtbarer Beinansatz');
          for(let j=2;j<=19;j+=2){
            const k=j*37+i;
            if(Math.abs(distance(p.fromBufferAttribute(position,k),outward))>.005)continue;
            hits[b]++;
            if(n.fromBufferAttribute(normal,k).dot(outward)>.707)smooth[b]++;
          }
        }
      }
    }
    for(const b of [0,1]){
      assert.ok(hits[b]>=8,action+' · zu wenig Kontaktpunkte');
      assert.ok(smooth[b]>.7*hits[b],action+' · harte Fellkante '+smooth[b]+'/'+hits[b]);
    }
  }
});

test('Beim Abrollen der Pfote bleibt die Keule am Becken ausgerichtet',()=>{
  const ted=model(),rotation=new THREE.Quaternion(),previous=new Map();
  for(const action of ['walk','run']){
    for(let i=0;i<90;i++){
      advance(ted,action,1);
      for(const leg of ted.legs){
        const pos=leg.skin.geometry.attributes.position;
        const at=u=>V().fromBufferAttribute(pos,8*37+u);
        const centre=at(0).lerp(at(18),.5);
        const side=at(9).sub(centre).normalize();
        const axis=V().crossVectors(side,at(0).sub(centre)).normalize();
        const prev=previous.get(leg);
        if(prev){
          // Remove the swing of the entire leg before measuring twist.
          rotation.setFromUnitVectors(prev.axis,axis);
          const twist=prev.side.applyQuaternion(rotation).angleTo(side);
          assert.ok(twist<.15,action+' · Verdrehung in einem Schritt '+twist);
        }
        previous.set(leg,{axis,side});
      }
    }
  }
});

test('Im Sitzen steigt der Rücken ohne Falte von der Hüfte zum Brustkorb',()=>{
  const ted=model(),body=ted.body.body;
  for(const ticks of [60,48,52]){
    advance(ted,'sit',ticks);
    let prev=body.getVertexPosition(18*73,V());
    for(let j=19;j<=48;j++){
      const p=body.getVertexPosition(j*73,V());
      assert.ok(p.y>prev.y && p.z>=prev.z-.001,'Rückenfalte bei Ring '+j);
      prev=p;
    }
  }
});

test('Der Abstand zur Hüfte verschiebt einen gesetzten Fuss nicht',()=>{
  const ted=model();advance(ted,'sit',1);
  const leg=ted.legs[2],top=leg.joints[1].clone(),target=V(-.077,.0385,-.092);
  leg.contact=target.clone();
  leg.set(top,target,0,1,{spine:ted.body.bones});
  assert.ok(leg.paw.position.distanceTo(leg.contact)<1e-8);
});
