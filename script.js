const songs = [
 {id:1,title:"Midnight Drive",artist:"Neon Avenue",duration:"4:02",art:"🌃",class:"art1",url:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3"},
 {id:2,title:"Ocean Lights",artist:"Luna Waves",duration:"3:45",art:"🌊",class:"art2",url:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-2.mp3"},
 {id:3,title:"Electric Dreams",artist:"The Signals",duration:"5:01",art:"⚡",class:"art3",url:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-3.mp3"},
 {id:4,title:"Golden Hour",artist:"Mellow State",duration:"4:21",art:"🌅",class:"art4",url:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-4.mp3"},
 {id:5,title:"Afterglow",artist:"Nova Sky",duration:"3:58",art:"✨",class:"art5",url:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-5.mp3"},
 {id:6,title:"Lost in Motion",artist:"Velvet Echo",duration:"4:36",art:"🎧",class:"art6",url:"https://www.soundhelix.com/examples/mp3/SoundHelix-Song-6.mp3"}
];

const audio=document.getElementById("audio"), list=document.getElementById("songList");
const favList=document.getElementById("favoriteList"), recentList=document.getElementById("recentList");
const playBtn=document.getElementById("playBtn"), progress=document.getElementById("progress");
let currentIndex=0, shuffle=false, repeat=false;
let favorites=JSON.parse(localStorage.getItem("mwFavorites")||"[]");
let recent=JSON.parse(localStorage.getItem("mwRecent")||"[]");

function renderSongs(target, data){
  target.innerHTML = data.length ? data.map(s=>`
    <div class="song">
      <div class="art ${s.class}">${s.art}</div>
      <div class="song-info"><strong>${s.title}</strong><span>${s.artist}</span></div>
      <button class="small-btn ${favorites.includes(s.id)?"liked":""}" onclick="toggleFavorite(${s.id})" title="Favorite">♥</button>
      <span class="song-time">${s.duration}</span>
      <button class="play-small" onclick="loadSong(${s.id-1},true)">▶</button>
    </div>`).join("") : `<div class="empty">No tracks here yet.</div>`;
}
function renderAll(){
  const q=document.getElementById("searchInput").value.toLowerCase().trim();
  const filtered=songs.filter(s=>(s.title+" "+s.artist).toLowerCase().includes(q));
  renderSongs(list,filtered);
  renderSongs(favList,songs.filter(s=>favorites.includes(s.id)));
  renderSongs(recentList,recent.map(id=>songs.find(s=>s.id===id)).filter(Boolean));
  document.getElementById("trackCount").textContent=filtered.length+" tracks";
}
function toggleFavorite(id){
  favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
  localStorage.setItem("mwFavorites",JSON.stringify(favorites)); renderAll();
}
function loadSong(index,autoplay=false){
  currentIndex=(index+songs.length)%songs.length;
  const s=songs[currentIndex];
  audio.src=s.url; audio.load();
  document.getElementById("playerTitle").textContent=s.title;
  document.getElementById("playerArtist").textContent=s.artist;
  document.getElementById("playerArt").textContent=s.art;
  recent=[s.id,...recent.filter(x=>x!==s.id)].slice(0,8);
  localStorage.setItem("mwRecent",JSON.stringify(recent)); renderAll();
  if(autoplay) audio.play().catch(()=>{});
}
function togglePlay(){
  if(!audio.src) loadSong(0);
  if(audio.paused) audio.play(); else audio.pause();
}
function fmt(sec){if(!isFinite(sec))return"0:00"; return Math.floor(sec/60)+":"+String(Math.floor(sec%60)).padStart(2,"0")}
playBtn.onclick=togglePlay;
document.getElementById("heroPlay").onclick=()=>{loadSong(0,true)};
document.getElementById("prevBtn").onclick=()=>loadSong(currentIndex-1,true);
document.getElementById("nextBtn").onclick=()=>nextSong();
document.getElementById("shuffleBtn").onclick=()=>{shuffle=!shuffle;document.getElementById("shuffleBtn").style.color=shuffle?"var(--accent)":""};
document.getElementById("repeatBtn").onclick=()=>{repeat=!repeat;document.getElementById("repeatBtn").style.color=repeat?"var(--accent)":""};
function nextSong(){
  if(shuffle) currentIndex=Math.floor(Math.random()*songs.length); else currentIndex++;
  loadSong(currentIndex,true);
}
audio.addEventListener("play",()=>playBtn.textContent="Ⅱ");
audio.addEventListener("pause",()=>playBtn.textContent="▶");
audio.addEventListener("loadedmetadata",()=>{document.getElementById("duration").textContent=fmt(audio.duration)});
audio.addEventListener("timeupdate",()=>{
  progress.value=audio.duration?(audio.currentTime/audio.duration)*100:0;
  document.getElementById("currentTime").textContent=fmt(audio.currentTime);
});
audio.addEventListener("ended",()=>repeat?loadSong(currentIndex,true):nextSong());
progress.addEventListener("input",()=>{if(audio.duration)audio.currentTime=(progress.value/100)*audio.duration});
document.getElementById("volume").addEventListener("input",e=>audio.volume=e.target.value);
document.getElementById("searchInput").addEventListener("input",renderAll);
document.getElementById("themeBtn").onclick=()=>{document.body.classList.toggle("light");localStorage.setItem("mwTheme",document.body.classList.contains("light")?"light":"dark")};
if(localStorage.getItem("mwTheme")==="light")document.body.classList.add("light");
document.querySelectorAll(".nav-item").forEach(btn=>btn.onclick=()=>{
 document.querySelectorAll(".nav-item").forEach(b=>b.classList.remove("active"));btn.classList.add("active");
 document.querySelectorAll(".section").forEach(s=>s.classList.remove("active-section"));
 document.getElementById(btn.dataset.section).classList.add("active-section");
});
document.getElementById("createPlaylist").onclick=()=>alert("Playlist feature ready for backend integration. Your favorites are already saved locally!");
audio.volume=.8;
renderAll();
