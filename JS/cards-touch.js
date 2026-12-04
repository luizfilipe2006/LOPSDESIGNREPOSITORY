(function(){
 var cards=document.querySelectorAll('.card');
 if(!cards.length)return;
 var activeCard=null;
 var touchId=null;
 var startX=0;
 var startY=0;
 var lastTouchX=0;
 var lastTouchY=0;
 var dragging=false;
 var nativeScrollTracking=false;
 var nativeScrollHasMoved=false;
 var scrollAnchorY=0;
 var scrollTick=false;
 var cancelTimer=null;
 var scrollEndTimer=null;
 var dragThreshold=8;
 var supportsScrollEnd=('onscrollend' in document||('onscrollend' in window));

 function setActive(card){
  if(activeCard===card)return;
  activeCard=card;
  cards.forEach(function(item){
   item.classList.toggle('on',item===card);
  });
 }

 function cardAtPoint(x,y){
  var el=document.elementFromPoint(x,y);
  return el&&el.closest?el.closest('.card'):null;
 }

 function findTouch(list,id){
  for(var i=0;i<list.length;i++){
   if(list[i].identifier===id)return list[i];
  }
  return null;
 }

 function resetTouch(){
  touchId=null;
  dragging=false;
  nativeScrollTracking=false;
  nativeScrollHasMoved=false;

  if(cancelTimer){
   clearTimeout(cancelTimer);
   cancelTimer=null;
  }
  if(scrollEndTimer){
   clearTimeout(scrollEndTimer);
   scrollEndTimer=null;
  }

  setActive(null);
 }

 document.addEventListener('touchstart',function(e){
  if(e.touches.length!==1){
   resetTouch();
   return;
  }

  resetTouch();

  var t=e.changedTouches[0]||e.touches[0];
  touchId=t.identifier;
  startX=t.clientX;
  startY=t.clientY;
  lastTouchX=t.clientX;
  lastTouchY=t.clientY;
  scrollAnchorY=window.scrollY;
 },{passive:true,capture:true});

 document.addEventListener('touchmove',function(e){
  if(touchId===null)return;

  var t=findTouch(e.touches,touchId);
  if(!t)return;

  lastTouchX=t.clientX;
  lastTouchY=t.clientY;
  scrollAnchorY=window.scrollY;

  var dx=t.clientX-startX;
  var dy=t.clientY-startY;

  if(!dragging){
   if((dx*dx+dy*dy)<(dragThreshold*dragThreshold))return;
   dragging=true;
  }

  setActive(cardAtPoint(lastTouchX,lastTouchY));
 },{passive:true,capture:true});

 function finishTouch(e){
  if(touchId===null)return;

  var t=findTouch(e.changedTouches,touchId);
  if(!t)return;

  resetTouch();
 }

 function cancelTouch(e){
  if(touchId===null)return;

  var t=findTouch(e.changedTouches,touchId);
  if(!t)return;

  if(!dragging){
   resetTouch();
   return;
  }

  touchId=null;
  nativeScrollTracking=true;
  nativeScrollHasMoved=false;
  scrollAnchorY=window.scrollY;

  if(cancelTimer)clearTimeout(cancelTimer);
  cancelTimer=setTimeout(function(){
   if(nativeScrollTracking&&!nativeScrollHasMoved)resetTouch();
  },250);
 }

 function updateActiveAfterScroll(){
  scrollTick=false;

  if(nativeScrollTracking){
   if(cancelTimer){
    clearTimeout(cancelTimer);
    cancelTimer=null;
   }

   nativeScrollHasMoved=true;

   var currentScrollY=window.scrollY;
   lastTouchY-=currentScrollY-scrollAnchorY;
   scrollAnchorY=currentScrollY;

   lastTouchY=Math.max(0,Math.min(window.innerHeight,lastTouchY));
   setActive(cardAtPoint(lastTouchX,lastTouchY));

   if(!supportsScrollEnd){
    if(scrollEndTimer)clearTimeout(scrollEndTimer);
    scrollEndTimer=setTimeout(function(){
     setActive(null);
     scrollEndTimer=null;
    },700);
   }
  }else if(dragging){
   var currentScrollY=window.scrollY;
   var scrollDelta=currentScrollY-scrollAnchorY;

   if(scrollDelta!==0){
    lastTouchY-=scrollDelta;
    scrollAnchorY=currentScrollY;
    nativeScrollTracking=true;
    nativeScrollHasMoved=true;
   }

   lastTouchY=Math.max(0,Math.min(window.innerHeight,lastTouchY));
   setActive(cardAtPoint(lastTouchX,lastTouchY));

   if(nativeScrollTracking&&!supportsScrollEnd){
    if(scrollEndTimer)clearTimeout(scrollEndTimer);
    scrollEndTimer=setTimeout(function(){
     setActive(null);
     scrollEndTimer=null;
    },700);
   }
  }
 }

 window.addEventListener('scroll',function(){
  if((!dragging&&!nativeScrollTracking)||scrollTick)return;
  scrollTick=true;
  requestAnimationFrame(updateActiveAfterScroll);
 },{passive:true});

 document.addEventListener('touchend',finishTouch,{passive:true,capture:true});
 document.addEventListener('touchcancel',cancelTouch,{passive:true,capture:true});

 if(supportsScrollEnd){
  document.addEventListener('scrollend',function(){
   if(nativeScrollTracking)resetTouch();
  },{passive:true});
  window.addEventListener('scrollend',function(){
   if(nativeScrollTracking)resetTouch();
  },{passive:true});
 }
})();