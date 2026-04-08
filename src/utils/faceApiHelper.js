import * as faceapi from 'face-api.js';

// We fetch models from a reliable CDN since we cannot ensure local server
// static file hosting scripts run appropriately in this environment.
// Using unpkg for the weights
const MODEL_URL = 'https://cdn.jsdelivr.net/gh/vladmandic/face-api/model/';

let isNeuralModelsLoaded = false;

export const loadModels = async () => {
    if (isNeuralModelsLoaded) return;
    try {
        await Promise.all([
            faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
            faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
            faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL)
        ]);
        isNeuralModelsLoaded = true;
        console.log("Face API Models loaded successfully");
    } catch (e) {
        console.error("Error loading face-api.js models", e);
        throw e;
    }
};

export const detectEmotions = async (videoOrImgElement) => {
    if (!isNeuralModelsLoaded) return null;

    try {
        const detections = await faceapi.detectAllFaces(
            videoOrImgElement, 
            new faceapi.TinyFaceDetectorOptions()
        )
        .withFaceLandmarks()
        .withFaceExpressions();
        return detections;
    } catch (e) {
        console.error("Detection error:", e);
        return null;
    }
};

export const drawResults = (canvas, displaySize, detections) => {
    if (!canvas || !detections) return;
    
    // Clear the canvas
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    faceapi.matchDimensions(canvas, displaySize);
    const resizedDetections = faceapi.resizeResults(detections, displaySize);
    
    // Customize the drawing lines to fit our aesthetic
    resizedDetections.forEach(detection => {
        const box = detection.detection.box;
        const expressions = detection.expressions;

        // Find primary emotion
        let maxEmotion = 'neutral';
        let maxScore = 0;
        Object.entries(expressions).forEach(([emotion, score]) => {
            if (score > maxScore) {
                maxScore = score;
                maxEmotion = emotion;
            }
        });

        const colorMap = {
            happy: '#10b981',
            sad: '#3b82f6',
            angry: '#ef4444',
            surprised: '#f59e0b',
            fear: '#8b5cf6',
            disgust: '#84cc16',
            neutral: '#94a3b8'
        };

        const color = colorMap[maxEmotion] || '#ffffff';

        // Draw Box
        ctx.strokeStyle = color;
        ctx.lineWidth = 3;
        ctx.strokeRect(box.x, box.y, box.width, box.height);

        // Draw Label Background
        const labelText = `${maxEmotion.toUpperCase()} (${Math.round(maxScore * 100)}%)`;
        ctx.font = '16px "Inter", sans-serif';
        const textWidth = ctx.measureText(labelText).width;
        
        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.roundRect(box.x, box.y - 30, textWidth + 16, 26, [4, 4, 4, 4]);
        ctx.fill();

        // Draw Label Text
        ctx.fillStyle = '#ffffff';
        ctx.fillText(labelText, box.x + 8, box.y - 12);
    });
};
