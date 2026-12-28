const quoteInput = document.getElementById("quote");
const attributionInput = document.getElementById("attribution");

const quoteOutput = document.getElementById("quoteOutput");
const attributionOutput = document.getElementById("attributionOutput");

const exportButton = document.getElementById("export");
const resetButton = document.getElementById("reset");
const artwork = document.getElementById("artwork");

const svgNS = "http://www.w3.org/2000/svg";

const DEFAULT_QUOTE = "Insert quote here";
const DEFAULT_ATTRIBUTION = "Vantage Canada";

const CANVAS_WIDTH = 1600;
const CANVAS_HEIGHT = 900;
const MAX_QUOTE_WIDTH = 1410;
const MAX_LINES = 4;
const BASE_FONT_SIZE = 54;


/* TEXT WRAPPING */

function wrapText(text, fontSize) {
    const words = text.trim().split(/\s+/).filter(Boolean);
    const lines = [];

    const measure = document.createElement("canvas").getContext("2d");

    measure.font = `${fontSize}px Lora`;

    let currentLine = "";

    words.forEach(word => {
        const candidate = currentLine
            ? `${currentLine} ${word}`
            : word;

        if (
            measure.measureText(candidate).width > MAX_QUOTE_WIDTH &&
            currentLine
        ) {
            lines.push(currentLine);
            currentLine = word;
        } else {
            currentLine = candidate;
        }
    });

    if (currentLine) {
        lines.push(currentLine);
    }

    return lines.length ? lines : [""];
}


/* UPDATE QUOTATION */

function updateQuote() {
    const text = quoteInput.value;
    let fontSize = BASE_FONT_SIZE;
    let lines = wrapText(text, fontSize);

    while (lines.length > MAX_LINES && fontSize > 30) {
        fontSize--;
        lines = wrapText(text, fontSize);
    }

    const lineHeight = fontSize * 1.22;

    quoteOutput.replaceChildren();
    quoteOutput.setAttribute("font-size", fontSize);

    lines.forEach((line, index) => {
        const span = document.createElementNS(svgNS, "tspan");

        span.setAttribute("x", "91");
        span.setAttribute("dy", index === 0 ? "0" : lineHeight);
        span.textContent = line;

        quoteOutput.appendChild(span);
    });
}


/* UPDATE ATTRIBUTION */

function updateAttribution() {
    const text = attributionInput.value;

    attributionOutput.textContent = text;

    const measure = document.createElement("canvas").getContext("2d");

    let fontSize = 47;

    while (fontSize > 25) {
        measure.font = `700 ${fontSize}px Inter`;

        if (measure.measureText(text).width <= 1260) {
            break;
        }

        fontSize--;
    }

    attributionOutput.setAttribute("font-size", fontSize);
}


/* LIVE PREVIEW */

function updatePreview() {
    updateQuote();
    updateAttribution();
}


/* RESET */

resetButton.addEventListener("click", () => {
    quoteInput.value = DEFAULT_QUOTE;
    attributionInput.value = DEFAULT_ATTRIBUTION;

    updatePreview();
});


/* PNG EXPORT */

async function exportPNG() {
    exportButton.disabled = true;
    exportButton.textContent = "Preparing...";

    let svgURL;

    try {
        if (document.fonts) {
            await document.fonts.load("54px Lora");
            await document.fonts.load("700 47px Inter");
            await document.fonts.ready;
        }

        const svgClone = artwork.cloneNode(true);

        svgClone.setAttribute("width", CANVAS_WIDTH);
        svgClone.setAttribute("height", CANVAS_HEIGHT);

        const svgString = new XMLSerializer().serializeToString(svgClone);

        const svgBlob = new Blob(
            [svgString],
            { type: "image/svg+xml;charset=utf-8" }
        );

        svgURL = URL.createObjectURL(svgBlob);

        const image = new Image();

        await new Promise((resolve, reject) => {
            image.onload = resolve;
            image.onerror = reject;
            image.src = svgURL;
        });

        const canvas = document.createElement("canvas");

        canvas.width = CANVAS_WIDTH;
        canvas.height = CANVAS_HEIGHT;

        const context = canvas.getContext("2d");

        context.fillStyle = "#000";
        context.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

        context.drawImage(
            image,
            0,
            0,
            CANVAS_WIDTH,
            CANVAS_HEIGHT
        );

        const pngBlob = await new Promise(resolve => {
            canvas.toBlob(resolve, "image/png");
        });

        if (!pngBlob) {
            throw new Error("PNG generation failed.");
        }

        const downloadURL = URL.createObjectURL(pngBlob);
        const link = document.createElement("a");

        link.href = downloadURL;
        link.download = "vantage-canada-quote.png";

        document.body.appendChild(link);
        link.click();
        link.remove();

        setTimeout(() => URL.revokeObjectURL(downloadURL), 1000);

    } catch (error) {
        console.error("Export error:", error);
        alert("Export failed. Please try again.");

    } finally {
        if (svgURL) {
            URL.revokeObjectURL(svgURL);
        }

        exportButton.disabled = false;
        exportButton.textContent = "Export PNG";
    }
}


/* EVENT LISTENERS */

quoteInput.addEventListener("input", updatePreview);
attributionInput.addEventListener("input", updatePreview);

exportButton.addEventListener("click", exportPNG);


/* INITIALIZE */

updatePreview();
