import {
    HandLandmarker,
    FilesetResolver,
    DrawingUtils
} from "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14";


const video = document.getElementById("video");

const canvas = document.getElementById("canvas");

const ctx = canvas.getContext("2d");

const gestureText =
    document.getElementById("gesture");

const flash =
    document.getElementById("flash");

const countdown =
    document.getElementById("countdown");

const photo =
    document.getElementById("photo");

const downloadButton =
    document.getElementById("download");


let handLandmarker;

let lastVideoTime = -1;

let takingPhoto = false;

let lastGesture = "";


// ==========================================
// CREATE HAND LANDMARKER
// ==========================================

async function createHandLandmarker() {

    const vision =
        await FilesetResolver.forVisionTasks(
            "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14/wasm"
        );


    handLandmarker =
        await HandLandmarker.createFromOptions(
            vision,
            {

                baseOptions: {

                    modelAssetPath:
                        "https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task"

                },

                runningMode: "VIDEO",

                numHands: 1

            }
        );


    startCamera();
}


// ==========================================
// CAMERA
// ==========================================

async function startCamera() {

    try {

        const stream =
            await navigator.mediaDevices.getUserMedia({

                video: {
                    facingMode: "user"
                },

                audio: false

            });


        video.srcObject = stream;


        video.addEventListener(
            "loadeddata",
            predict
        );


    } catch (error) {

        console.error(
            "Tidak dapat mengakses kamera:",
            error
        );

    }

}


// ==========================================
// DRAWING
// ==========================================

const drawingUtils =
    new DrawingUtils(ctx);


// ==========================================
// DETECT GESTURE
// ==========================================

function detectGesture(landmarks) {

    const thumb = landmarks[4];

    const index = landmarks[8];

    const middle = landmarks[12];

    const ring = landmarks[16];

    const pinky = landmarks[20];


    const indexMCP = landmarks[5];

    const middleMCP = landmarks[9];

    const ringMCP = landmarks[13];

    const pinkyMCP = landmarks[17];


    let fingers = 0;


    // INDEX

    if (index.y < indexMCP.y) {

        fingers++;

    }


    // MIDDLE

    if (middle.y < middleMCP.y) {

        fingers++;

    }


    // RING

    if (ring.y < ringMCP.y) {

        fingers++;

    }


    // PINKY

    if (pinky.y < pinkyMCP.y) {

        fingers++;

    }


    // THUMB

    if (thumb.x < landmarks[3].x) {

        fingers++;

    }


    // ======================================
    // GESTURE
    // ======================================

    if (fingers === 5) {

        return "";

    }


    if (fingers === 4) {

        return "";

    }


    if (fingers === 3) {

        return "";

    }


    if (fingers === 2) {

        return "Foto Kita Blur";

    }


    if (fingers === 1) {

        return "";

    }


    return "";

}


// ==========================================
// TAKE PHOTO
// ==========================================

async function takePhoto() {

    if (takingPhoto) {

        return;

    }


    takingPhoto = true;


    // ======================================
    // BLUR
    // ======================================

    video.classList.add("blur");


    // ======================================
    // COUNTDOWN 3
    // ======================================

    countdown.textContent = "";

    await wait(5);


    // ======================================
    // COUNTDOWN 2
    // ======================================

    countdown.textContent = "";

    await wait(5);


    // ======================================
    // COUNTDOWN 1
    // ======================================

    countdown.textContent = "";

    await wait(5);


    countdown.textContent = "";


    // ======================================
    // FLASH
    // ======================================

    flash.classList.remove("active");

    void flash.offsetWidth;

    flash.classList.add("active");


    // ======================================
    // CAPTURE
    // ======================================

    const captureCanvas =
        document.createElement("canvas");


    captureCanvas.width =
        video.videoWidth;


    captureCanvas.height =
        video.videoHeight;


    const captureContext =
        captureCanvas.getContext("2d");


    captureContext.drawImage(
        video,
        0,
        0,
        captureCanvas.width,
        captureCanvas.height
    );


    // ======================================
    // CONVERT TO IMAGE
    // ======================================

    const image =
        captureCanvas.toDataURL("image/png");


    photo.src = image;

    photo.style.display = "block";


    // Simpan data foto
    photo.dataset.image = image;


    // ======================================
    // HILANGKAN BLUR
    // ======================================

    await wait(500);

    video.classList.remove("blur");


    takingPhoto = false;

}


// ==========================================
// WAIT FUNCTION
// ==========================================

function wait(ms) {

    return new Promise(
        resolve => setTimeout(resolve, ms)
    );

}


// ==========================================
// PREDICT
// ==========================================

async function predict() {

    canvas.width =
        video.videoWidth;


    canvas.height =
        video.videoHeight;


    if (
        video.currentTime !==
        lastVideoTime
    ) {

        lastVideoTime =
            video.currentTime;


        const results =
            handLandmarker.detectForVideo(
                video,
                performance.now()
            );


        // Clear canvas

        ctx.clearRect(
            0,
            0,
            canvas.width,
            canvas.height
        );


        // ==================================
        // HAND DETECTED
        // ==================================

        if (results.landmarks) {

            for (
                const landmarks
                of results.landmarks
            ) {


                // DETECT GESTURE

                const gesture =
                    detectGesture(
                        landmarks
                    );


                // TEXT

                gestureText.textContent =
                    gesture;


                // ==================================
                // PEACE GESTURE
                // ==================================

                if (
                    gesture ===
                    "Foto Kita Blur"
                ) {


                    // Blur

                    if (!takingPhoto) {

                        video.classList.add(
                            "blur"
                        );

                    }


                    // Foto hanya sekali

                    if (
                        lastGesture !==
                        "Foto Kita Blur"
                    ) {

                        takePhoto();

                    }


                } else {


                    if (!takingPhoto) {

                        video.classList.remove(
                            "blur"
                        );

                    }

                }


                // ==================================
                // DRAW CONNECTIONS
                // ==================================

                drawingUtils.drawConnectors(

                    landmarks,

                    HandLandmarker.HAND_CONNECTIONS,

                    {

                        color: "#00ff00",

                        lineWidth: 2

                    }

                );


                // ==================================
                // DRAW LANDMARKS
                // ==================================

                drawingUtils.drawLandmarks(

                    landmarks,

                    {

                        color: "#ff0000",

                        lineWidth: 1

                    }

                );


                // Simpan gesture terakhir

                lastGesture =
                    gesture;

            }


        } else {


            gestureText.textContent =
                "Tidak ada tangan";


            lastGesture = "";


            if (!takingPhoto) {

                video.classList.remove(
                    "blur"
                );

            }

        }

    }


    requestAnimationFrame(
        predict
    );

}


// ==========================================
// DOWNLOAD FOTO
// ==========================================

downloadButton.addEventListener(
    "click",
    () => {

        if (!photo.src) {

            alert(
                "Belum ada foto!"
            );

            return;

        }


        const link =
            document.createElement("a");


        link.href =
            photo.src;


        link.download =
            "gesture-photo.png";


        link.click();

    }
);


// ==========================================
// START
// ==========================================

createHandLandmarker();