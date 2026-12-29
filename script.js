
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

// FIREBASE CONFIGURATION
const firebaseConfig = {
  apiKey: "AIzaSyCQqDHuXM4PTxQWaXYpasUSNOU2ITQe8",
  authDomain: "zel-ballet-flat-shoes.firebaseapp.com",
  projectId: "zel-ballet-flat-shoes",
  storageBucket: "zel-ballet-flat-shoes.firebasestorage.app",
  messagingSenderId: "348783619501",
  appId: "1:348783619501:web:c482f39baa70dfdc728524",
  measurementId: "G-688KH41QMS"
};

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

auth.languageCode = "en";

// REDIRECT DESTINATION
const REDIRECT_URL =
  "https://sites.google.com/view/razel-jane-p-abuyog/home";

// PAGE ELEMENTS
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

// LOCAL PERSISTENCE
await setPersistence(auth, browserLocalPersistence);

// MESSAGE HANDLER
function showMessage(text, success = false) {
  message.textContent = text;
  message.style.color = success ? "#64856b" : "#b98291";
}

// LOADING HANDLER
function setLoading(loading, text = "") {
  isBusy = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;
  switchBtn.disabled = loading;

  submitBtn.textContent = loading
    ? text
    : isSignup
      ? "CREATE ACCOUNT"
      : "LOG IN";
}

// REDIRECT AFTER SUCCESS
function redirectUser() {
  showMessage("Welcome to ZEL! Redirecting...", true);

  setTimeout(() => {
    window.location.replace(REDIRECT_URL);
  }, 900);
}

// SWITCH BETWEEN LOGIN AND SIGNUP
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

// EMAIL SIGNUP AND LOGIN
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

  setLoading(true, isSignup ? "CREATING ACCOUNT..." : "LOGGING IN...");
  showMessage("");

  try {
    if (isSignup) {

      // CREATE NEW ACCOUNT
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          email,
          password
        );

      // SAVE DISPLAY NAME
      await updateProfile(userCredential.user, {
        displayName: name
      });

      redirectUser();

    } else {

      // LOGIN EXISTING ACCOUNT
      await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      redirectUser();
    }

  } catch (error) {
    console.error("Authentication error:", error);

    const errors = {
      "auth/email-already-in-use":
        "This email already has an account. Please log in.",

      "auth/invalid-email":
        "Please enter a valid email address.",

      "auth/weak-password":
        "Your password must contain at least 6 characters.",

      "auth/invalid-credential":
        "Incorrect email or password.",

      "auth/user-not-found":
        "No account found. Please sign up first.",

      "auth/wrong-password":
        "Incorrect password. Please try again.",

      "auth/too-many-requests":
        "Too many attempts. Please try again later.",

      "auth/network-request-failed":
        "Network error. Check your internet connection."
    };

    showMessage(
      errors[error.code] ||
      "Something went wrong. Please try again."
    );

  } finally {
    setLoading(false);
  }
});

// GOOGLE SIGN-IN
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
    console.error("Google sign-in error:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",

      "auth/popup-blocked":
        "Your browser blocked the Google sign-in window.",

      "auth/unauthorized-domain":
        "This website is not authorized in Firebase.",

      "auth/account-exists-with-different-credential":
        "An account already exists with another sign-in method.",

      "auth/network-request-failed":
        "Network error. Please check your connection."
    };

    showMessage(
      errors[error.code] ||
      "Google sign-in failed. Please try again."
    );

  } finally {
    setLoading(false);
  }
});

// FORGOT PASSWORD
forgotBtn.addEventListener("click", async (event) => {
  event.preventDefault();

  const email = emailInput.value.trim();

  if (!email) {
    showMessage("Enter your email address first.");
    emailInput.focus();
    return;
  }

  if (isBusy) return;

  try {
    await sendPasswordResetEmail(auth, email);

    showMessage(
      "Password reset instructions have been sent to your email.",
      true
    );

  } catch (error) {
    console.error(error);

    showMessage(
      error.code === "auth/user-not-found"
        ? "No account found with that email."
        : "Unable to send reset email. Please try again."
    );
  }
});

// INITIAL FORM STATE
nameGroup.style.display = "block";
forgotBtn.style.display = "none";

console.log("ZEL Authentication initialized successfully.");
