const toc = document.querySelector("#toc");
const links = Array.from(document.querySelectorAll(".toc a"));
const chapters = Array.from(document.querySelectorAll(".chapter"));
const search = document.querySelector("#chapterSearch");
const toTop = document.querySelector("#toTop");

function normalize(text) {
  return text.toLowerCase().trim();
}

function updateActiveLink() {
  let activeId = chapters[0]?.id;
  const offset = 140;

  for (const chapter of chapters) {
    if (chapter.classList.contains("hidden")) {
      continue;
    }

    const rect = chapter.getBoundingClientRect();
    if (rect.top <= offset) {
      activeId = chapter.id;
    }
  }

  for (const link of links) {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  }
}

function filterChapters() {
  const query = normalize(search.value);

  for (const chapter of chapters) {
    const title = chapter.querySelector("h2")?.textContent ?? "";
    const keywords = chapter.dataset.keywords ?? "";
    const text = `${title} ${keywords} ${chapter.textContent}`;
    const matches = query.length === 0 || normalize(text).includes(query);
    chapter.classList.toggle("hidden", !matches);
  }

  for (const link of links) {
    const target = document.querySelector(link.getAttribute("href"));
    link.style.display = target && !target.classList.contains("hidden") ? "" : "none";
  }

  updateActiveLink();
}

function addCopyButtons() {
  const blocks = document.querySelectorAll("pre");

  for (const block of blocks) {
    const button = document.createElement("button");
    button.className = "copy-button";
    button.type = "button";
    button.textContent = "copy";
    button.addEventListener("click", async () => {
      const code = block.querySelector("code")?.innerText ?? "";
      try {
        if (navigator.clipboard) {
          await navigator.clipboard.writeText(code);
        } else {
          const fallback = document.createElement("textarea");
          fallback.value = code;
          fallback.setAttribute("readonly", "readonly");
          fallback.style.position = "fixed";
          fallback.style.left = "-9999px";
          document.body.appendChild(fallback);
          fallback.select();
          document.execCommand("copy");
          document.body.removeChild(fallback);
        }
        button.textContent = "copied";
        setTimeout(() => {
          button.textContent = "copy";
        }, 1200);
      } catch {
        button.textContent = "failed";
        setTimeout(() => {
          button.textContent = "copy";
        }, 1200);
      }
    });
    block.appendChild(button);
  }
}

function updateToTop() {
  toTop.classList.toggle("visible", window.scrollY > 600);
}

search.addEventListener("input", filterChapters);
window.addEventListener("scroll", () => {
  updateActiveLink();
  updateToTop();
});

toTop.addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

toc.addEventListener("click", event => {
  const link = event.target.closest("a");
  if (!link) {
    return;
  }

  const target = document.querySelector(link.getAttribute("href"));
  if (target) {
    target.classList.remove("hidden");
  }
});

addCopyButtons();
updateActiveLink();
updateToTop();
