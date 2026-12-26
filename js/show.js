// Product videos: a play button opens a big player with sound and captions. Without this script the link still opens the video.
const d = document.getElementById("sv-d"), S = d ? JSON.parse(d.textContent) : {};
let box;
const make = () => { box = document.createElement("dialog"); box.className = "svd"; box.setAttribute("aria-label", "Product video");
  box.innerHTML = '<button type="button" class="svx" aria-label="Close the video">Close</button><video controls playsinline width="1280" height="720"></video><div class="svf"><h2></h2><div class="svy"></div></div>'; document.body.append(box);
  box.querySelector(".svx").onclick = () => box.close(); box.onclick = (e) => { if (e.target === box) box.close(); };
  box.addEventListener("close", () => { const v = box.querySelector("video"); v.pause(); v.removeAttribute("src"); v.replaceChildren(); v.load(); });
  box.querySelector(".svy").addEventListener("click", () => box.close(), true); }; // the checkout opens on the page, not behind the player
document.addEventListener("click", (e) => { const a = e.target.closest("[data-sv]"); if (!a || e.ctrlKey || e.metaKey || !S[a.dataset.sv] || !window.HTMLDialogElement) return; e.preventDefault(); if (!box) make();
  const k = a.dataset.sv, v = box.querySelector("video"); v.poster = `media/show/${k}.jpg`; v.innerHTML = `<track kind="captions" srclang="en" label="English" src="media/show/${k}.vtt">`; v.src = `media/show/${k}.mp4`; box.querySelector("h2").textContent = S[k][0]; box.querySelector(".svy").innerHTML = S[k][1]; box.showModal(); v.play().catch(() => {}); });
