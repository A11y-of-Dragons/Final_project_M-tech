
"use strict";

// ============================================
// ELEMENT REFERENCES
// ============================================

const uploadForm = document.querySelector("#upload-form");
const uploadButton = document.querySelector("#upload-button");

const boardList = document.querySelector("#board-list");
const uploadBoards = document.querySelector("#upload-boards");

const searchForm = document.querySelector("#search-form");
const searchQuery = document.querySelector("#search-query");
const searchTag = document.querySelector("#search-tag");
const clearSearch = document.querySelector("#clear-search");

const photoGrid = document.querySelector("#photo-grid");
const emptyState = document.querySelector("#empty-state");
const message = document.querySelector("#message");

const galleryHeading = document.querySelector("#gallery-heading");

const createBoardForm = document.querySelector("#create-board-form");
const createBoardButton = document.querySelector("#create-board-button");

// ============================================
// APPLICATION STATE
// ============================================

let boards = [];
let activeBoard = "all";

// ============================================
// MESSAGE DISPLAY
// ============================================

function showMessage(text, type = "success") {
    message.className = `alert alert-${type}`;
    message.textContent = text;
}

// ============================================
// API REQUEST HELPER
// ============================================

async function api(url, options = {}) {
    const response = await fetch(url, options);

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
        throw new Error(
            data.error || "The request failed."
        );
    }

    return data;
}

// ============================================
// LOAD BOARDS
// ============================================

async function loadBoards() {
    const data = await api("/api/boards");

    boards = data.boards || [];

    renderBoards();
    renderUploadBoardOptions();
}

// ============================================
// RENDER BOARD SIDEBAR
// ============================================

function renderBoards() {
    boardList.replaceChildren();

    // All Photos button

    const allButton = document.createElement("button");

    allButton.type = "button";

    allButton.className =
        `board-button ${
            activeBoard === "all" ? "active" : ""
        }`;

    allButton.textContent = "All Photos";

    allButton.addEventListener("click", () => {
        selectBoard("all");
    });

    boardList.append(allButton);

    // Individual boards

    for (const board of boards) {
        const button = document.createElement("button");

        button.type = "button";

        button.className =
            `board-button ${
                String(activeBoard) === String(board.id)
                    ? "active"
                    : ""
            }`;

        button.textContent = board.name;

        const count = document.createElement("span");

        count.className = "board-count";
        count.textContent = board.photoCount ?? 0;

        button.append(count);

        button.addEventListener("click", () => {
            selectBoard(board.id);
        });

        boardList.append(button);
    }
}

// ============================================
// RENDER BOARD CHECKBOXES FOR UPLOAD
// ============================================

function renderUploadBoardOptions() {
    uploadBoards.replaceChildren();

    if (boards.length === 0) {
        uploadBoards.textContent = "Create a board first.";
        return;
    }

    for (const board of boards) {
        const wrapper = document.createElement("div");

        wrapper.className = "form-check mb-2";

        const checkbox = document.createElement("input");

        checkbox.type = "checkbox";
        checkbox.className = "form-check-input";
        checkbox.name = "boardIds";
        checkbox.value = board.id;
        checkbox.id = `upload-board-${board.id}`;

        const label = document.createElement("label");

        label.className = "form-check-label";
        label.htmlFor = checkbox.id;
        label.textContent = board.name;

        wrapper.append(checkbox, label);

        uploadBoards.append(wrapper);
    }
}

// ============================================
// SELECT BOARD
// ============================================

function selectBoard(boardId) {
    activeBoard = String(boardId);

    const board = boards.find(
        item => String(item.id) === activeBoard
    );

    galleryHeading.textContent =
        board ? board.name : "All Photos";

    renderBoards();

    loadPhotos();
}

// ============================================
// RENDER PHOTOS
// ============================================

function renderPhotos(photos) {
    photoGrid.replaceChildren();

    emptyState.classList.toggle(
        "d-none",
        photos.length > 0
    );

    for (const photo of photos) {
        // Column

        const column = document.createElement("div");

        column.className =
            "col-12 col-sm-6 col-lg-6 col-xl-4";

        // Card

        const card = document.createElement("article");

        card.className =
            "card photo-card h-100 shadow-sm";

        // Image

        const image = document.createElement("img");

        image.className = "photo-image";
        image.src = photo.imageUrl;
        image.alt = photo.caption || "Uploaded photo";
        image.loading = "lazy";

        // Card body

        const body = document.createElement("div");

        body.className = "card-body";

        // Caption

        const caption = document.createElement("h3");

        caption.className = "h6 card-title";

        caption.textContent =
            photo.caption || "Untitled photo";

        // Tags

        const tagList = document.createElement("div");

        tagList.className = "d-flex flex-wrap mb-2";

        for (const tag of photo.tags || []) {
            const tagButton = document.createElement("button");

            tagButton.type = "button";

            tagButton.className =
                "badge rounded-pill text-bg-light border me-1 mb-1";

            tagButton.textContent = tag;

            tagButton.addEventListener("click", () => {
                searchTag.value = tag;
                searchForm.requestSubmit();
            });

            tagList.append(tagButton);
        }

        // Board labels

        const boardLabels = document.createElement("div");

        boardLabels.className = "mb-2";

        for (const boardName of photo.board_names || []) {
            const label = document.createElement("span");

            label.className =
                "badge text-bg-primary me-1 mb-1";

            label.textContent = boardName;

            boardLabels.append(label);
        }

        // Upload date

        const date = document.createElement("small");

        date.className = "text-secondary d-block";

        date.textContent = photo.created_at
            ? new Date(photo.created_at).toLocaleDateString()
            : "";

        // Assemble card

        body.append(
            caption,
            tagList,
            boardLabels,
            date
        );

        card.append(image, body);

        column.append(card);

        photoGrid.append(column);
    }
}

// ============================================
// LOAD PHOTOS
// ============================================

async function loadPhotos() {
    const params = new URLSearchParams({
        page: "1",
        limit: "24"
    });

    const query = searchQuery.value.trim();
    const tag = searchTag.value.trim();

    if (query) {
        params.set("q", query);
    }

    if (tag) {
        params.set("tag", tag);
    }

    if (activeBoard !== "all") {
        params.set("boardId", activeBoard);
    }

    try {
        const data = await api(
            `/api/photos?${params}`
        );

        renderPhotos(data.photos || []);

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

// ============================================
// UPLOAD PHOTO
// ============================================

uploadForm.addEventListener("submit", async event => {
    event.preventDefault();

    uploadButton.disabled = true;
    uploadButton.textContent = "Uploading...";

    try {
        const formData = new FormData(uploadForm);

        // Collect selected board checkboxes

        const selectedBoards = Array.from(
            uploadBoards.querySelectorAll(
                'input[name="boardIds"]:checked'
            )
        ).map(checkbox => checkbox.value);

        // Send board IDs as JSON

        formData.delete("boardIds");

        formData.set(
            "boardIds",
            JSON.stringify(selectedBoards)
        );

        // Send upload request

        await api("/api/photos", {
            method: "POST",
            body: formData
        });

        uploadForm.reset();

        showMessage(
            "Photo uploaded successfully."
        );

        await Promise.all([
            loadBoards(),
            loadPhotos()
        ]);

    } catch (error) {
        showMessage(error.message, "danger");

    } finally {
        uploadButton.disabled = false;
        uploadButton.textContent = "Upload photo";
    }
});

// ============================================
// CREATE BOARD
// ============================================

createBoardForm.addEventListener("submit", async event => {
    event.preventDefault();

    const name = document
        .querySelector("#board-name")
        .value.trim();

    if (!name) {
        showMessage(
            "Please enter a board name.",
            "danger"
        );

        return;
    }

    createBoardButton.disabled = true;
    createBoardButton.textContent = "Creating...";

    try {
        const data = await api("/api/boards", {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                name: name
            })
        });

        createBoardForm.reset();

        bootstrap.Modal
            .getOrCreateInstance(
                document.querySelector("#createBoardModal")
            )
            .hide();

        await loadBoards();

        const newBoard = data.board;

        if (newBoard && newBoard.id) {
            selectBoard(newBoard.id);
        }

        showMessage(
            "Board created successfully."
        );

    } catch (error) {
        showMessage(error.message, "danger");

    } finally {
        createBoardButton.disabled = false;
        createBoardButton.textContent = "Create Board";
    }
});

// ============================================
// SEARCH PHOTOS
// ============================================

searchForm.addEventListener("submit", event => {
    event.preventDefault();

    loadPhotos();
});

// ============================================
// CLEAR SEARCH
// ============================================

clearSearch.addEventListener("click", () => {
    searchQuery.value = "";
    searchTag.value = "";

    loadPhotos();
});

// ============================================
// INITIALIZE APPLICATION
// ============================================

async function initialize() {
    try {
        await loadBoards();

        await loadPhotos();

    } catch (error) {
        showMessage(error.message, "danger");
    }
}

initialize();
