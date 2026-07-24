// ===============================
// MODEL AI
// ===============================

const URL = "https://teachablemachine.withgoogle.com/models/woDY3pXrF/";

let model;
let maxPredictions;
let webcam;

// Elemen HTML
const previewImage = document.getElementById("preview-image");
const webcamContainer = document.getElementById("webcam-container");
const uploadInput = document.getElementById("image-upload");
const btnWebcam = document.getElementById("btn-webcam");

const hasilLabel = document.getElementById("hasil-label");
const hasilPersentase = document.getElementById("hasil-persentase");
const labelContainer = document.getElementById("label-container");

const outfitList = document.getElementById("outfit-list");
const foundationList = document.getElementById("foundation-list");

async function loadModel(){

    const modelURL = URL + "model.json";
    const metadataURL = URL + "metadata.json";

    model = await tmImage.load(modelURL, metadataURL);

    maxPredictions = model.getTotalClasses();

    console.log("Model berhasil dimuat!");
}

loadModel();

// ===============================
// PREVIEW GAMBAR
// ===============================

uploadInput.addEventListener("change", function (event) {

    const file = event.target.files[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = async function (e) {

        previewImage.src = e.target.result;

        previewImage.onload = async function () {

            await predict(previewImage);

        };

    };

    reader.readAsDataURL(file);

});

// ===============================
// PREDIKSI AI
// ===============================

async function predict(image) {

    const prediction = await model.predict(image);

    labelContainer.innerHTML = "";

    let hasilTerbaik = prediction[0];

    prediction.forEach(pred => {

        if (pred.probability > hasilTerbaik.probability) {
            hasilTerbaik = pred;
        }

        const persen = (pred.probability * 100).toFixed(1);

        labelContainer.innerHTML += `
            <p><strong>${pred.className}</strong></p>

            <div class="progress">
                <div class="progress-bar"
                     style="width:${persen}%">
                </div>
            </div>

            <p>${persen}%</p>
        `;
    });

    tampilkanHasil(hasilTerbaik);
}
function tampilkanHasil(data){

    const persen = (data.probability * 100).toFixed(1);

    hasilLabel.textContent = data.className;

    hasilPersentase.textContent =
        persen + "%";

    tampilkanRekomendasi(data.className);

}

// ===============================
// REKOMENDASI
// ===============================

function tampilkanRekomendasi(kelas){

    let outfit = [];
    let foundation = [];

    switch(kelas){

        case "Light (Kulit terang)":

            outfit = [
                "🤍 Putih",
                "💙 Navy",
                "🌸 Soft Pink",
                "💜 Lavender",
                "🩶 Abu Muda"
            ];

            foundation = [
                "Ivory",
                "Porcelain",
                "Light Beige"
            ];

        break;

        case "Medium (Kulit Kuning Langsat)":

            outfit = [
                "🟢 Olive",
                "🤎 Coklat",
                "❤️ Maroon",
                "💛 Mustard",
                "🤍 Cream"
            ];

            foundation = [
                "Natural Beige",
                "Warm Beige",
                "Honey"
            ];

        break;

        case "Dark (Kulit Sawo Matang)":

            outfit = [
                "💙 Royal Blue",
                "💚 Emerald",
                "❤️ Burgundy",
                "🤍 Putih",
                "💛 Gold"
            ];

            foundation = [
                "Caramel",
                "Mocha",
                "Espresso"
            ];

        break;

        default:

            outfit = ["-"];
            foundation = ["-"];

    }

    outfitList.innerHTML = "";

    outfit.forEach(item=>{

        outfitList.innerHTML += `<li>${item}</li>`;

    });

    foundationList.innerHTML = "";

    foundation.forEach(item=>{

        foundationList.innerHTML += `<li>${item}</li>`;

    });

}

// ===============================
// WEBCAM
// ===============================

btnWebcam.addEventListener("click", initWebcam);

async function initWebcam() {

    if(webcam){

        webcam.stop();

        webcamContainer.innerHTML = "";

        previewImage.style.display = "block";

        btnWebcam.textContent = "Aktifkan Kamera";

        webcam = null;

        return;

    }

    const flip = true;

    webcam = new tmImage.Webcam(400,400,flip);

    await webcam.setup();

    await webcam.play();

    window.requestAnimationFrame(loop);

    previewImage.style.display="none";

    webcamContainer.innerHTML="";

    webcamContainer.appendChild(webcam.canvas);

    btnWebcam.textContent="Matikan Kamera";

}

async function loop() {

    webcam.update();

    await predict(webcam.canvas);

    window.requestAnimationFrame(loop);

}