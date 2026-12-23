import { auth, db } from "./firebase.js";
import { signInWithEmailAndPassword, signOut, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { collection, query, orderBy, onSnapshot, doc, updateDoc, deleteDoc } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const $ = selector => document.querySelector(selector);
const loginCard = $("#login-card"), moderation = $("#moderation"), form = $("#login-form"), queue = $("#queue");
const showError = message => { const el = form.querySelector(".form-status"); el.textContent = message; el.className = "form-status show error"; };

function renderItem(item, id, type) {
  const card = document.createElement("article"); card.className = "review-item";
  const title = document.createElement("h3"); title.textContent = `${type.toUpperCase()} · ${item.name} · ${item.course}`;
  const meta = document.createElement("small");
  meta.textContent = `${item.createdAt?.toDate ? item.createdAt.toDate().toLocaleString() : "Recently submitted"}${item.rating ? " · " + item.rating + "/5" : ""} · ${item.status}`;
  const message = document.createElement("p"); message.textContent = item.message || "";
  const actions = document.createElement("div"); actions.className = "admin-actions";
  if (item.status !== "approved") {
    const approve = document.createElement("button"); approve.className = "btn small"; approve.textContent = "Approve & publish";
    approve.addEventListener("click", async () => { approve.disabled = true; try { await updateDoc(doc(db,type,id), {status:"approved"}); } catch(e) { alert(e.message); approve.disabled=false; } });
    actions.append(approve);
  }
  if (type === "questions") {
    const reply = document.createElement("textarea"); reply.className = "admin-reply"; reply.maxLength = 1500; reply.placeholder = "Write the team response (optional)…"; reply.value = item.response || "";
    const save = document.createElement("button"); save.className = "btn small"; save.textContent = "Save response & publish";
    save.addEventListener("click", async () => { save.disabled=true; try { await updateDoc(doc(db,type,id), {response:reply.value.trim(),status:"approved"}); } catch(e) { alert(e.message); save.disabled=false; } });
    card.append(reply); actions.append(save);
  }
  const remove = document.createElement("button"); remove.className = "btn small outline"; remove.textContent = "Delete";
  remove.addEventListener("click", async () => { if (!confirm("Delete this submission?")) return; remove.disabled=true; try { await deleteDoc(doc(db,type,id)); } catch(e) { alert(e.message); remove.disabled=false; } });
  actions.append(remove); card.append(title,meta,message,actions); return card;
}

let unsubscribers = [];
function watchQueue() {
  unsubscribers.forEach(unsub => unsub()); unsubscribers = [];
  queue.replaceChildren(); queue.textContent = "Listening for live submissions…";
  const all = [];
  const redraw = () => {
    queue.replaceChildren();
    const items = all.slice().sort((a,b)=>(b.createdAt?.seconds||0)-(a.createdAt?.seconds||0));
    if (!items.length) { queue.className="empty-state"; queue.textContent="No reviews or questions have been submitted yet."; return; }
    queue.className="";
    items.forEach(x => queue.append(renderItem(x.data,x.id,x.type)));
  };
  for (const type of ["reviews","questions"]) {
    const q = query(collection(db,type),orderBy("createdAt","desc"));
    const unsub = onSnapshot(q, snap => {
      for (let i=all.length-1;i>=0;i--) if(all[i].type===type) all.splice(i,1);
      snap.forEach(d => all.push({id:d.id,type,data:d.data(),createdAt:d.data().createdAt}));
      redraw();
    }, err => { console.error(err); queue.className="empty-state"; queue.textContent="Unable to load submissions. Check the published Firestore Rules and administrator email."; });
    unsubscribers.push(unsub);
  }
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  try { await signInWithEmailAndPassword(auth,$("#admin-email").value.trim(),$("#admin-password").value); }
  catch(error) { showError(error.message); }
});
$("#logout").addEventListener("click", async () => { unsubscribers.forEach(fn=>fn()); unsubscribers=[]; await signOut(auth); });
onAuthStateChanged(auth,user => {
  if (user) { loginCard.classList.add("hidden"); moderation.classList.remove("hidden"); watchQueue(); }
  else { unsubscribers.forEach(fn=>fn()); unsubscribers=[]; moderation.classList.add("hidden"); loginCard.classList.remove("hidden"); }
});
