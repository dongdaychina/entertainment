const CATALOG_URL = "books.json";
const $ = (id) => document.getElementById(id);
let books = [], selectedBook = null, rendition = null, bookInstance = null, readerFont = 18, readerDark = false;
const colors = ["#8d5146","#53665c","#5a607d","#a17a4c","#6e586e","#4f6c75"];
$("year").textContent = new Date().getFullYear();

async function loadCatalog(){
  try {
    const res = await fetch(CATALOG_URL + "?v=" + Date.now());
    if(!res.ok) throw new Error("catalog");
    const data = await res.json();
    books = Array.isArray(data.books) ? data.books : [];
    renderFilters(); renderBooks();
  } catch(e) {
    $("bookGrid").innerHTML = '<div class="empty-state">Chưa tải được danh mục. Hãy kiểm tra file books.json.</div>';
    $("bookCount").textContent = "Không thể tải dữ liệu";
  }
}
function renderFilters(){
  const cats = [...new Set(books.map(b=>b.category).filter(Boolean))].sort();
  $("categoryFilter").innerHTML = '<option value="">Tất cả thể loại</option>' + cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join("");
}
function esc(s=""){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function renderBooks(){
  const q=$("searchInput").value.trim().toLocaleLowerCase("vi"), cat=$("categoryFilter").value, sort=$("sortFilter").value;
  let list=books.filter(b=>(!cat||b.category===cat)&&[b.title,b.author,b.description,b.category].join(" ").toLocaleLowerCase("vi").includes(q));
  if(sort==="title") list.sort((a,b)=>a.title.localeCompare(b.title,"vi")); else list.sort((a,b)=>(b.updated||"").localeCompare(a.updated||""));
  $("bookCount").textContent=`${list.length} đầu sách`;
  $("bookGrid").innerHTML=list.length?list.map((b)=>{const i=books.indexOf(b), color=b.color||colors[i%colors.length];return `<article class="book-card" data-index="${i}"><div class="book-art" style="--cover:${esc(color)}"><span>${esc((b.title||"D").slice(0,1))}</span>${b.cover?`<img src="${esc(b.cover)}" alt="" loading="lazy">`:""}<small class="book-type">EPUB</small></div><div class="book-info"><div class="book-category">${esc((b.category||"TRUYỆN").toUpperCase())}</div><h3>${esc(b.title)}</h3><div class="book-author">${esc(b.author||"Chưa rõ tác giả")}</div></div></article>`}).join(""):'';
  $("emptyState").classList.toggle("hidden",list.length!==0);
  document.querySelectorAll(".book-card").forEach(el=>el.addEventListener("click",()=>showDetail(books[+el.dataset.index])));
}
function showDetail(b){
  selectedBook=b; const color=b.color||colors[books.indexOf(b)%colors.length];
  $("detailCover").style.setProperty("--cover",color);
  $("detailCover").innerHTML=b.cover?`<img src="${esc(b.cover)}" alt="Bìa ${esc(b.title)}">`:`<span>${esc((b.title||"D").slice(0,1))}</span>`;
  $("detailCategory").textContent=(b.category||"TRUYỆN EPUB").toUpperCase();
  $("detailTitle").textContent=b.title;$("detailAuthor").textContent=b.author||"Chưa rõ tác giả";
  $("detailDescription").textContent=b.description||"Chưa có mô tả cho cuốn sách này.";
  $("detailMeta").textContent=[b.language||"Tiếng Việt",b.fileSize||"EPUB"].join(" · ");
  $("downloadBtn").href=b.file;$("downloadBtn").setAttribute("download",(b.title||"truyen")+".epub");
  $("readBtn").disabled=!b.file;$("detailModal").classList.remove("hidden");
}
function closeDetail(){$("detailModal").classList.add("hidden")}
document.querySelectorAll("[data-close]").forEach(el=>el.addEventListener("click",closeDetail));
$("readBtn").addEventListener("click",()=>{if(selectedBook?.file)openReader(selectedBook)});
async function openReader(b){
  closeDetail();$("reader").classList.remove("hidden");readerDark=false;$("reader").classList.remove("dark");$("readerTitle").textContent=b.title;
  $("progressText").textContent="Đang mở sách…";$("chapterLabel").textContent="";
  if(rendition){try{rendition.destroy()}catch(e){}}
  $("epubView").innerHTML="";
  try{
    if(typeof ePub !== "function") throw new Error("Không tải được EPUB.js. Hãy kiểm tra kết nối Internet.");
    bookInstance=ePub(b.file);
    bookInstance.on("failed", err=>console.error("EPUB load failed:",err));
    rendition=bookInstance.renderTo("epubView",{width:"100%",height:"100%",spread:"none",flow:"paginated",allowScriptedContent:false});
    rendition.themes.default({"html":{"background":"transparent"},"body":{"font-family":"Georgia, 'Times New Roman', serif","font-size":"100%","line-height":"1.75","color":"#24231f","background":"transparent","padding":"0 7%","max-width":"42em","margin":"0 auto"},"p":{"margin":"0 0 1.1em","text-indent":"1.4em"},"h1,h2,h3":{"font-family":"Georgia, serif","line-height":"1.35","font-weight":"600"},"img":{"max-width":"100%","height":"auto"}});
    rendition.themes.fontSize(readerFont+"px");
    await rendition.display();
    const saved=localStorage.getItem("epub-progress-"+(b.id||b.title));
    if(saved) await rendition.display(saved);
    rendition.on("relocated",loc=>{
      const pct=Math.round((loc.start.percentage||0)*100);
      $("progressText").textContent=pct+"%";
      $("progressBar").style.width=pct+"%";
      $("chapterLabel").textContent=loc.start.displayed?`Trang ${loc.start.displayed.page} / ${loc.start.displayed.total}`:"";
      if(loc.start.cfi)localStorage.setItem("epub-progress-"+(b.id||b.title),loc.start.cfi);
    });
    rendition.on("rendered",()=>{});
  }catch(e){
    console.error("Không thể mở EPUB:",e);
    $("epubView").innerHTML='<div class="reader-error"><strong>Không thể mở cuốn sách này.</strong><br>'+esc(e && e.message ? e.message : "Hãy kiểm tra đường dẫn EPUB, quyền truy cập công khai và kết nối Internet.")+'</div>';
    $("progressText").textContent="Không thể tải sách";
    rendition=null;
  }
}
$("closeReader").onclick=()=>{$("reader").classList.add("hidden");if(rendition){try{rendition.destroy()}catch(e){}rendition=null}};
$("prevPage").onclick=()=>rendition?.prev();$("nextPage").onclick=()=>rendition?.next();
$("prevChapter").onclick=()=>rendition?.prev();$("nextChapter").onclick=()=>rendition?.next();
$("fontDown").onclick=()=>{readerFont=Math.max(13,readerFont-1);rendition?.themes.fontSize(readerFont+"px")};
$("fontUp").onclick=()=>{readerFont=Math.min(30,readerFont+1);rendition?.themes.fontSize(readerFont+"px")};
$("readerTheme").onclick=()=>{
  readerDark=!readerDark;$("reader").classList.toggle("dark",readerDark);
  if(rendition){rendition.themes.override("color",readerDark?"#e4e2da":"#24231f");rendition.themes.override("background",readerDark?"#202321":"#fffefa");}
};
$("themeToggle").onclick=()=>{document.body.classList.toggle("night");$("themeToggle").textContent=document.body.classList.contains("night")?"☀":"☾"};
$("searchInput").addEventListener("input",renderBooks);$("categoryFilter").addEventListener("change",renderBooks);$("sortFilter").addEventListener("change",renderBooks);
document.addEventListener("keydown",e=>{if(e.key==="Escape"){closeDetail();$("reader").classList.add("hidden")}});

// Nhạc nền: danh sách công khai được quản lý trong music.json.
let playlist = [], localObjectUrl = null, currentTrack = "";
const audio = $("backgroundAudio");
async function loadMusic(){
  try {
    const res = await fetch("music.json?v=" + Date.now());
    if(!res.ok) throw new Error("music list");
    const data = await res.json();
    playlist = Array.isArray(data.tracks) ? data.tracks.filter(t=>t && t.title && t.file) : [];
  } catch(e) { playlist = []; }
  const select = $("musicSelect");
  select.innerHTML = '<option value="">' + (playlist.length ? 'Chọn một bản nhạc' : 'Chưa có nhạc — thêm trong music.json') + '</option>' +
    playlist.map((t,i)=>`<option value="${i}">${esc(t.title)}${t.artist?' — '+esc(t.artist):''}</option>`).join("");
  $("musicPlay").disabled = playlist.length === 0;
  const saved = localStorage.getItem("ddc-music-track");
  if(saved !== null && playlist[Number(saved)]) { select.value = saved; setTrack(playlist[Number(saved)].file, playlist[Number(saved)].title); }
}
function setTrack(src,title){
  if(!src) return;
  audio.pause(); audio.src = src; audio.load(); currentTrack = src;
  $("musicStatus").textContent = title || "Nhạc nền";
  $("musicPlay").textContent = "▶ Phát";
}
$("musicSelect").addEventListener("change", e=>{
  const i = e.target.value;
  if(i === "") { audio.pause(); audio.removeAttribute("src"); currentTrack=""; $("musicStatus").textContent="Đã tắt nhạc"; $("musicPlay").textContent="▶ Phát"; return; }
  const track = playlist[Number(i)]; if(!track) return;
  localStorage.setItem("ddc-music-track", i); setTrack(track.file, track.title);
  audio.play().then(()=>{$("musicPlay").textContent="Ⅱ Tạm dừng"}).catch(()=>{$("musicStatus").textContent="Nhấn Phát để bắt đầu nghe"});
});
$("musicPlay").addEventListener("click", async ()=>{
  if(!audio.src) {
    const track=playlist[Number($("musicSelect").value)]; if(!track) return;
    setTrack(track.file,track.title);
  }
  if(audio.paused){try{await audio.play();$("musicPlay").textContent="Ⅱ Tạm dừng"}catch(e){$("musicStatus").textContent="Không phát được — kiểm tra file nhạc"}}
  else {audio.pause();$("musicPlay").textContent="▶ Phát"}
});
$("musicVolume").value=localStorage.getItem("ddc-music-volume") || "0.25";
audio.volume=Number($("musicVolume").value);
$("musicVolume").addEventListener("input",e=>{audio.volume=Number(e.target.value);localStorage.setItem("ddc-music-volume",e.target.value)});
audio.addEventListener("ended",()=>{$("musicPlay").textContent="▶ Phát"});
audio.addEventListener("pause",()=>{$("musicPlay").textContent="▶ Phát"});
audio.addEventListener("play",()=>{$("musicPlay").textContent="Ⅱ Tạm dừng"});
$("localMusicFile").addEventListener("change",e=>{
  const file=e.target.files && e.target.files[0]; if(!file) return;
  if(localObjectUrl) URL.revokeObjectURL(localObjectUrl);
  localObjectUrl=URL.createObjectURL(file); setTrack(localObjectUrl,file.name);
  $("musicSelect").value=""; $("musicPlay").disabled=false;
  audio.play().then(()=>{$("musicPlay").textContent="Ⅱ Tạm dừng"}).catch(()=>{$("musicStatus").textContent="Nhấn Phát để bắt đầu nghe"});
});
$("musicCollapse").addEventListener("click",()=>{
  const collapsed=$("musicPlayer").classList.toggle("collapsed");
  $("musicCollapse").textContent=collapsed?"＋":"−";
});

loadCatalog();
loadMusic();
