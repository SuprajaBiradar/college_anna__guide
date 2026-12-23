import { db } from "./firebase.js";
import { addDoc, collection, serverTimestamp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

(() => {
  const setStatus = (form, message, error = false) => {
    const el = form.querySelector(".form-status");
    if (el) { el.textContent = message; el.className = "form-status show" + (error ? " error" : ""); }
  };
  document.querySelectorAll("[data-public-form]").forEach(form => {
    form.addEventListener("submit", async event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const data = Object.fromEntries(new FormData(form).entries());
      const type = form.dataset.publicForm;
      const name = String(data.name || "").trim();
      const course = String(data.course || "").trim();
      const message = String(data.message || "").trim();
      const rating = Number(data.rating);
      if (!name || !course || !message || name.length > 60 || message.length > 1500 ||
          (type === "review" && (!Number.isInteger(rating) || rating < 1 || rating > 5))) {
        setStatus(form, "Please complete all fields correctly.", true); return;
      }
      const button = form.querySelector('button[type="submit"]');
      if (button) button.disabled = true;
      try {
        await addDoc(collection(db, type === "review" ? "reviews" : "questions"), {
          name, course, message, ...(type === "review" ? { rating } : {}),
          status: "pending", createdAt: serverTimestamp()
        });
        setStatus(form, "Thank you! Your submission was received and is awaiting administrator approval.");
        form.reset();
      } catch (error) {
        console.error(error);
        setStatus(form, "Submission failed. Please check your connection and try again.", true);
      } finally { if (button) button.disabled = false; }
    });
  });
})();
