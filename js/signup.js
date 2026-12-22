// Weekly workout email sign-up. Saves the address in the site owner's own Firebase (collection "subscribers"),
// so the email list belongs to MCKS Fitness Club and not to any platform. Only the owner can read the list.
const SDK = "https://www.gstatic.com/firebasejs/10.12.2/";
export async function mountSignup(form, firebaseConfig) {
  const msg = form.querySelector(".su-msg");
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = form.email.value.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 200) { msg.textContent = "Please check your email address."; return; }
    if (!form.consent.checked) { msg.textContent = "Please tick the box so we can email you."; return; }
    msg.textContent = "Saving…";
    try {
      const [{ initializeApp, getApps }, F] = await Promise.all([import(SDK + "firebase-app.js"), import(SDK + "firebase-firestore.js")]);
      const app = getApps().find((a) => a.name === "signup") || initializeApp(firebaseConfig, "signup");
      await F.addDoc(F.collection(F.getFirestore(app), "subscribers"), { email, source: form.dataset.source || "site", at: F.serverTimestamp() });
      form.reset(); msg.textContent = "You're in. Your first workout email is on its way soon.";
    } catch (err) { msg.textContent = "That didn't save. Please try again in a minute."; }
  });
}
