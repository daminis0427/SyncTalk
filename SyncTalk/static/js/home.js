// ==========================
// Room Search
// ==========================

const searchInput = document.getElementById("search-room");
const roomItems = document.querySelectorAll(".room-item");
const noRoomFound = document.getElementById("no-room-found");

if (searchInput && noRoomFound) {

    function filterRooms() {

        const searchValue = searchInput.value.toLowerCase().trim();

        let visibleRooms = 0;

        roomItems.forEach(function (room) {

            const roomName = room.dataset.room;

            if (roomName.includes(searchValue)) {

                room.style.setProperty("display", "flex", "important");
                visibleRooms++;

            } else {

                room.style.setProperty("display", "none", "important");

            }

        });

        if (visibleRooms === 0) {

            noRoomFound.style.display = "block";

        } else {

            noRoomFound.style.display = "none";

        }

    }

    searchInput.addEventListener("input", filterRooms);
    filterRooms();

}
