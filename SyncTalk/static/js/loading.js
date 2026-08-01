// ===============================
// Global Loading Screen
// ===============================

window.addEventListener("load", function () {

    const loader = document.getElementById("loading-screen");

    loader.style.opacity = "0";

    setTimeout(function () {

        loader.style.display = "none";

    }, 300);

});