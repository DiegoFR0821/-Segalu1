// Obtener referencias a los elementos del DOM
const signUpButton = document.getElementById('signUp');
const signInButton = document.getElementById('signIn');
const container = document.querySelector(".container");

// Añadir evento de clic al botón de "Registrarse"
signUpButton.addEventListener('click', () => {
    container.classList.add('right-panel-active'); // Añadir la clase para activar el panel derecho
});

// Añadir evento de clic al botón de "Iniciar Sesión"
signInButton.addEventListener('click', () => {
    container.classList.remove('right-panel-active'); // Eliminar la clase para volver al panel izquierdo
}); 