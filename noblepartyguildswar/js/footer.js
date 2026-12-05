/* Footer condiviso: aggiorna QUI i testi e i collegamenti di tutte le pagine. */
(function () {
  'use strict';
  function render() {
    const footer = document.getElementById('npgw-footer');
    if (!footer) return;
    footer.innerHTML = `
      <span lang="it">&copy; 2026 BOXALMATCH. Tutti i diritti riservati.</span>
      <span lang="en">&copy; 2026 BOXALMATCH. All rights reserved.</span><br>
      <span lang="it">Un gruppo di amici con la passione per l'intrattenimento collettivo.</span>
      <span lang="en">A group of friends with a passion for collective entertainment.</span><br>
      <span lang="it">Seguici su</span><span lang="en">Follow us on</span>
      <a href="https://www.instagram.com/boxalmatch/">Instagram</a>
      <span lang="it">e</span><span lang="en">and</span>
      <a href="https://www.youtube.com/@BOXALMATCH">YouTube</a><br><br>
      <span lang="it">Evento <strong>Noble Party Guilds War</strong> ideato da <strong>NobleBrassMan</strong> insieme a BOXALMATCH.</span>
      <span lang="en">The <strong>Noble Party Guilds War</strong> event, conceived by <strong>NobleBrassMan</strong> together with BOXALMATCH.</span><br><br>`;
  }
  // Script incluso dopo il footer, prima di main.js.
  render();
})();
