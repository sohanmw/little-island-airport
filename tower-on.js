// Swaps in the new tower and fuel farm. The old ones stay if anything goes wrong.
window.swapTower=null;
try{
 const tw=buildTower(),tk=buildTanks();
 const set=on=>{tw.visible=tk.visible=on;window.oldTower.visible=window.oldTanks.visible=window.oldPole.visible=radar.visible=!on;beacon.position.set(on?85.4:84,on?29.2:28,on?-29.4:-30);beacon.scale.setScalar(on?.35:1);window.newWorks=on};
 set(true);window.swapTower=set;
 const plain=light;let night=null;light=function(){plain();if(isNight!==night){night=isNight;tw.userData.night(night);tk.userData.night(night)}};
 const look=camera;let prev=0;camera=function(dt){const n=performance.now();if(!paused)tw.userData.spin.rotation.y+=Math.min(.1,(n-prev)/1000)*1.6;prev=n;look(dt)};
}catch(e){console.error('New tower not loaded',e)}
