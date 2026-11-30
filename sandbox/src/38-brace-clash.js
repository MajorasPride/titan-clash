/* =====================================================================
   SANDBOX 38 (Nov 30, 2026): BRACE + CLASH. Sandbox only, needs CORE 2 on.
   MajorasPride picked these fight tools on Nov 13 ("Brace + Clash"); built now on the Core 2 move sheet.
   BRACE: hold BLOCK and stand still for a moment = feet planted (dust ring, "BRACED").
     - light and medium hits barely move you, and the attacker BOUNCES OFF (short stagger, pushed back)
     - a heavy BREAKS the brace: no bounce, you stagger, but you still aren't launched
     Move and the brace is gone. (Normal block is unchanged.)
   CLASH: two medium / heavy hits meeting head-on.
     - same class: CLASH! Shockwave, both titans skid apart, buildings around them take the blast
     - heavy vs medium: the heavy goes THROUGH (the Core 2 counter hit)
   ===================================================================== */
const BC={on:true, t:.3};
C2_SW.push(['BRACE + CLASH',()=>BC.on,v=>{ BC.on=v; }]);
function bcBraced(f){ return BC.on&&C2.on&&f._brT>=BC.t&&f.blocking; }
function bcFacing(f,o,arc){ return Math.abs(angDiff(f.yaw,Math.atan2(o.pos.x-f.pos.x,o.pos.z-f.pos.z)))<arc; }

{ const oU=FP.update; FP.update=function(dt,inp,opp){ const r=oU.call(this,dt,inp,opp);
  const plant=BC.on&&C2.on&&this.blocking&&this.onGround&&!this.atk&&!this.dead&&(this.moveAmt||0)<.15, was=this._brT||0;
  this._brT=plant?was+dt:0;
  if(plant&&was<BC.t&&this._brT>=BC.t){ ring(this.pos.x,.3,this.pos.z,this.radius()+4,0x88ccff,.35); dust(this.pos.x,this.pos.z,this.radius(),5); Snd.thud(); if(this.isPlayer) toast('BRACED','#88ccff',500); }
  return r; }; }

{ const oTH=FP.takeHit; FP.takeHit=function(src,dmg,kb,launch,cont,dir){
  const a=src&&src.atk;
  if(!BC.on||cont||!c2Live(src,a)||Math.hypot(src.pos.x-this.pos.x,src.pos.z-this.pos.z)>34*(src.scale||1)) return oTH.call(this,src,dmg,kb,launch,cont,dir);
  const r=c2Row(src,a), m=this.atk;
  // CLASH: my own medium / heavy is about to land (or just did) and we face each other
  if(r.cls!=='light'&&c2Live(this,m)&&m.hitAt!=null&&m.t>=m.hitAt-.2&&m.t<=m.hitAt+.08&&c2Row(this,m).cls===r.cls&&bcFacing(this,src,1.2)&&bcFacing(src,this,1.2)){
   const mid=this.chest().lerp(src.chest(),.5), big=r.cls==='heavy'?1.4:1;
   burst(mid,0xffffff,40,26); burst(mid,0xffd43b,22,18); ring(mid.x,mid.y,mid.z,14*big,0xffffff,.35); ring(mid.x,.4,mid.z,22*big,0xffd43b,.5);
   smash(mid.x,mid.z,12*big,0,0,0,mid.y,40*big); dust(mid.x,mid.z,8,10); Snd.tone('square',2000,500,.2,.12); Snd.block(); Snd.boom&&Snd.boom();
   for(const [x,y] of [[this,src],[src,this]]){ const dx=x.pos.x-y.pos.x, dz=x.pos.z-y.pos.z, d=Math.hypot(dx,dz)||1; x.kb.x+=dx/d*42*big*C2.fly; x.kb.z+=dz/d*42*big*C2.fly; if(x.beamOn) x.stopBeam(); x.atk=null; x.stun=Math.max(x.stun,.3); }
   C2.stop(.16*big*C2.weight); game.shake=Math.max(game.shake,.9*big); HV.punch=Math.max(HV.punch,1.3); hvBass(1.5); hvRumble(60); if(HV.flying) HV.slowT=Math.max(HV.slowT,.3);
   banner('CLASH!',700); return; }
  // BRACE
  if(bcBraced(this)&&bcFacing(this,src,1.5)){ const heavy=r.cls==='heavy';
   const ret=oTH.call(this,src,dmg,kb*(heavy?.5:.15),0,cont,dir);
   if(heavy){ this._brT=0; this.stun=Math.max(this.stun,.5); if(this.isPlayer||src.isPlayer) toast('BRACE BROKEN!','#ffd43b',700); }
   else if(!src.dead){ const dx=src.pos.x-this.pos.x, dz=src.pos.z-this.pos.z, d=Math.hypot(dx,dz)||1; src.kb.x+=dx/d*16; src.kb.z+=dz/d*16; src.atk=null; src.stun=Math.max(src.stun,.3);
    dust(this.pos.x,this.pos.z,this.radius(),3); if(this.isPlayer||src.isPlayer) toast('BOUNCED OFF!','#88ccff',600); }
   return ret; }
  return oTH.call(this,src,dmg,kb,launch,cont,dir); }; }
