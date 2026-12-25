/* Localized video lightboxes, progressive enhancement: inline controls remain usable. */
(function(w,d){'use strict';
const copy={
 EN:['Expand video','Close video'],ES:['Ampliar vídeo','Cerrar vídeo'],FR:['Agrandir la vidéo','Fermer la vidéo'],DE:['Video vergrößern','Video schließen'],IT:['Ingrandisci video','Chiudi video'],PT:['Ampliar vídeo','Fechar vídeo'],NL:['Video vergroten','Video sluiten'],RU:['Развернуть видео','Закрыть видео'],ZH:['放大视频','关闭视频'],ZH_TW:['放大影片','關閉影片'],JA:['動画を拡大','動画を閉じる'],KO:['동영상 확대','동영상 닫기'],AR:['تكبير الفيديو','إغلاق الفيديو'],HI:['वीडियो बड़ा करें','वीडियो बंद करें'],BN:['ভিডিও বড় করুন','ভিডিও বন্ধ করুন'],TR:['Videoyu büyüt','Videoyu kapat'],PL:['Powiększ film','Zamknij film'],SV:['Förstora video','Stäng video'],NO:['Forstørr video','Lukk video'],DA:['Forstør video','Luk video'],FI:['Suurenna video','Sulje video'],EL:['Μεγέθυνση βίντεο','Κλείσιμο βίντεο'],HE:['הגדלת וידאו','סגירת וידאו'],ID:['Perbesar video','Tutup video'],MS:['Besarkan video','Tutup video'],TH:['ขยายวิดีโอ','ปิดวิดีโอ'],VI:['Phóng to video','Đóng video'],UK:['Розгорнути відео','Закрити відео'],CS:['Zvětšit video','Zavřít video'],RO:['Mărește videoclipul','Închide videoclipul'],HU:['Videó nagyítása','Videó bezárása'],SK:['Zväčšiť video','Zavrieť video'],HR:['Povećaj video','Zatvori video'],CA:['Amplia el vídeo','Tanca el vídeo'],AF:['Vergroot video','Maak video toe'],SW:['Panua video','Funga video'],HA:['Faɗaɗa bidiyo','Rufe bidiyo'],AM:['ቪዲዮውን አስፋ','ቪዲዮውን ዝጋ']
};
const gallery=d.getElementById('pg-mcp-client-demos'),modal=d.getElementById('pg-mcp-video-lightbox'),player=d.getElementById('pg-mcp-lightbox-player'),title=d.getElementById('pg-mcp-video-title'),close=d.getElementById('pg-mcp-video-close');
if(!gallery||!modal||typeof modal.showModal!=='function')return;
let sourceVideo=null,opener=null,seekTo=0;
const buttons=[];
function updateLabels(){
 const code=String(w._pgI18n?.curLang?.()||new URL(location.href).searchParams.get('lang')||'EN').toUpperCase().replace(/-/g,'_');
 const labels=copy[code]||copy.EN;
 buttons.forEach(({button,label,name})=>{label.textContent=labels[0];button.setAttribute('aria-label',labels[0]+': '+name);});
 close.setAttribute('aria-label',labels[1]);close.title=labels[1];modal.dataset.lightboxLanguage=copy[code]?code:'EN';
}
function refresh(){updateLabels();setTimeout(updateLabels,120);setTimeout(updateLabels,400);}
function show(video,name,button){
 if(modal.open)return;
 sourceVideo=video;opener=button;seekTo=video.currentTime||0;
 gallery.querySelectorAll('video').forEach(v=>v.pause());
 title.textContent=name;player.setAttribute('aria-label',name);
 player.poster=video.getAttribute('poster')||'';
 player.src=video.querySelector('source').src;
 modal.showModal();d.documentElement.classList.add('pg-mcp-lightbox-open');close.focus();
 player.play().catch(()=>{});
}
player.addEventListener('loadedmetadata',()=>{if(seekTo>0&&seekTo<player.duration)player.currentTime=seekTo;});
gallery.querySelectorAll('.pg-mcp-demo-grid article').forEach(article=>{
 const video=article.querySelector('video'),name=article.querySelector('h4').textContent.trim();
 const button=d.createElement('button'),icon=d.createElement('span'),label=d.createElement('span');
 button.type='button';button.className='pg-mcp-demo-expand';button.dataset.pgLightboxOpen='';button.setAttribute('aria-haspopup','dialog');button.setAttribute('aria-controls',modal.id);button.setAttribute('data-no-translate','');
 icon.textContent='⤢';icon.setAttribute('aria-hidden','true');button.append(icon,label);article.append(button);buttons.push({button,label,name});button.addEventListener('click',()=>show(video,name,button));
});
close.addEventListener('click',()=>modal.close());
modal.addEventListener('click',event=>{if(event.target===modal)modal.close();});
modal.addEventListener('close',()=>{
 const time=player.currentTime;
 player.pause();player.removeAttribute('src');player.removeAttribute('poster');player.load();
 if(sourceVideo&&Number.isFinite(time)&&sourceVideo.readyState>=1&&time<sourceVideo.duration)sourceVideo.currentTime=time;
 sourceVideo=null;d.documentElement.classList.remove('pg-mcp-lightbox-open');opener?.focus({preventScroll:true});opener=null;
});
w.addEventListener('pg:languagechange',refresh);w.addEventListener('pageshow',refresh);refresh();
})(window,document);
