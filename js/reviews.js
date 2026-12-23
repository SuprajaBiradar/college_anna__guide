
import { db } from "./firebase.js";

import {
  collection,
  query,
  where,
  onSnapshot
} from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

(() => {
  const reviewsHost = document.querySelector("[data-approved-reviews]");
  const questionsHost = document.querySelector("[data-approved-questions]");

  if (!reviewsHost && !questionsHost) return;

  function showMessage(host, message) {
    host.replaceChildren();

    const div = document.createElement("div");
    div.className = "empty-state";
    div.textContent = message;

    host.appendChild(div);
  }

  function createCard(item, type) {
    const card = document.createElement("article");
    card.className = "review-item";

    const heading = document.createElement("h3");
    heading.textContent = `${item.name} · ${item.course}`;

    const meta = document.createElement("small");

    if (type === "review") {
      const rating = Math.max(0, Math.min(5, Number(item.rating || 0)));
      meta.textContent = "★".repeat(rating) + " · Approved review";
    } else {
      meta.textContent = item.response
        ? "Question · Answered by College Anna Guide"
        : "Published question";
    }

    const message = document.createElement("p");
    message.textContent = item.message || "";

    card.append(heading, meta, message);

    if (type === "question" && item.response) {
      const responseBox = document.createElement("div");
      responseBox.className = "team-response";

      const label = document.createElement("strong");
      label.textContent = "College Anna Guide response";

      const response = document.createElement("p");
      response.textContent = item.response;

      responseBox.append(label, response);
      card.appendChild(responseBox);
    }

    return card;
  }

  function listenForApproved(host, collectionName, type, emptyText) {
    if (!host) return;

    const approvedQuery = query(
      collection(db, collectionName),
      where("status", "==", "approved")
    );

    onSnapshot(
      approvedQuery,

      (snapshot) => {
        host.replaceChildren();

        if (snapshot.empty) {
          showMessage(host, emptyText);
          return;
        }

        // Sort newest first without requiring a composite index.
        const documents = snapshot.docs.slice().sort((a, b) => {
          const timeA = a.data().createdAt?.seconds || 0;
          const timeB = b.data().createdAt?.seconds || 0;
          return timeB - timeA;
        });

        documents.forEach((document) => {
          host.appendChild(createCard(document.data(), type));
        });

        console.log(
          `${collectionName}: ${documents.length} approved entries loaded.`
        );
      },

      (error) => {
        console.error(
          `Firebase ${collectionName} listener error:`,
          error.code,
          error.message
        );

        showMessage(
          host,
          "Unable to load published content. Please check Firebase permissions."
        );
      }
    );
  }

  // Live approved reviews
  listenForApproved(
    reviewsHost,
    "reviews",
    "review",
    "No approved reviews have been published yet."
  );

  // Live approved questions and team responses
  listenForApproved(
    questionsHost,
    "questions",
    "question",
    "No published questions are available yet."
  );

})();
