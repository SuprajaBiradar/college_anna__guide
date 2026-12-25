import {auth, db} from './firebase.js';

import {
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';

import {
  collection,
  onSnapshot,
  doc,
  updateDoc,
  deleteDoc,
} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';

// -------------------------------------
// ELEMENTS
// -------------------------------------

const $ = selector => document.querySelector (selector);

const loginCard = $ ('#login-card');
const moderation = $ ('#moderation');
const form = $ ('#login-form');
const queue = $ ('#queue');

const datePreset = $ ('#date-preset');
const dateFrom = $ ('#date-from');
const dateTo = $ ('#date-to');
const searchInput = $ ('#admin-search');

let submissions = [];
let activeStatus = 'all';
let unsubscribers = [];
const loadErrors = new Set ();

// -------------------------------------
// LOGIN ERROR
// -------------------------------------

function showLoginError (message) {
  const status = form.querySelector ('.form-status');
  status.textContent = message;
  status.className = 'form-status show error';
}

// -------------------------------------
// DATE HELPERS
// -------------------------------------

function createdMillis (item) {
  const value = item.createdAt;

  if (!value) return 0;

  if (typeof value.toMillis === 'function') {
    return value.toMillis ();
  }

  if (typeof value.seconds === 'number') {
    return value.seconds * 1000;
  }

  const parsed = new Date (value).getTime ();
  return Number.isNaN (parsed) ? 0 : parsed;
}

function formatDate (value) {
  const timestamp = createdMillis ({createdAt: value});

  if (!timestamp) return 'Date unavailable';

  return new Date (timestamp).toLocaleString ([], {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
}

// -------------------------------------
// BUTTON CREATION
// -------------------------------------

function makeButton (label, className, handler) {
  const button = document.createElement ('button');

  button.type = 'button';
  button.className = className;
  button.textContent = label;

  button.addEventListener ('click', handler);

  return button;
}

// -------------------------------------
// UPDATE SUBMISSION STATUS
// -------------------------------------

async function changeStatus (type, id, status, button) {
  button.disabled = true;

  try {
    await updateDoc (doc (db, type, id), {
      status: status,
    });
  } catch (error) {
    console.error ('Status update failed:', error);

    alert ('Unable to update submission: ' + error.message);

    button.disabled = false;
  }
}

// -------------------------------------
// RENDER SUBMISSION CARD
// -------------------------------------

function renderItem (entry) {
  const {id, type, data} = entry;

  const card = document.createElement ('article');
  card.className = 'admin-submission-card';

  const content = document.createElement ('div');
  content.className = 'admin-card-content';

  // Header
  const top = document.createElement ('div');
  top.className = 'admin-card-top';

  const titleWrap = document.createElement ('div');

  const title = document.createElement ('h3');

  title.textContent = `${type === 'reviews' ? 'Review' : 'Question'} · ${data.name || 'Anonymous'}`;

  const meta = document.createElement ('p');
  meta.className = 'admin-card-meta';

  meta.textContent = `${data.course || 'General'} · ${formatDate (data.createdAt)}`;

  titleWrap.append (title, meta);

  // Status
  const status = document.createElement ('span');

  status.className = `admin-status status-${data.status || 'pending'}`;

  status.textContent = data.status || 'pending';

  top.append (titleWrap, status);
  content.append (top);

  // Rating
  if (type === 'reviews' && data.rating) {
    const rating = document.createElement ('div');

    rating.className = 'admin-rating';

    const stars = Math.max (0, Math.min (5, Number (data.rating)));

    rating.textContent = `${'★'.repeat (stars)} ${data.rating}/5`;

    content.append (rating);
  }

  // Message
  const message = document.createElement ('p');

  message.className = 'admin-submission-message';
  message.textContent = data.message || '';

  content.append (message);

  // Question response
  if (type === 'questions') {
    const replyLabel = document.createElement ('label');

    replyLabel.className = 'admin-reply-label';
    replyLabel.textContent = 'Team response';

    const reply = document.createElement ('textarea');

    reply.className = 'admin-reply';
    reply.maxLength = 1500;
    reply.placeholder = 'Write an answer for this question...';
    reply.value = data.response || '';

    replyLabel.append (reply);
    content.append (replyLabel);

    const saveReply = makeButton (
      'Save response & approve',
      'btn small admin-primary-action',
      async () => {
        saveReply.disabled = true;

        try {
          await updateDoc (doc (db, type, id), {
            response: reply.value.trim (),
            status: 'approved',
          });
        } catch (error) {
          alert ('Unable to save response: ' + error.message);
          saveReply.disabled = false;
        }
      }
    );

    content.append (saveReply);
  }

  // Actions
  const actions = document.createElement ('div');

  actions.className = 'admin-card-actions';

  if (data.status !== 'approved') {
    actions.append (
      makeButton ('Approve & publish', 'btn small', event =>
        changeStatus (type, id, 'approved', event.currentTarget)
      )
    );
  } else {
    actions.append (
      makeButton ('Move to pending', 'btn outline small', event =>
        changeStatus (type, id, 'pending', event.currentTarget)
      )
    );
  }

  if (data.status !== 'rejected') {
    actions.append (
      makeButton ('Reject', 'btn danger small', event =>
        changeStatus (type, id, 'rejected', event.currentTarget)
      )
    );
  } else {
    actions.append (
      makeButton ('Restore to pending', 'btn outline small', event =>
        changeStatus (type, id, 'pending', event.currentTarget)
      )
    );
  }

  // Delete
  actions.append (
    makeButton ('Delete', 'btn outline small', async event => {
      if (
        !confirm ('Permanently delete this submission? This cannot be undone.')
      )
        return;

      const button = event.currentTarget;
      button.disabled = true;

      try {
        await deleteDoc (doc (db, type, id));
      } catch (error) {
        alert ('Unable to delete: ' + error.message);
        button.disabled = false;
      }
    })
  );

  content.append (actions);
  card.append (content);

  return card;
}

// -------------------------------------
// DATE FILTER
// -------------------------------------

function getDateBounds () {
  const preset = datePreset.value;

  if (preset === 'all') {
    return {from: null, to: null};
  }

  if (preset === 'custom') {
    const from = dateFrom.value
      ? new Date (`${dateFrom.value}T00:00:00`).getTime ()
      : null;

    const to = dateTo.value
      ? new Date (`${dateTo.value}T23:59:59.999`).getTime ()
      : null;

    return {from, to};
  }

  const now = new Date ();
  const end = now.getTime ();

  if (preset === 'today') {
    const start = new Date (
      now.getFullYear (),
      now.getMonth (),
      now.getDate ()
    ).getTime ();

    return {from: start, to: end};
  }

  const days = Number (preset);

  return {
    from: end - days * 24 * 60 * 60 * 1000,
    to: end,
  };
}

// -------------------------------------
// SEARCH AND FILTER
// -------------------------------------

function getFilteredEntries () {
  const {from, to} = getDateBounds ();

  const term = searchInput.value.trim ().toLowerCase ();

  return submissions
    .filter (entry => {
      const timestamp = createdMillis (entry.data);

      if (from !== null && timestamp < from) return false;
      if (to !== null && timestamp > to) return false;

      if (!term) return true;

      const haystack = [
        entry.data.name,
        entry.data.course,
        entry.data.message,
        entry.data.response,
      ]
        .join (' ')
        .toLowerCase ();

      return haystack.includes (term);
    })
    .sort ((a, b) => createdMillis (b.data) - createdMillis (a.data));
}

// -------------------------------------
// RENDER DASHBOARD
// -------------------------------------

function renderQueue () {
  if (loadErrors.size > 0) {
    queue.replaceChildren ();

    const error = document.createElement ('div');

    error.className = 'empty-state';

    error.textContent =
      'Unable to load submissions. Check Firestore security rules and administrator permissions.';

    queue.append (error);
    return;
  }

  const filtered = getFilteredEntries ();

  const counts = {
    all: filtered.length,

    pending: filtered.filter (entry => entry.data.status === 'pending').length,

    approved: filtered.filter (entry => entry.data.status === 'approved')
      .length,

    rejected: filtered.filter (entry => entry.data.status === 'rejected')
      .length,
  };

  $ ('#count-all').textContent = counts.all;
  $ ('#count-pending').textContent = counts.pending;
  $ ('#count-approved').textContent = counts.approved;
  $ ('#count-rejected').textContent = counts.rejected;

  const visible = activeStatus === 'all'
    ? filtered
    : filtered.filter (entry => entry.data.status === activeStatus);

  $ ('#visible-count').textContent = visible.length;

  queue.replaceChildren ();

  if (!visible.length) {
    const empty = document.createElement ('div');

    empty.className = 'empty-state';

    empty.textContent = activeStatus === 'all'
      ? 'No submissions match these filters.'
      : `No ${activeStatus} submissions found.`;

    queue.append (empty);
    return;
  }

  visible.forEach (entry => {
    queue.append (renderItem (entry));
  });
}

// -------------------------------------
// DASHBOARD TABS
// -------------------------------------

function setActiveTab (tab) {
  activeStatus = tab.dataset.status;

  document.querySelectorAll ('.admin-tab').forEach (button => {
    const selected = button === tab;

    button.classList.toggle ('active', selected);

    button.setAttribute ('aria-selected', String (selected));
  });

  renderQueue ();
}

document.querySelectorAll ('.admin-tab').forEach (tab => {
  tab.addEventListener ('click', () => {
    setActiveTab (tab);
  });
});

// -------------------------------------
// FIREBASE REAL-TIME LISTENERS
// -------------------------------------

function stopListeners () {
  unsubscribers.forEach (unsubscribe => unsubscribe ());

  unsubscribers = [];
}

function watchSubmissions () {
  stopListeners ();

  submissions = [];
  loadErrors.clear ();

  queue.innerHTML = '<div class="empty-state">Loading submissions...</div>';

  for (const type of ['reviews', 'questions']) {
    const unsubscribe = onSnapshot (
      collection (db, type),
      snapshot => {
        loadErrors.delete (type);

        submissions = submissions.filter (entry => entry.type !== type);

        snapshot.forEach (documentSnapshot => {
          submissions.push ({
            id: documentSnapshot.id,
            type,
            data: documentSnapshot.data (),
          });
        });

        renderQueue ();
      },
      error => {
        console.error (`Firebase ${type} error:`, error.code, error.message);

        loadErrors.add (type);
        renderQueue ();
      }
    );

    unsubscribers.push (unsubscribe);
  }
}

// -------------------------------------
// LOGIN
// -------------------------------------

form.addEventListener ('submit', async event => {
  event.preventDefault ();

  const status = form.querySelector ('.form-status');

  status.textContent = '';
  status.className = 'form-status';

  try {
    await signInWithEmailAndPassword (
      auth,
      $ ('#admin-email').value.trim (),
      $ ('#admin-password').value
    );
  } catch (error) {
    showLoginError (error.message);
  }
});

// -------------------------------------
// LOGOUT
// -------------------------------------

$ ('#logout').addEventListener ('click', async () => {
  stopListeners ();

  try {
    await signOut (auth);
  } catch (error) {
    alert ('Unable to sign out: ' + error.message);
  }
});

// -------------------------------------
// FILTER EVENTS
// -------------------------------------

datePreset.addEventListener ('change', () => {
  const custom = datePreset.value === 'custom';

  dateFrom.disabled = !custom;
  dateTo.disabled = !custom;

  renderQueue ();
});

dateFrom.addEventListener ('change', renderQueue);
dateTo.addEventListener ('change', renderQueue);
searchInput.addEventListener ('input', renderQueue);

// -------------------------------------
// AUTHENTICATION STATE
// -------------------------------------

onAuthStateChanged (auth, user => {
  if (user) {
    loginCard.classList.add ('hidden');
    moderation.classList.remove ('hidden');

    watchSubmissions ();
  } else {
    stopListeners ();

    submissions = [];

    moderation.classList.add ('hidden');
    loginCard.classList.remove ('hidden');
  }
});
