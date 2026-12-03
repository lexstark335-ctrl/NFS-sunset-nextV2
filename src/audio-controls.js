/** 两键音频控制：主页随菜单排版，驾驶时移入 HUD 专用行，不创建第二份控件或音频。 */
export class AudioControls {
  constructor(radio, setEffects) {
    this.radio=radio;this.setEffects=setEffects;this.busy=false;
    const $=id=>document.getElementById(id);
    this.panel=$('integrated-music');this.play=$('music-toggle');this.mute=$('music-mute');
    this.status=$('music-status');this.home=$('home-audio-slot');this.race=$('racer-audio-slot');
    this.play.onclick=()=>this.toggle();
    this.mute.onclick=()=>{this.radio.mute();this.sync();};
    this.sync();this.dock('off');
  }
  sync() {
    const {playing,muted}=this.radio;
    this.play.textContent=playing?'音乐 Ⅱ':'音乐 ▷';
    this.play.setAttribute('aria-pressed',String(playing));
    this.play.setAttribute('aria-label',playing?'暂停全部声音':'开启音乐、引擎和提示音');
    this.mute.textContent=muted?'静音 ✓':'静音';
    this.mute.setAttribute('aria-pressed',String(muted));
    this.mute.setAttribute('aria-label',muted?'取消全部静音':'静音全部声音');
    // BOOST 的原始 HTMLAudio 不经过 Web Audio 总线，必须同步关断，避免漏声。
    const audible=playing&&!muted;
    if(audible!==this.effectsAudible){this.setEffects(audible);this.effectsAudible=audible;}
  }
  async toggle() {
    // 首次解锁 AudioContext 可能异步等待；连点只受理一次，避免重复调度器。
    if(this.busy)return;this.busy=true;this.play.disabled=true;
    try {await this.radio.toggle();this.status.hidden=true;}
    catch(error){this.status.textContent='声音未能开启，请再次点击音乐。';this.status.hidden=false;console.warn('Audio start failed:',error.message);}
    finally{this.busy=false;this.play.disabled=false;this.sync();}
  }
  dock(state) {
    const destination=state==='off'||state==='exit'?this.home:this.race;
    // 仅进/退场时移动同一 DOM，不在每帧重复插入，也不保存容易跑出屏幕的拖动坐标。
    if(this.panel.parentNode!==destination)destination.appendChild(this.panel);
  }
}
