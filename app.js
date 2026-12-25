(() => {
  const $ = (id) => document.getElementById(id);
  const toast = (message) => {
    const el = $("toast"); el.textContent = message; el.classList.add("show");
    clearTimeout(toast.timer); toast.timer = setTimeout(() => el.classList.remove("show"), 2600);
  };
  const showScreen = (id) => {
    document.querySelectorAll(".screen").forEach(s => s.classList.toggle("active", s.id === id));
    window.scrollTo({top:0, behavior:"smooth"});
  };
  document.querySelectorAll("[data-screen]").forEach(btn => btn.addEventListener("click", () => showScreen(btn.dataset.screen)));
  $("homeLink").addEventListener("click", e => { e.preventDefault(); showScreen("homeScreen"); });
  $("accountButton").addEventListener("click", () => $("accountDialog").showModal());

  let supabase = null, user = null, currentChannel = null, currentRoomId = null;
  const cfg = window.LW_CONFIG || {};
  const configured = cfg.supabaseUrl && cfg.supabaseAnonKey &&
    !cfg.supabaseUrl.includes("YOUR-PROJECT") && !cfg.supabaseAnonKey.includes("YOUR_");
  if (configured && window.supabase?.createClient) {
    supabase = window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey);
    $("connectionLabel").textContent = "BULUT HAZIR";
    $("connectionDot").classList.add("connected");
    $("networkState").textContent = "Supabase yapılandırıldı. Hesapla giriş yaparak online özellikleri kullanabilirsin.";
    $("configStatus").textContent = "Supabase ayarları bulundu.";
    supabase.auth.getSession().then(({data}) => { user = data.session?.user || null; updateAccount(); });
    supabase.auth.onAuthStateChange((_event, session) => { user = session?.user || null; updateAccount(); });
  } else {
    $("networkState").textContent = "Supabase henüz yapılandırılmadı. config.js dosyasına proje URL'si ve Publishable key ekle.";
    $("configStatus").textContent = "config.js düzenlenmeli.";
  }
  function updateAccount() {
    $("accountButton").textContent = user ? "HESAP ✓" : "HESAP";
    if (user) $("authStatus").textContent = "Giriş yapıldı: " + user.email;
  }
  async function requireCloud() {
    if (!supabase) { toast("Önce config.js dosyasını Supabase bilgileriyle doldur."); return false; }
    if (!user) { $("accountDialog").showModal(); $("authStatus").textContent = "Online özellikler için giriş yap."; return false; }
    return true;
  }
  $("signUp").addEventListener("click", async () => {
    if (!supabase) return toast("Supabase yapılandırılmamış.");
    const email = $("authEmail").value.trim(), password = $("authPassword").value, username = $("authUsername").value.trim();
    if (!email || password.length < 6 || !username) return $("authStatus").textContent = "E-posta, en az 6 karakterli şifre ve kullanıcı adı gerekli.";
    const {data,error} = await supabase.auth.signUp({email,password,options:{data:{username}}});
    if (error) return $("authStatus").textContent = error.message;
    $("authStatus").textContent = data.session ? "Kayıt başarılı." : "Kayıt alındı. E-postanı doğrulaman gerekebilir.";
  });
  $("signIn").addEventListener("click", async () => {
    if (!supabase) return toast("Supabase yapılandırılmamış.");
    const {data,error} = await supabase.auth.signInWithPassword({email:$("authEmail").value.trim(),password:$("authPassword").value});
    if (error) return $("authStatus").textContent = error.message;
    user = data.user; updateAccount(); $("authStatus").textContent = "Giriş başarılı.";
  });

  // Camera capture: photo is kept in this browser tab only; no upload is performed.
  let cameraStream = null;
  $("cameraStart").addEventListener("click", async () => {
    if (!navigator.mediaDevices?.getUserMedia) return $("cameraStatus").textContent = "Bu tarayıcı kamera erişimini desteklemiyor. HTTPS bağlantısını kontrol et.";
    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({video:{facingMode:"user"},audio:false});
      $("faceVideo").srcObject = cameraStream; $("faceCapture").disabled = false;
      $("cameraStatus").textContent = "Kamera açık. Fotoğraf çekebilirsin.";
    } catch (e) { $("cameraStatus").textContent = "Kamera açılamadı: " + e.message; }
  });
  $("faceCapture").addEventListener("click", () => {
    const video = $("faceVideo"), canvas = $("faceCanvas");
    if (!video.videoWidth) return;
    canvas.width = video.videoWidth; canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video,0,0);
    const img = document.createElement("img"); img.src = canvas.toDataURL("image/jpeg",.82); img.alt = "Çekilen yüz fotoğrafı";
    $("facePreview").replaceChildren(img);
    $("cameraStatus").textContent = "Fotoğraf bu oturumda yerel önizleme olarak hazır. Henüz yüz kimliği eşleştirmesi yapılmıyor.";
  });
  function stopCamera() { if (cameraStream) cameraStream.getTracks().forEach(t => t.stop()); cameraStream = null; $("faceVideo").srcObject = null; $("faceCapture").disabled = true; }
  $("stopCamera").addEventListener("click", stopCamera);
  $("quickDuel").addEventListener("click", async () => {
    if (!await requireCloud()) return;
    const code = makeCode();
    const result = await createCloudRoom("1v1 düello", "duel", code);
    if (result) $("duelStatus").textContent = "Düello odası oluşturuldu. Kod: " + code;
  });

  function makeCode() { return Math.random().toString(36).slice(2,8).toUpperCase(); }
  async function createCloudRoom(name, mode, code) {
    if (!await requireCloud()) return false;
    const {data,error} = await supabase.from("rooms").insert({code, name, mode, host_id:user.id, status:"waiting"}).select().single();
    if (error) { toast("Oda oluşturulamadı: " + error.message); return false; }
    currentRoomId = data.id; await subscribeRoom(data.id);
    $("createdRoom").textContent = "ODA KODU: " + data.code;
    $("roomStatus").textContent = "Oda oluşturuldu: " + data.name + " (" + data.code + ")";
    toast("Oda oluşturuldu."); return true;
  }
  $("createRoom").addEventListener("click", async () => {
    const name = $("roomTitle").value.trim() || "Yeni savaş odası";
    await createCloudRoom(name,"multiplayer",makeCode());
  });
  $("joinRoom").addEventListener("click", async () => {
    if (!await requireCloud()) return;
    const code = $("joinCode").value.trim().toUpperCase();
    if (!code) return toast("Oda kodunu gir.");
    const {data,error} = await supabase.from("rooms").select("*").eq("code",code).eq("status","waiting").maybeSingle();
    if (error || !data) return $("roomStatus").textContent = "Oda bulunamadı veya artık katılıma açık değil.";
    currentRoomId = data.id; await subscribeRoom(data.id);
    $("roomStatus").textContent = "Odaya bağlandın: " + data.name + " (" + data.code + ")";
    toast("Odaya katıldın.");
  });
  async function subscribeRoom(roomId) {
    if (currentChannel) await supabase.removeChannel(currentChannel);
    currentChannel = supabase.channel("room-" + roomId, {config:{broadcast:{self:true}}});
    currentChannel.on("broadcast",{event:"player_event"},({payload}) => {
      $("roomPlayers").innerHTML = `<span class="player-pill">Olay: ${escapeHtml(payload.type || "veri")}</span>`;
    });
    currentChannel.subscribe(status => { if(status === "SUBSCRIBED") $("roomStatus").textContent += " · CANLI BAĞLANTI"; });
    await currentChannel.send({type:"broadcast",event:"player_event",payload:{type:"player_joined",user_id:user.id}});
  }
  $("leaveRoom").addEventListener("click", async () => {
    if (currentChannel && supabase) await supabase.removeChannel(currentChannel);
    currentChannel = null; currentRoomId = null; $("roomStatus").textContent = "Odadan ayrıldın."; $("roomPlayers").replaceChildren();
  });
  function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

  // Solo drone practice.
  let score=0, health=100, wave=1, ammo=30;
  function updateSolo(){ $("soloScore").textContent=String(score).padStart(3,"0"); $("soloHealth").textContent=health; $("waveValue").textContent=String(wave).padStart(2,"0"); $("ammoValue").textContent=`AMMO ${ammo} / 30`; }
  function moveDrone(){ const arena=$("droneArena"), drone=$("droneTarget"); const x=15+Math.random()*70, y=25+Math.random()*48; drone.style.left=x+"%"; drone.style.top=y+"%"; }
  $("droneTarget").addEventListener("click", e => { e.stopPropagation(); if(ammo<=0){toast("Şarjör boş. Yenile.");return;} ammo--; score+=10; if(score>0 && score%100===0) wave++; updateSolo(); moveDrone(); });
  $("droneArena").addEventListener("click", e => { if(e.target.id==="droneArena" || e.target.classList.contains("arena-cross")){ if(ammo>0){ammo--;health=Math.max(0,health-2);updateSolo();} }});
  $("reloadSolo").addEventListener("click",()=>{ammo=30;updateSolo();toast("Şarjör yenilendi.");});
  $("restartSolo").addEventListener("click",()=>{score=0;health=100;wave=1;ammo=30;updateSolo();moveDrone();});
  updateSolo();

  // Target practice.
  let shots=0,hits=0,targetBox=null;
  function updateTraining(){ $("shots").textContent=shots; $("hits").textContent=hits; $("accuracy").textContent=(shots?Math.round(hits/shots*100):0)+"%"; }
  function fireTraining(){ shots++; if(targetBox?.classList.contains("hit-ready")){hits++;targetBox.classList.remove("hit-ready");} else { const b=$("targetBoard").getBoundingClientRect(); const cx=innerWidth/2,cy=innerHeight/2; if(cx>=b.left&&cx<=b.right&&cy>=b.top&&cy<=b.bottom) hits++; } updateTraining(); }
  $("targetBoard").addEventListener("click",()=>{shots++;hits++;updateTraining();$("targetBoard").animate([{transform:"translate(-50%,-50%) scale(1)"},{transform:"translate(-50%,-50%) scale(.92)"},{transform:"translate(-50%,-50%) scale(1)"}],180);});
  $("fireTraining").addEventListener("click",fireTraining);
  $("resetTraining").addEventListener("click",()=>{shots=0;hits=0;updateTraining();});
  $("effectsToggle").addEventListener("change",e=>document.body.classList.toggle("no-effects",!e.target.checked));
  $("crosshairSize").addEventListener("input",e=>document.documentElement.style.setProperty("--cross-size",e.target.value+"px"));
})();
