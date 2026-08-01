// ================================
// Get Data from HTML
// ================================

const chatRoom = document.getElementById("chat-room");

const roomName = chatRoom.dataset.room;
const currentUser = chatRoom.dataset.username;

// ================================
// Get HTML Elements
// ================================

const chatBox = document.getElementById("chat-box");
const input = document.getElementById("message-input");
const fileButton = document.getElementById("file-button");
const uploadButton = document.getElementById("upload-button");
const fileInput = document.getElementById("file-input");
const fileName = document.getElementById("file-name");
const button = document.getElementById("send-button");
const onlineList = document.getElementById("online-users");
const typingStatus = document.getElementById("typing-status");
const emojiButton = document.getElementById("emoji-button");
const emojiPicker = document.getElementById("emoji-picker");

function escapeHtml(value) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

function buildEditedLabel(isEdited) {
    if (!isEdited) {
        return "";
    }

    return `
        <small class="text-muted">
            (edited)
        </small>
    `;
}

function buildAttachmentMarkup(attachmentUrl, attachmentName) {
    if (!attachmentUrl || !attachmentName) {
        return "";
    }

    const lowerName = attachmentName.toLowerCase();
    const isImage = /\.(jpe?g|png|gif|webp|bmp|svg)$/.test(lowerName);
    const actionLabel = isImage ? "View" : "Open";

    return `
        <div class="message-attachment">
            <span class="attachment-name">
                ${escapeHtml(attachmentName)}
            </span>
            <a
                href="${attachmentUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="attachment-action attachment-${actionLabel.toLowerCase()}"
            >
                ${actionLabel}
            </a>
            <a
                href="${attachmentUrl}"
                target="_blank"
                rel="noopener noreferrer"
                class="attachment-action attachment-download"
                download
            >
                Download
            </a>
        </div>
    `;
}

function renderMessageContent(
    messageDiv,
    message,
    isEdited,
    attachmentUrl = "",
    attachmentName = ""
) {
    messageDiv.dataset.edited = isEdited ? "true" : "false";
    messageDiv.dataset.attachmentUrl = attachmentUrl;
    messageDiv.dataset.attachmentName = attachmentName;
    messageDiv.innerHTML = `
        ${escapeHtml(message)}
        ${buildAttachmentMarkup(attachmentUrl, attachmentName)}
        ${buildEditedLabel(isEdited)}
    `;
}

// ================================
// WebSocket Connection
// ================================

const socket = new WebSocket(
    "ws://" +
    window.location.host +
    "/ws/chat/" +
    roomName +
    "/"
);

// ================================
// Connection Events
// ================================

socket.onopen = function () {
    showToast("🟢 Connected to Chat Server");
};

socket.onclose = function () {
    showToast("🔴 Connection Lost");
};

socket.onerror = function (error) {
    console.error(error);

    showToast("❌ WebSocket Error");
};

// ================================
// Auto Scroll
// ================================

chatBox.scrollTop = chatBox.scrollHeight;

// ================================
// Receive Data
// ================================

socket.onmessage = function (event) {

    const data = JSON.parse(event.data);

    // -----------------------
    // Online Users
    // -----------------------

    if (data.type === "online_users") {

        onlineList.innerHTML = "";

        data.users.forEach(function (user) {

            onlineList.innerHTML += `
                <li class="list-group-item">
                    🟢 ${user}
                </li>
            `;

        });

        return;
    }

    // -----------------------
    // Typing
    // -----------------------

    if (data.type === "typing") {

        if (data.username !== currentUser) {

            typingStatus.innerHTML =
                `${data.username} is typing...`;

            clearTimeout(window.typingTimeout);

            window.typingTimeout = setTimeout(function () {

                typingStatus.innerHTML = "";

            }, 1000);

        }

        return;
    }

    // -----------------------
    // System Messages
    // -----------------------

    if (data.type === "system") {

        chatBox.insertAdjacentHTML(
            "beforeend",
            `
            <div class="text-center text-secondary my-2">
                <small>${data.message}</small>
            </div>
            `
        );

        chatBox.scrollTop = chatBox.scrollHeight;

        return;
    }

    // =============================
    // Message Edited
    // =============================

    if (data.type === "message_edited") {

        const messageDiv = document.getElementById(`message-${data.message_id}`);

        if (messageDiv) {
            renderMessageContent(
                messageDiv,
                data.message,
                data.is_edited,
                messageDiv.dataset.attachmentUrl || "",
                messageDiv.dataset.attachmentName || ""
            );
        }

        return;
    }


    // =============================
    // Message Deleted
    // =============================

    if (data.type === "message_deleted") {

        const message = document.getElementById(
            `chat-message-${data.message_id}`
        );

        if (message) {

            message.remove();

        }

        return;

    }

    // -----------------------
    // Chat Messages
    // -----------------------

    if (data.type === "chat_message") {

        let html = "";
        const safeMessage = escapeHtml(data.message);
        const editedLabel = buildEditedLabel(data.is_edited);
        const timestamp = data.timestamp || "";
        const attachmentMarkup = buildAttachmentMarkup(
            data.attachment_url,
            data.attachment_name
        );

        if (data.username === currentUser) {

            html = `
                <div
                    class="my-message d-flex justify-content-end mb-3"
                    id="chat-message-${data.message_id}"
                >

                    <div class="me-2 text-end">

                        <div class="dropdown">

                            <button
                                class="btn btn-sm btn-light"
                                data-bs-toggle="dropdown"
                            >

                                ⋮

                            </button>

                            <ul class="dropdown-menu">

                                <li>

                                    <button
                                        class="dropdown-item edit-message"
                                        data-id="${data.message_id}"
                                    >

                                        ✏ Edit

                                    </button>

                                </li>

                                <li>

                                    <button
                                        class="dropdown-item text-danger delete-message"
                                        data-id="${data.message_id}"
                                    >

                                        🗑 Delete

                                    </button>

                                </li>

                            </ul>

                        </div>

                        <div
                            class="message"
                            id="message-${data.message_id}"
                            data-edited="${data.is_edited ? "true" : "false"}"
                            data-attachment-url="${data.attachment_url || ""}"
                            data-attachment-name="${escapeHtml(data.attachment_name || "")}"
                        >

                            ${safeMessage}
                            ${attachmentMarkup}
                            ${editedLabel}

                        </div>

                        <small>

                            ${timestamp}

                        </small>

                    </div>

                    <img
                        src="${data.profile_image}"
                        class="rounded-circle"
                        width="40"
                        height="40"
                    >

                </div>
            `;

        } else {

            html = `
                <div
                    class="other-message d-flex mb-3"
                    id="chat-message-${data.message_id}"
                >

                    <img
                        src="${data.profile_image}"
                        width="40"
                        height="40"
                        class="rounded-circle me-2"
                    >

                    <div>

                        <strong>

                            ${data.username}

                        </strong>

                        <div
                            class="message"
                            id="message-${data.message_id}"
                            data-edited="${data.is_edited ? "true" : "false"}"
                            data-attachment-url="${data.attachment_url || ""}"
                            data-attachment-name="${escapeHtml(data.attachment_name || "")}"
                        >

                            ${safeMessage}
                            ${attachmentMarkup}
                            ${editedLabel}

                        </div>

                        <small>

                            ${timestamp}

                        </small>

                    </div>

                </div>
            `;

        }

        chatBox.insertAdjacentHTML("beforeend", html);

        chatBox.scrollTop = chatBox.scrollHeight;
    }

};

// ================================
// Send Message
// ================================

button.addEventListener("click", function () {

    const message = input.value.trim();

    if (message === "") return;

    socket.send(JSON.stringify({

        type: "message",

        message: message

    }));

    input.value = "";

    input.focus();

});

// ================================
// Enter Key
// ================================

input.addEventListener("keydown", function (event) {

    if (event.key === "Enter") {

        event.preventDefault();

        button.click();

    }

});

// ================================
// Typing Indicator
// ================================

input.addEventListener("input", function () {

    socket.send(JSON.stringify({

        type: "typing"

    }));

});


// ==============================
// Edit Button
// ==============================

document.addEventListener("click", function(event){

    if(event.target.classList.contains("edit-message")){

        const messageId = event.target.dataset.id;

        const messageDiv = document.getElementById(`message-${messageId}`);

        const oldMessage = messageDiv.childNodes[0]?.textContent.trim() || "";
        const isEdited = messageDiv.dataset.edited === "true";
        const attachmentUrl = messageDiv.dataset.attachmentUrl || "";
        const attachmentName = messageDiv.dataset.attachmentName || "";

        messageDiv.innerHTML = `

        <input
            type="text"
            id="edit-input-${messageId}"
            class="form-control"
            value="${oldMessage}"
        >

        <div class="mt-2">

        <button
            class="btn btn-success btn-sm save-message"
            data-id="${messageId}">

        Save

        </button>

        <button
            class="btn btn-secondary btn-sm cancel-edit"
            data-id="${messageId}"
            data-message="${escapeHtml(oldMessage)}"
            data-edited="${isEdited ? "true" : "false"}"
            data-attachment-url="${attachmentUrl}"
            data-attachment-name="${escapeHtml(attachmentName)}">

        Cancel

        </button>

        </div>

        `;

    }

});

// ==============================
// Delete Button
// ==============================

document.addEventListener("click", function(event){

    if(event.target.classList.contains("delete-message")){

        const messageId = event.target.dataset.id;

        if(confirm("Delete this message?")){

            showToast("🗑 Deleting message...");

            socket.send(JSON.stringify({

                type: "delete_message",

                message_id: messageId

            }));

        }

    }

});


// ==============================
// Cancel Edit
// ==============================

document.addEventListener("click", function(event){

    if(event.target.classList.contains("cancel-edit")){

        const id = event.target.dataset.id;

        const message = event.target.dataset.message;
        const isEdited = event.target.dataset.edited === "true";
        const attachmentUrl = event.target.dataset.attachmentUrl || "";
        const attachmentName = event.target.dataset.attachmentName || "";

        renderMessageContent(
            document.getElementById(`message-${id}`),
            message,
            isEdited,
            attachmentUrl,
            attachmentName
        );

    }

});


// ==============================
// Save Edited Message
// ==============================

document.addEventListener("click", function(event){

    if(event.target.classList.contains("save-message")){

        const messageId = event.target.dataset.id;

        const input = document.getElementById(`edit-input-${messageId}`);

        const newMessage = input.value.trim();

        if(newMessage === "") return;

        socket.send(JSON.stringify({

            type: "edit_message",

            message_id: messageId,

            message: newMessage

        }));

    }

});


// ====================================
// Emoji Picker
// ====================================

if (emojiButton && emojiPicker) {

    emojiButton.addEventListener("click", function (event) {

        event.stopPropagation();
        emojiPicker.classList.toggle("d-none");

    });

    emojiPicker.addEventListener("click", function (event) {

        const emojiOption = event.target.closest(".emoji-option");

        if (!emojiOption) {
            return;
        }

        input.value += emojiOption.textContent;
        input.focus();
        emojiPicker.classList.add("d-none");

    });

    document.addEventListener("click", function (event) {

        if (
            !emojiPicker.classList.contains("d-none") &&
            !emojiPicker.contains(event.target) &&
            event.target !== emojiButton
        ) {
            emojiPicker.classList.add("d-none");
        }

    });

}


// ================================
// File Picker
// ================================

if (fileButton && fileInput) {

    fileButton.addEventListener("click", function () {

        fileInput.click();

    });

    fileInput.addEventListener("change", function () {

        if (!fileName) {
            return;
        }

        if (this.files.length > 0) {
            fileName.textContent = this.files[0].name;
        } else {
            fileName.textContent = "No file selected";
        }

    });

}


// ===============================
// Upload File
// ===============================

if (uploadButton) {

uploadButton.addEventListener("click", function(){

    if(fileInput.files.length === 0){

        showToast("⚠ Please choose a file.");

        return;

    }

    const formData = new FormData();

    formData.append("file", fileInput.files[0]);
    formData.append("room_name", roomName);
    formData.append("message", input.value.trim());

    fetch("/upload-file/",{

        method:"POST",

        body:formData,

        headers:{

            "X-CSRFToken": getCookie("csrftoken")

        }

    })

    .then(response=>response.json())

    .then(data=>{

        if(data.success){

            showToast("✅ File Uploaded Successfully!");

            fileInput.value = "";

            input.value = "";

            fileName.textContent = "No file selected";

        }

        else{

            showToast("❌ " + (data.error || "Upload Failed"));

        }

    });

});

}


// ===============================
// CSRF Token
// ===============================

function getCookie(name){

    let cookieValue = null;

    if(document.cookie && document.cookie !== ""){

        const cookies = document.cookie.split(";");

        for(let i=0;i<cookies.length;i++){

            const cookie = cookies[i].trim();

            if(cookie.startsWith(name + "=")){

                cookieValue = decodeURIComponent(
                    cookie.substring(name.length + 1)
                );

                break;

            }

        }

    }

    return cookieValue;

}
