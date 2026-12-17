// Copy email to clipboard (click)
// - Click: copy
// - Shift+Click: open mail client (mailto)
(function () {
  function showToast(toastEl) {
    toastEl.classList.add("show");
    clearTimeout(toastEl.__t);
    toastEl.__t = setTimeout(() => toastEl.classList.remove("show"), 1200);
  }

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      try {
        const ta = document.createElement("textarea");
        ta.value = text;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed";
        ta.style.top = "-9999px";
        document.body.appendChild(ta);
        ta.select();
        document.execCommand("copy");
        document.body.removeChild(ta);
        return true;
      } catch (e2) {
        return false;
      }
    }
  }

  document.addEventListener("click", async (e) => {
    const el = e.target.closest(".copy-email");
    if (!el) return;

    const email = el.getAttribute("data-email");
    if (!email) return;

    // Shift+Click -> allow mailto open
    if (e.shiftKey) return;

    e.preventDefault();

    const ok = await copyText(email);

    const toast = el.parentElement && el.parentElement.querySelector(".copy-toast");
    if (toast) {
      toast.textContent = ok ? "Copied!" : "Copy failed";
      showToast(toast);
    }
  });
})();

// Home page portraits
(function () {
  const portrait = document.querySelector(".personal-portrait");
  if (!portrait) return;

  const photos = portrait.querySelectorAll("img");
  const arrows = portrait.querySelectorAll(".portrait-arrow");
  let current = 0;

  function move(step) {
    photos[current].setAttribute("aria-hidden", "true");
    current = (current + step + photos.length) % photos.length;
    photos[current].removeAttribute("aria-hidden");
  }

  function showArrows() {
    if (photos.length < 2 || !Array.from(photos).every(photo => photo.naturalWidth)) return;
    arrows.forEach(arrow => { arrow.hidden = false; });
  }

  photos.forEach(photo => photo.addEventListener("load", showArrows, { once: true }));
  showArrows();
  arrows.forEach(arrow => {
    arrow.addEventListener("click", () => move(Number(arrow.dataset.step)));
  });
  portrait.addEventListener("keydown", event => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    move(event.key === "ArrowRight" ? 1 : -1);
  });
})();

// Project Carousel Navigation
function scrollCarousel(carouselId, direction) {
  const id = (typeof carouselId === 'string') ? carouselId + 'Carousel' : 'selectedCarousel';
  const carousel = document.getElementById(id);
  if (!carousel) return;
  
  const cardWidth = carousel.querySelector('.carousel-card').offsetWidth;
  const gap = 14;
  const scrollAmount = (cardWidth + gap) * direction;
  
  carousel.scrollBy({
    left: scrollAmount,
    behavior: 'smooth'
  });
}
