const $ = (id) => document.getElementById(id);
const form = $("generatorForm");
let latest = null;
let toastTimer;

const ideaPool = [
  "A simple morning routine for a more productive day",
  "3 beginner-friendly tips to learn coding faster",
  "What nobody tells you about being a college student",
  "5 small habits that make a big difference",
  "My favourite apps for staying organised",
  "Common mistakes people make when starting a new hobby",
  "A quick confidence boost for anyone chasing a goal"
];

function showToast(message) {
  const toast = $("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2200);
}

function cleanTopic(topic) {
  return topic.trim().replace(/[.!?]+$/, "");
}

function makeScript(topic, tone, duration, language, audience) {
  const subject = cleanTopic(topic);
  const who = audience.trim() ? `, especially if you're ${audience.trim()}` : "";
  const hooks = {
    Engaging: `Wait! If ${subject.toLowerCase()} is on your mind, you need to hear this.`,
    Funny: `POV: You thought ${subject.toLowerCase()} would be easy. Plot twist!`,
    Educational: `Here's a simple way to understand ${subject.toLowerCase()} — without overcomplicating it.`,
    Motivational: `Your reminder today: you can make progress with ${subject.toLowerCase()}, one step at a time.`,
    Professional: `Let's break down ${subject.toLowerCase()} into a few practical takeaways.`,
    Storytelling: `I used to overlook this, but then I discovered something about ${subject.toLowerCase()}.`
  };
  const bodies = {
    Engaging: `First, start with one clear goal. Next, keep the process simple and focus on what actually matters. Finally, try it consistently and notice what works for you. Small, useful steps are easier to stick with${who}.`,
    Funny: `Step one: make a plan. Step two: feel motivated for exactly five minutes. Step three: remember that progress is not magic — it comes from showing up, learning and trying again. Keep it simple and give yourself room to improve!`,
    Educational: `Start with the basics. Break the topic into smaller steps, practise one step at a time, and use what you learn in a real situation. Review your progress and adjust your approach. That's how a confusing idea becomes easier to understand.`,
    Motivational: `Don't wait for the perfect moment. Choose one small action you can take today. Be patient with the learning process, stay consistent, and celebrate the progress you make. Your next step matters more than a perfect start.`,
    Professional: `Begin by identifying your main objective. Then choose a practical approach, focus on the highest-impact actions, and measure what changes. Keep refining your process based on what you learn.`,
    Storytelling: `At first, it can feel confusing to know where to begin. The turning point is keeping things simple: learn one useful thing, put it into practice, and build from there. That small shift can make the whole process feel more manageable.`
  };
  const ctas = {
    Engaging: "Save this Reel for later, and tell me which tip you'll try first!",
    Funny: "Follow for more real-life tips — and yes, we're figuring it out together!",
    Educational: "Follow for more simple explainers, and share this with someone who needs it.",
    Motivational: "Save this as your reminder to keep going. You've got this!",
    Professional: "Follow for more practical insights. Share your questions in the comments.",
    Storytelling: "Have you experienced this too? Share your story in the comments!"
  };
  let hook = hooks[tone] || hooks.Engaging;
  let body = bodies[tone] || bodies.Engaging;
  if (language === "Telugu-English") {
    hook = `Mawa, ${subject} gurinchi simple ga cheptha — ee point miss avvaku!`;
    body = `First, oka clear goal set chesuko. Next, topic ni small steps ga divide cheyyi. Prathi step ni practice cheyyi, tarvatha nee progress check chesuko. Consistency important — perfect ga start avvalsina avasaram ledu${who}.`;
  } else if (language === "Hindi-English") {
    hook = `Ek second! ${subject} ko simple way mein samajhte hain.`;
    body = `Sabse pehle ek clear goal choose karo. Phir topic ko chhote steps mein divide karo, ek-ek step practise karo, aur apni progress check karte raho. Simple rakho aur consistent raho${who}.`;
  }
  const seconds = Number(duration);
  const storyEnd = Math.max(8, seconds - 5);
  const caption = `A little reminder about ${subject.toLowerCase()} ✨\\nKeep it simple, stay consistent and take the next step.\\n\\nSave this for later!`;
  const tags = makeHashtags(subject);
  return {topic: subject, hook, body, cta: ctas[tone] || ctas.Engaging, caption, hashtags: tags, duration: seconds, bodyTiming: `3–${storyEnd} SEC`, tone, language};
}

function makeHashtags(topic) {
  const words = topic.toLowerCase().match(/[a-z0-9]+/g) || [];
  const clean = [...new Set(words.filter(w => w.length > 3).slice(0, 3))];
  const tags = ["#InstagramReels", "#ContentCreator", "#ReelIdeas", "#LearnOnInstagram"];
  clean.forEach(w => tags.unshift("#" + w));
  return tags.slice(0, 8).join(" ");
}

function renderScript(data) {
  latest = data;
  $("emptyState").classList.add("hidden");
  $("result").classList.remove("hidden");
  $("draftBadge").textContent = "SCRIPT READY";
  $("draftBadge").classList.add("ready");
  $("resultTopic").textContent = data.topic;
  $("hookText").textContent = data.hook;
  $("bodyText").textContent = data.body;
  $("ctaText").textContent = data.cta;
  $("bodyTiming").textContent = data.bodyTiming;
  $("captionText").textContent = data.caption;
  $("hashtagText").textContent = data.hashtags;
  $("output").scrollIntoView({behavior:"smooth", block:"nearest"});
}

async function requestScript(settings) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(settings)
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || "Could not generate the script.");
  return payload;
}

async function withGenerateState(button, task) {
  const original = button.innerHTML;
  button.disabled = true;
  button.classList.add("is-loading");
  button.innerHTML = '<span>✦</span> Creating with Gemini…';
  try { await task(); }
  catch (error) { showToast(error.message || "Something went wrong. Please try again."); }
  finally {
    button.disabled = false;
    button.classList.remove("is-loading");
    button.innerHTML = original;
  }
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const topic = $("topic").value.trim();
  if (!topic) { showToast("Please enter a Reel topic first."); $("topic").focus(); return; }
  const button = form.querySelector(".generate-btn");
  await withGenerateState(button, async () => {
    const data = await requestScript({
      topic, platform: $("platform").value, tone: $("tone").value,
      duration: $("duration").value, language: $("language").value,
      audience: $("audience").value
    });
    renderScript(data);
    showToast("Gemini created your script ✦");
  });
});

$("regenerate").addEventListener("click", async () => {
  if (!latest) return;
  const button = $("regenerate");
  const tones = ["Engaging", "Funny", "Educational", "Motivational", "Professional", "Storytelling"];
  const nextTone = tones[(tones.indexOf(latest.tone) + 1) % tones.length];
  await withGenerateState(button, async () => {
    const data = await requestScript({
      topic: latest.topic, platform: latest.platform || $("platform").value,
      tone: nextTone, duration: latest.duration, language: latest.language,
      audience: $("audience").value
    });
    $("tone").value = nextTone;
    renderScript(data);
    showToast(`New Gemini ${nextTone.toLowerCase()} version created.`);
  });
});

function fullScript(data) {
  return `REELSCRIPT AI — ${data.topic}\\n\\nHOOK (0–3 sec)\\n${data.hook}\\n\\nSTORY (${data.bodyTiming})\\n${data.body}\\n\\nCALL TO ACTION\\n${data.cta}\\n\\nCAPTION\\n${data.caption}\\n\\nHASHTAGS\\n${data.hashtags}`;
}
async function copyText(text) {
  try { await navigator.clipboard.writeText(text); showToast("Copied to clipboard!"); }
  catch { const area=document.createElement("textarea"); area.value=text; document.body.appendChild(area); area.select(); document.execCommand("copy"); area.remove(); showToast("Copied to clipboard!"); }
}
$("copyScript").addEventListener("click", () => { if(latest) copyText(fullScript(latest)); });
document.querySelectorAll("[data-copy]").forEach(btn => btn.addEventListener("click", () => copyText($(btn.dataset.copy).textContent)));

let supabaseClient = null;
let currentUser = null;
let savedCache = [];
let authMode = "login";

function getSaved() { return savedCache; }
function renderSaved() {
  const items = savedCache;
  $("savedCount").textContent = `${items.length} SAVED`;
  const list = $("savedList");
  if (!currentUser) {
    list.innerHTML = '<div class="saved-empty">Sign in to save scripts to your private cloud library.</div>';
    return;
  }
  if (!items.length) { list.innerHTML = '<div class="saved-empty">No saved scripts yet. Generate one and save it here.</div>'; return; }
  list.innerHTML = items.map((item, index) => `<div class="saved-item"><span class="panel-icon">✦</span><div><strong>${escapeHtml(item.topic)}</strong><small>${item.duration}s · ${escapeHtml(item.tone)} tone</small></div><button data-open="${index}">Open</button><button class="delete" data-delete="${index}">Delete</button></div>`).join("");
  list.querySelectorAll("[data-open]").forEach(btn => btn.addEventListener("click", () => { renderScript(items[Number(btn.dataset.open)]); $("studio").scrollIntoView({behavior:"smooth"}); }));
  list.querySelectorAll("[data-delete]").forEach(btn => btn.addEventListener("click", async () => {
    const item = items[Number(btn.dataset.delete)];
    const { error } = await supabaseClient.from("saved_scripts").delete().eq("id", item._dbId);
    if (error) { showToast("Could not delete saved script. Please try again."); return; }
    savedCache = savedCache.filter(x => x._dbId !== item._dbId); renderSaved(); showToast("Saved script deleted.");
  }));
}
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }
async function loadSavedScripts() {
  if (!currentUser || !supabaseClient) { savedCache = []; renderSaved(); return; }
  const { data, error } = await supabaseClient.from("saved_scripts").select("id,script,created_at").order("created_at", {ascending:false});
  if (error) { showToast("Saved scripts database not ready. Run the supplied SQL in Supabase."); savedCache = []; renderSaved(); return; }
  savedCache = (data || []).map(row => ({...row.script, _dbId: row.id})); renderSaved();
}
$("saveScript").addEventListener("click", async () => {
  if (!latest) return;
  if (!currentUser) { showToast("Please sign in before saving scripts."); openAuth("login"); return; }
  if (savedCache.some(item => item.topic === latest.topic && item.hook === latest.hook)) { showToast("This script is already saved."); return; }
  const scriptData = {...latest};
  const {data,error} = await supabaseClient.from("saved_scripts").insert({script:scriptData}).select("id,script,created_at").single();
  if (error) { showToast("Save failed. Check Supabase table and policies."); console.error("Save script error:", error); return; }
  savedCache.unshift({...data.script,_dbId:data.id}); renderSaved(); showToast("Saved to your cloud creative library.");
});
renderSaved();

// Supabase email/password authentication
function openAuth(mode="login") { authMode=mode; updateAuthModal(); $("authModal").classList.remove("hidden"); $("authEmail").focus(); }
function updateAuthModal() {
  const signup = authMode === "signup";
  $("authTitle").textContent = signup ? "Create your creator account" : "Welcome to ReelScript";
  $("authSubtitle").textContent = signup ? "Sign up to keep your scripts synced across devices." : "Sign in to save and sync your scripts.";
  $("nameField").classList.toggle("hidden", !signup);
  $("authPassword").autocomplete = signup ? "new-password" : "current-password";
  $("authSubmit").textContent = signup ? "Create account" : "Sign in";
  $("authSwitchText").textContent = signup ? "Already have an account?" : "New to ReelScript?";
  $("authSwitch").textContent = signup ? "Sign in" : "Create account";
}
function updateAccountUI() {
  const signedIn = Boolean(currentUser);
  const label = currentUser?.user_metadata?.full_name || currentUser?.email || "Creator workspace";
  $("accountName").textContent = signedIn ? label : "Guest workspace";
  $("accountState").textContent = signedIn ? "Signed in · cloud sync on" : "Sign in to sync scripts";
  $("userAvatar").textContent = signedIn ? String(label).trim().charAt(0).toUpperCase() : "R";
  $("accountBtn").textContent = signedIn ? "Logout" : "Login / Sign up";
  $("sidebarAuthBtn").textContent = signedIn ? "Logout" : "Login";
}
async function initSupabaseAuth() {
  try {
    const configRes = await fetch("/api/config"); const config = await configRes.json();
    if (!config.supabaseUrl || !config.supabaseAnonKey || !window.supabase?.createClient) {
      $("appStatus").textContent = "SUPABASE SETUP REQUIRED";
      showToast("Supabase config missing. Add URL and anon key to .env then restart."); return;
    }
    supabaseClient = window.supabase.createClient(config.supabaseUrl, config.supabaseAnonKey);
    const {data:{session}} = await supabaseClient.auth.getSession();
    currentUser = session?.user || null; updateAccountUI(); await loadSavedScripts();
    supabaseClient.auth.onAuthStateChange(async (_event, session) => {
      currentUser=session?.user || null; updateAccountUI(); await loadSavedScripts();
    });
    $("appStatus").textContent = "GEMINI · CLOUD SAVE";
  } catch (err) { console.error("Supabase init error:",err); $("appStatus").textContent="SUPABASE ERROR"; }
}
$("accountBtn").addEventListener("click", async () => { if (currentUser) await doLogout(); else openAuth("login"); });
$("sidebarAuthBtn").addEventListener("click", async () => { if (currentUser) await doLogout(); else openAuth("login"); });
$("authClose").addEventListener("click", () => $("authModal").classList.add("hidden"));
$("authModal").addEventListener("click", e => { if (e.target === $("authModal")) $("authModal").classList.add("hidden"); });
$("authSwitch").addEventListener("click", () => { authMode = authMode === "login" ? "signup" : "login"; updateAuthModal(); });
async function doLogout() {
  if (!supabaseClient) { showToast("Supabase is not configured yet."); return; }
  const {error}=await supabaseClient.auth.signOut(); if(error) { showToast("Logout failed."); return; }
  currentUser=null; savedCache=[]; updateAccountUI(); renderSaved(); showToast("Logged out.");
}
$("authForm").addEventListener("submit", async event => {
  event.preventDefault(); if (!supabaseClient) { showToast("Configure Supabase first."); return; }
  const submit=$("authSubmit"); submit.disabled=true;
  try {
    const email=$("authEmail").value.trim(); const password=$("authPassword").value;
    if(authMode === "signup") {
      const name=$("authName").value.trim();
      const {data,error}=await supabaseClient.auth.signUp({email,password,options:{data:{full_name:name}}});
      if(error) throw error;
      if(data.session) { currentUser=data.user; $("authModal").classList.add("hidden"); updateAccountUI(); await loadSavedScripts(); showToast("Account created and signed in!"); }
      else { showToast("Account created. Check your email to confirm, then sign in."); authMode="login"; updateAuthModal(); }
    } else {
      const {data,error}=await supabaseClient.auth.signInWithPassword({email,password}); if(error) throw error;
      currentUser=data.user; $("authModal").classList.add("hidden"); updateAccountUI(); await loadSavedScripts(); showToast("Signed in successfully.");
    }
  } catch(err) { showToast(err.message || "Authentication failed. Check your email and password."); }
  finally { submit.disabled=false; }
});
initSupabaseAuth();
document.querySelectorAll(".idea-card").forEach(card => card.addEventListener("click", () => {
  $("topic").value = card.dataset.idea;
  $("topic").focus();
  $("studio").scrollIntoView({behavior:"smooth"});
  showToast("Idea added. Choose your style and generate!");
}));
$("randomIdea").addEventListener("click", () => {
  $("topic").value = ideaPool[Math.floor(Math.random() * ideaPool.length)];
  $("studio").scrollIntoView({behavior:"smooth"});
  showToast("A fresh idea is waiting for you!");
});
$("themeBtn").addEventListener("click", () => { document.body.classList.toggle("light"); localStorage.setItem("reelscript-theme", document.body.classList.contains("light") ? "light" : "dark"); });
if (localStorage.getItem("reelscript-theme") === "light") document.body.classList.add("light");
$("menuBtn").addEventListener("click", () => $("sidebar").classList.toggle("open"));
document.querySelectorAll(".nav-item").forEach(link => link.addEventListener("click", () => { document.querySelectorAll(".nav-item").forEach(x => x.classList.remove("active")); link.classList.add("active"); $("sidebar").classList.remove("open"); }));


document.querySelectorAll(".platform-card").forEach(card => {
  card.addEventListener("click", () => {
    $("platform").value = card.dataset.platform;
    document.querySelectorAll(".platform-card").forEach(item => item.classList.toggle("selected", item === card));
    showToast(`${card.dataset.platform} selected.`);
  });
});
$("platform").addEventListener("change", () => {
  document.querySelectorAll(".platform-card").forEach(card => card.classList.toggle("selected", card.dataset.platform === $("platform").value));
});
