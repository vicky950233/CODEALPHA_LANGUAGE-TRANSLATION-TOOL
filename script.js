const sourceLanguageSelect = document.getElementById("source-language");
const targetLanguageSelect = document.getElementById("target-language");
const sourceTextInput = document.getElementById("source-text");
const translatedTextOutput = document.getElementById("translated-text");
const translateButton = document.getElementById("translate-btn");
const swapButton = document.getElementById("swap-btn");
const copyButton = document.getElementById("copy-btn");
const clearButton = document.getElementById("clear-btn");
const loadingIndicator = document.getElementById("loading-indicator");
const statusMessage = document.getElementById("status-message");

function showMessage(text, type) {
    statusMessage.textContent = text;
    statusMessage.className = "status-message " + type;
}

function clearMessage() {
    statusMessage.textContent = "";
    statusMessage.className = "status-message hidden";
}

function setLoading(isLoading) {
    if (isLoading) {
        loadingIndicator.classList.remove("hidden");
        translateButton.disabled = true;
    } else {
        loadingIndicator.classList.add("hidden");
        translateButton.disabled = false;
    }
}

async function translateText() {
    const textToTranslate = sourceTextInput.value.trim();
    const sourceLang = sourceLanguageSelect.value;
    const targetLang = targetLanguageSelect.value;

    clearMessage();

    if (textToTranslate === "") {
        translatedTextOutput.value = "";
        showMessage("Please enter some text to translate.", "error");
        return;
    }

    if (textToTranslate.length > 500) {
        translatedTextOutput.value = "";
        showMessage("Please enter 500 characters or fewer.", "error");
        return;
    }

    if (sourceLang === targetLang) {
        translatedTextOutput.value = "";
        showMessage("Please select different source and target languages.", "error");
        return;
    }

    const apiUrl =
        "https://api.mymemory.translated.net/get?q=" +
        encodeURIComponent(textToTranslate) +
        "&langpair=" +
        encodeURIComponent(sourceLang + "|" + targetLang);

    setLoading(true);
    translatedTextOutput.value = "";

    try {
        const response = await fetch(apiUrl);

        if (!response.ok) {
            throw new Error("Server returned status " + response.status);
        }

        const data = await response.json();

        if (Number(data.responseStatus) !== 200) {
            const apiError =
                data.responseDetails || "Translation service returned an error.";
            showMessage(apiError, "error");
            return;
        }

        if (data.responseData && data.responseData.translatedText) {
            translatedTextOutput.value = data.responseData.translatedText;
        } else {
            showMessage("No translation received. Please try again.", "error");
        }
    } catch (error) {
        showMessage(
            "Unable to translate right now. Please check your internet connection and try again.",
            "error"
        );
    } finally {
        setLoading(false);
    }
}

function swapLanguages() {
    const previousSource = sourceLanguageSelect.value;
    sourceLanguageSelect.value = targetLanguageSelect.value;
    targetLanguageSelect.value = previousSource;
    clearMessage();
}

async function copyTranslation() {
    const textToCopy = translatedTextOutput.value.trim();

    if (textToCopy === "") {
        showMessage("Nothing to copy. Please translate some text first.", "error");
        return;
    }

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(textToCopy);
            showMessage("Translated text copied to clipboard.", "success");
            return;
        }
    } catch (error) {
    }

    try {
        translatedTextOutput.focus();
        translatedTextOutput.select();
        const copied = document.execCommand("copy");
        if (copied) {
            showMessage("Translated text copied to clipboard.", "success");
        } else {
            showMessage("Could not copy text. Please copy it manually.", "error");
        }
    } catch (error) {
        showMessage("Could not copy text. Please copy it manually.", "error");
    }
}

function clearTextAreas() {
    sourceTextInput.value = "";
    translatedTextOutput.value = "";
    clearMessage();
    sourceTextInput.focus();
}

translateButton.addEventListener("click", translateText);
swapButton.addEventListener("click", swapLanguages);
copyButton.addEventListener("click", copyTranslation);
clearButton.addEventListener("click", clearTextAreas);

