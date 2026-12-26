// Puts the glass terminal into the game. The old block stays if anything goes wrong.
try{
 const t=buildTerminal();t.userData.signs(true);window.oldTerminal.visible=false;
 const plain=light;let night=null;light=function(){plain();if(isNight!==night){night=isNight;t.userData.night(night)}};
 window.terminalOn=true;
}catch(e){console.error('New terminal not loaded',e)}
