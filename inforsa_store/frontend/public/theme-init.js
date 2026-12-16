(function () {
  try {
    var stored = localStorage.getItem('inforsa_theme');
    if (!stored) stored = localStorage.getItem('tema');
    if (stored === 'light') {
      document.documentElement.setAttribute('data-theme', 'light');
    } else {
      document.documentElement.classList.add('dark');
      document.documentElement.setAttribute('data-theme', 'dark');
    }
  } catch {
    // Abaikan bila localStorage tidak dapat diakses.
  }
})();
