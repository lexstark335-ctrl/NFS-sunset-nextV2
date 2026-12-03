/** 验证两键的真实事件处理、BOOST 独立音源同步和重复点击；排版另做浏览器验证。 */
const test=require('node:test'),assert=require('node:assert/strict');
const fixture=require('./dom-fixture.cjs')();let AudioControls;
test.before(async()=>{({AudioControls}=await import('../src/audio-controls.js'));});
function setup(){
 const effects=[];const radio={playing:false,muted:false,calls:0,async toggle(){this.calls++;this.playing=!this.playing;return this.playing;},mute(){return this.muted=!this.muted;}};
 const controls=new AudioControls(radio,on=>effects.push(on));return {controls,radio,effects};
}
test('mute-before-play stays silent, unmute enables BOOST, and music pause disables every external sound',async()=>{
 const {controls,radio,effects}=setup();controls.mute.onclick();assert.equal(radio.calls,0);assert.equal(radio.muted,true);
 await controls.play.onclick();assert.equal(radio.playing,true);assert.equal(effects.at(-1),false);
 controls.mute.onclick();assert.equal(effects.at(-1),true);assert.equal(controls.mute.getAttribute('aria-pressed'),'false');
 await controls.play.onclick();assert.equal(radio.playing,false);assert.equal(effects.at(-1),false);assert.equal(controls.play.getAttribute('aria-pressed'),'false');
});
test('pending audio unlock ignores duplicate taps and failure restores a usable retry button',async()=>{
 const {controls,radio}=setup();let resolve;
 radio.toggle=()=>{radio.calls++;return new Promise(done=>{resolve=()=>{radio.playing=true;done(true);};});};
 const pending=controls.play.onclick();assert.equal(controls.play.disabled,true);await controls.play.onclick();assert.equal(radio.calls,1);
 resolve();await pending;assert.equal(controls.play.disabled,false);assert.equal(controls.play.getAttribute('aria-pressed'),'true');
 radio.toggle=async()=>{throw Error('Test audio unavailable');};const warn=console.warn;console.warn=()=>{};
 try{await controls.play.onclick();}finally{console.warn=warn;}
 assert.equal(controls.play.disabled,false);assert.equal(controls.status.hidden,false);
 radio.toggle=async()=>{radio.playing=false;};await controls.play.onclick();assert.equal(controls.status.hidden,true);
});
test('audio controls move between reserved home and HUD slots without duplicates or audio restart',()=>{
 const {controls,radio}=setup();const panel=controls.panel;
 for(let n=0;n<25;n++){
  for(const state of ['intro','running','paused','over']){controls.dock(state);assert.equal(panel.parentNode,controls.race);assert.equal(controls.race.children.filter(x=>x===panel).length,1);assert.ok(!controls.home.children.includes(panel));}
  controls.dock('exit');controls.dock('off');assert.equal(panel.parentNode,controls.home);assert.equal(controls.home.children.filter(x=>x===panel).length,1);assert.ok(!controls.race.children.includes(panel));
 }
 assert.equal(radio.calls,0);assert.equal(fixture.ids.get('integrated-music'),panel);
});
