
const VALID_USERS = [
  { username: "admin",   password: "admin123",  name: "Juanito Alimaña" }
];


const form       = document.getElementById("login-form");
const inputUser  = document.getElementById("username");
const inputPass  = document.getElementById("password");
const rememberMe = document.getElementById("remember-me");
const btnSignIn  = document.getElementById("btn-signin");
const btnText    = btnSignIn.querySelector(".btn-text");
const btnLoader  = btnSignIn.querySelector(".btn-loader");
const btnArrow   = btnSignIn.querySelector("svg");
const errorMsg   = document.getElementById("error-msg");
const errorText  = document.getElementById("error-text");
const togglePass = document.getElementById("toggle-pass");
const wrapUser   = document.getElementById("wrap-user");
const wrapPass   = document.getElementById("wrap-pass");
const errUser    = document.getElementById("err-user");
const errPass    = document.getElementById("err-pass");


window.addEventListener("DOMContentLoaded", () => {
  const saved = localStorage.getItem("vet_remembered_user");
  if (saved) {
    inputUser.value     = saved;
    rememberMe.checked  = true;
  }

  // si ya hay sesion activa, ir directo al dashboard
  if (sessionStorage.getItem("vet_session")) {
    window.location.href = "dashboard.html";
  }
});

togglePass.addEventListener("click", () => {
  const isPassword = inputPass.type === "password";
  inputPass.type   = isPassword ? "text" : "password";
  togglePass.innerHTML = isPassword
    /* no me sirve el toogle lo miro despues */
    ? `<img width="22" height="22" src="imagenes/ojo-abierto.png">`
    : `<img width="22" height="22" src="imagenes/ojo">`;
});


inputUser.addEventListener("input", () => clearFieldError(wrapUser, errUser));
inputPass.addEventListener("input", () => clearFieldError(wrapPass, errPass));


form.addEventListener("submit", async (e) => {
  e.preventDefault();
  hideGlobalError();

  const username = inputUser.value.trim();
  const password = inputPass.value.trim();

  // Validaciones de campos vacios
  let hasError = false;

  if (!username) {
    showFieldError(wrapUser, errUser, "El usuario es obligatorio.");
    hasError = true;
  }
  if (!password) {
    showFieldError(wrapPass, errPass, "La contraseña es obligatoria.");
    hasError = true;
  }
  if (hasError) return;

 
  if (username.length < 3) {
    showFieldError(wrapUser, errUser, "Mínimo 3 caracteres.");
    return;
  }
  if (password.length < 4) {
    showFieldError(wrapPass, errPass, "Mínimo 4 caracteres.");
    return;
  }

  
  setLoading(true);
  await delay(900);

 
  const user = VALID_USERS.find(
    (u) => u.username === username && u.password === password
  );

  if (!user) {
    setLoading(false);
    showGlobalError("Usuario o contraseña incorrectos. Inténtalo de nuevo.");
    inputPass.value = "";
    inputPass.focus();
    return;
  }

  // autenticacion exitosa
  //console.log("DOM cargado: DOMContentLoaded disparado");
  sessionStorage.setItem("vet_session", JSON.stringify({
    username: user.username,
    name:     user.name,
    loginAt:  new Date().toISOString(),
  }));

  
  if (rememberMe.checked) {
    localStorage.setItem("vet_remembered_user", user.username);
  } else {
    localStorage.removeItem("vet_remembered_user");
  }

  
  btnText.textContent = "¡Bienvenido!";
  btnLoader.classList.add("hidden");
  btnArrow.style.display = "block";

  await delay(600);
  window.location.href = "dashboard.html";
});



function showFieldError(wrapper, span, message) {
  wrapper.classList.add("error");
  span.textContent = message;
}

function clearFieldError(wrapper, span) {
  wrapper.classList.remove("error");
  span.textContent = "";
  hideGlobalError();
}

function showGlobalError(message) {
  errorText.textContent = message;
  errorMsg.classList.remove("hidden");
  errorMsg.style.animation = "none";
  errorMsg.offsetHeight;
  errorMsg.style.animation = "";
}

function hideGlobalError() {
  errorMsg.classList.add("hidden");
}

function setLoading(state) {
  btnSignIn.disabled = state;
  if (state) {
    btnText.classList.add("hidden");
    btnArrow.style.display = "none";
    btnLoader.classList.remove("hidden");
  } else {
    btnText.classList.remove("hidden");
    btnArrow.style.display = "block";
    btnLoader.classList.add("hidden");
  }
}

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}