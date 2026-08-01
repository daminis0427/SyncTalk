// ===================================
// Bootstrap Toast
// ===================================

function showToast(message){

    const toastElement =
        document.getElementById("liveToast");

    const toastMessage =
        document.getElementById("toast-message");

    toastMessage.innerHTML = message;

    const toast =
        new bootstrap.Toast(toastElement);

    toast.show();

}