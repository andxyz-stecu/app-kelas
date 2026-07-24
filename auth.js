// Cek jika user sudah login, langsung lempar ke dashboard
if (localStorage.getItem("userLoggedIn")) {
  window.location.href = "dashboard.html";
}

document.getElementById("login-form").addEventListener("submit", function(e) {
  e.preventDefault();

  const userInput = document.getElementById("username").value.trim();
  const passInput = document.getElementById("password").value.trim();
  const alertError = document.getElementById("alert-error");

  const db = getDB();
  
  // Cek kecocokan user
  const foundUser = db.users.find(u => u.username === userInput && u.password === passInput);

  if (foundUser) {
    // Simpan session (tanpa password)
    const sessionUser = {
      username: foundUser.username,
      nama: foundUser.nama,
      role: foundUser.role
    };
    
    localStorage.setItem("userLoggedIn", JSON.stringify(sessionUser));
    
    // Redirect ke Dashboard
    window.location.href = "dashboard.html";
  } else {
    alertError.classList.remove("hidden");
  }
});