if (window.marked && window.DOMPurify) {
  document.querySelectorAll(".ai").forEach((element) => {
    element.innerHTML = DOMPurify.sanitize(marked.parse(element.textContent));
  });
}

document.querySelector("#composer").addEventListener("submit", (event) => {
  const input = event.currentTarget.elements.prompt;
  if (!input.value.trim()) {
    event.preventDefault();
    input.focus();
    return;
  }
  const button = event.currentTarget.querySelector("button");
  button.disabled = true;
  button.textContent = "Sending...";
});
