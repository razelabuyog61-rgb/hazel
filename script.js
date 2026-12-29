
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  sendPasswordResetEmail,
  updateProfile,
  setPersistence,
  browserLocalPersistence
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// =====================================
// FIREBASE CONFIGURATION - RAZEL / ZEL
// =====================================

const firebaseConfig = {
  apiKey: "AIzaSyBFU48nuADlfV19qIezpRoGfo-_Co9ZjLA",
  authDomain: "razel-6a6c3.firebaseapp.com",
  projectId: "razel-6a6c3",
  storageBucket: "razel-6a6c3.firebasestorage.app",
  messagingSenderId: "637682655203",
  appId: "1:637682655203:web:4b35f74cd641bfe76acad6"
};

// =====================================
// INITIALIZE FIREBASE
// =====================================

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

auth.languageCode = "en";

// =====================================
// REDIRECT DESTINATION
// =====================================

const REDIRECT_URL =
  "https://sites.google.com/view/razel-jane-p-abuyog/home";

// =====================================
// HTML ELEMENTS
// =====================================

const authForm = document.getElementById("auth-form");

const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const nameGroup = document.getElementById("name-group");

const formTitle = document.getElementById("form-title");
const formSubtitle = document.getElementById("form-subtitle");

const submitBtn = document.getElementById("submit-btn");
const googleBtn = document.getElementById("google-btn");

const switchBtn = document.getElementById("switch-mode");
const switchLabel = document.getElementById("switch-label");

const forgotBtn = document.getElementById("forgot-password");
const message = document.getElementById("message");

let isSignup = true;
let isBusy = false;

// =====================================
// AUTHENTICATION PERSISTENCE
// =====================================

await setPersistence(auth, browserLocalPersistence);

// =====================================
// MESSAGE
// =====================================

function showMessage(text, success = false) {
  message.textContent = text;
  message.style.color = success ? "#64856b" : "#b98291";
}

// =====================================
// LOADING ANIMATION
// =====================================

function setLoading(loading, text = "") {
  isBusy = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;
  switchBtn.disabled = loading;
  forgotBtn.style.pointerEvents = loading ? "none" : "auto";

  if (loading) {
    submitBtn.textContent = text;
  } else {
    submitBtn.textContent = isSignup
      ? "CREATE ACCOUNT"
      : "LOG IN";
  }
}

// =====================================
// SUCCESSFUL LOGIN / SIGNUP REDIRECT
// =====================================

function redirectUser() {
  showMessage("Welcome to ZEL! Redirecting...", true);

  submitBtn.disabled = true;
  googleBtn.disabled = true;

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 1200);
}

// =====================================
// SWITCH LOGIN AND SIGNUP
// =====================================

switchBtn.addEventListener("click", () => {

  if (isBusy) return;

  isSignup = !isSignup;

  const panel = document.getElementById("form-content");

  panel.classList.remove("animate-form");
  void panel.offsetWidth;
  panel.classList.add("animate-form");

  formTitle.textContent = isSignup
    ? "Create Account."
    : "Welcome Back.";

  formSubtitle.textContent = isSignup
    ? "Join ZEL and discover a world of timeless elegance."
    : "Sign in to continue your ZEL experience.";

  nameGroup.style.display = isSignup ? "block" : "none";

  nameInput.required = isSignup;

  passwordInput.autocomplete = isSignup
    ? "new-password"
    : "current-password";

  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT"
    : "LOG IN";

  switchLabel.textContent = isSignup
    ? "Already have an account?"
    : "Don't have an account?";

  switchBtn.textContent = isSignup
    ? "Log In"
    : "Sign Up";

  forgotBtn.style.display = isSignup ? "none" : "block";

  showMessage("");
  authForm.reset();
});

// =====================================
// EMAIL / PASSWORD AUTHENTICATION
// =====================================

authForm.addEventListener("submit", async (event) => {

  event.preventDefault();

  if (isBusy) return;

  const name = nameInput.value.trim();
  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (isSignup && !name) {
    showMessage("Please enter your full name.");
    return;
  }

  setLoading(
    true,
    isSignup ? "CREATING ACCOUNT..." : "LOGGING IN..."
  );

  showMessage("");

  try {

    if (isSignup) {

      // CREATE ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE USER NAME
      await updateProfile(userCredential.user, {
        displayName: name
      });

      redirectUser();

    } else {

      // LOGIN ACCOUNT
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      redirectUser();

    }

  } catch (error) {

    console.error("Firebase Authentication:", error);

    const errors = {
      "auth/email-already-in-use":
        "Email already registered. Please log in.",

      "auth/invalid-email":
        "Please enter a valid email address.",

      "auth/weak-password":
        "Password must contain at least 6 characters.",

      "auth/invalid-credential":
        "Incorrect email or password.",

      "auth/user-not-found":
        "Account not found. Please sign up.",

      "auth/wrong-password":
        "Incorrect password. Please try again.",

      "auth/too-many-requests":
        "Too many attempts. Please try again later.",

      "auth/network-request-failed":
        "Network error. Check your internet connection.",

      "auth/operation-not-allowed":
        "This sign-in method is not enabled in Firebase."
    };

    showMessage(
      errors[error.code] ||
      "Authentication failed. Please try again."
    );

  } finally {

    setLoading(false);

  }

});

// =====================================
// GOOGLE SIGN-IN
// =====================================

googleBtn.addEventListener("click", async () => {

  if (isBusy) return;

  setLoading(true, "CONNECTING TO GOOGLE...");
  showMessage("");

  try {

    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    if (result.user) {
      redirectUser();
    }

  } catch (error) {

    console.error("Google Sign-In:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",

      "auth/popup-blocked":
        "Please allow pop-ups in your browser.",

      "auth/unauthorized-domain":
        "Your website domain is not authorized in Firebase.",

      "auth/account-exists-with-different-credential":
        "An account already exists using another sign-in method.",

      "auth/operation-not-allowed":
        "Google sign-in is not enabled in Firebase.",

      "auth/network-request-failed":
        "Network error. Please try again."
    };

    showMessage(
      errors[error.code] ||
      "Google sign-in failed. Please try again."
    );

  } finally {

    setLoading(false);

  }

});

// =====================================
// FORGOT PASSWORD
// =====================================

forgotBtn.addEventListener("click", async (event) => {

  event.preventDefault();

  if (isBusy) return;

  const email = emailInput.value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    emailInput.focus();
    return;
  }

  try {

    await sendPasswordResetEmail(auth, email);

    showMessage(
      "Password reset email sent. Please check your inbox.",
      true
    );

  } catch (error) {

    console.error("Password reset:", error);

    showMessage(
      "Unable to send reset email. Please try again."
    );

  }

});

// =====================================
// INITIAL STATE
// =====================================

nameGroup.style.display = "block";
forgotBtn.style.display = "none";

console.log("ZEL Firebase Authentication Ready!");
