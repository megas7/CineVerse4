(function() {
  const modal = document.getElementById('modal');
  const content = document.getElementById('modal-content');
  const closeBtn = document.getElementById('modal-close');

  function openModal(element) {
    content.innerHTML = '';
    content.appendChild(element);
    modal.classList.remove('hidden');
  }

  function closeModal() {
    modal.classList.add('hidden');
    content.innerHTML = '';
    if (window.currentTorrent) {
      window.currentTorrent.destroy();
      window.currentTorrent = null;
    }
  }

  closeBtn.addEventListener('click', closeModal);
  window.openModal = openModal;
  window.closeModal = closeModal;
})();
