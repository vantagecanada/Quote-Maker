const quoteInput = document.getElementById("quote");
const attributionInput = document.getElementById("attribution");

const quoteOutput = document.getElementById("quoteOutput");
const attributionOutput = document.getElementById("attributionOutput");

const fontSizeInput = document.getElementById("fontSize");
const positionInput = document.getElementById("quotePosition");

const brandMark = document.getElementById("brandMark");

const svgNS = "http://www.w3.org/2000/svg";

const DEFAULT_LOGO = "assets/vantage-logo.webp";

let uploadedLogo = null;


/* TEXT WRAPPING */

function wrapText(text, fontSize) {

    const maxWidth = 1410;
    const characterWidth = fontSize * 0.52;

    const maxCharacters = Math.max(
        15,
        Math.floor(maxWidth / characterWidth)
    );

    const words = text.trim().split(/\s+/).filter(Boolean);

    const lines = [];
    let currentLine = "";

    words.forEach(word => {

        const candidate = currentLine
            ? currentLine + " " + word
            : word;

        if (
            candidate.length > maxCharacters &&
            currentLine !== ""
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


/* LIVE PREVIEW */

function updatePreview() {

    const text = quoteInput.value;
    const baseSize = Number(fontSizeInput.value);
    const yPosition = Number(positionInput.value);

    let fontSize = baseSize;

    let lines = wrapText(text, fontSize);

    if (lines.length > 4) {

        fontSize = Math.max(
            30,
            baseSize * (4 / lines.length)
        );

        lines = wrapText(text, fontSize);

    }

    const lineHeight = fontSize * 1.22;

    quoteOutput.replaceChildren();

    quoteOutput.setAttribute("font-size", fontSize);
    quoteOutput.setAttribute("y", yPosition);

    lines.forEach((line, index) => {

        const span = document.createElementNS(
            svgNS,
            "tspan"
        );

        span.setAttribute("x", "91");

        span.setAttribute(
            "dy",
            index === 0 ? "0" : lineHeight
        );

        span.textContent = line;

        quoteOutput.appendChild(span);

    });


    // ATTRIBUTION

    const attribution = attributionInput.value;

    attributionOutput.textContent = attribution;

    let attributionSize = 47;

    while (
        attributionSize > 25 &&
        attribution.length * attributionSize * 0.58 > 1260
    ) {
        attributionSize--;
    }

    attributionOutput.setAttribute(
        "font-size",
        attributionSize
    );

}


/* LOGO UPLOAD */

document.getElementById("logoUpload").addEventListener(
    "change",
    event => {

        const file = event.target.files[0];

        if (!file) return;

        const reader = new FileReader();

        reader.onload = () => {

            uploadedLogo = reader.result;

            brandMark.setAttribute(
                "href",
                uploadedLogo
            );

        };

        reader.readAsDataURL(file);

    }
);


/* INPUT LISTENERS */

quoteInput.addEventListener("input", updatePreview);

attributionInput.addEventListener("input", updatePreview);

fontSizeInput.addEventListener("input", updatePreview);

positionInput.addEventListener("input", updatePreview);


/* RESET */

document.getElementById("reset").addEventListener(
    "click",
    () => {

        quoteInput.value = "Insert quote here";

        attributionInput.value = "Vantage Canada";

        fontSizeInput.value = 54;

        positionInput.value = 276;

        uploadedLogo = null;

        document.getElementById("logoUpload").value = "";

        brandMark.setAttribute("href", DEFAULT_LOGO);

        updatePreview();

    }
);


/* PNG EXPORT */

document.getElementById("export").addEventListener(
    "click",
    async () => {

        const button = document.getElementById("export");

        button.textContent = "PREPARING EXPORT...";

        try {

            if (document.fonts) {
                await document.fonts.ready;
            }

            const svgClone = document
                .getElementById("artwork")
                .cloneNode(true);

            svgClone.setAttribute("width", "1600");
            svgClone.setAttribute("height", "900");

            const logo = svgClone.querySelector("#brandMark");

            if (uploadedLogo) {
                logo.setAttribute("href", uploadedLogo);
            }

            const svgString = new XMLSerializer()
                .serializeToString(svgClone);

            const svgBlob = new Blob(
                [svgString],
                {
                    type: "image/svg+xml;charset=utf-8"
                }
            );

            const svgURL = URL.createObjectURL(svgBlob);

            const image = new Image();

            image.onload = () => {

                const canvas = document.createElement("canvas");

                canvas.width = 1600;
                canvas.height = 900;

                const context = canvas.getContext("2d");

                context.fillStyle = "#000000";

                context.fillRect(0, 0, 1600, 900);

                context.drawImage(
                    image,
                    0,
                    0,
                    1600,
                    900
                );

                URL.revokeObjectURL(svgURL);

                canvas.toBlob(blob => {

                    if (!blob) {
                        throw new Error("PNG export failed.");
                    }

                    const downloadURL = URL.createObjectURL(blob);

                    const link = document.createElement("a");

                    link.href = downloadURL;

                    link.download = "vantage-canada-quote.png";

                    link.click();

                    setTimeout(
                        () => URL.revokeObjectURL(downloadURL),
                        1000
                    );

                    button.textContent =
                        "EXPORT PNG · 1600 × 900";

                }, "image/png");

            };

            image.onerror = () => {

                URL.revokeObjectURL(svgURL);

                throw new Error("Could not render artwork.");

            };

            image.src = svgURL;

        } catch (error) {

            console.error(error);

            alert("Export failed. Check the logo and font availability.");

            button.textContent =
                "EXPORT PNG · 1600 × 900";

        }

    }
);


/* INITIALIZE */

updatePreview();
