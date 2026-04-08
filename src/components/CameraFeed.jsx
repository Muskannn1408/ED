import React, { useRef, useEffect, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { detectEmotions, drawResults } from '../utils/faceApiHelper';

const CameraFeed = ({ onEmotionDetected, isModelLoaded }) => {
    const videoRef = useRef(null);
    const canvasRef = useRef(null);
    const [isStreaming, setIsStreaming] = useState(false);
    const requestRef = useRef();

    const startVideo = async () => {
        if (!navigator.mediaDevices) {
            console.error("Media devices not supported by this browser.");
            return;
        }
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ video: true });
            if (videoRef.current) {
                videoRef.current.srcObject = stream;
                setIsStreaming(true);
            }
        } catch (err) {
            console.error("Error accessing webcam: ", err);
        }
    };

    const stopVideo = () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const tracks = videoRef.current.srcObject.getTracks();
            tracks.forEach(track => track.stop());
            videoRef.current.srcObject = null;
            setIsStreaming(false);
        }
        if (requestRef.current) {
            cancelAnimationFrame(requestRef.current);
        }
    };

    const handleVideoPlay = async () => {
        if (!isStreaming || !isModelLoaded || !videoRef.current || !canvasRef.current) return;

        const video = videoRef.current;
        const canvas = canvasRef.current;
        const displaySize = { width: video.videoWidth, height: video.videoHeight };
        
        // This makes sure the canvas matches the size of the video feed perfectly
        canvas.width = displaySize.width;
        canvas.height = displaySize.height;

        const detectFrame = async () => {
            if (video.paused || video.ended || !isStreaming) return;
            const detections = await detectEmotions(video);
            if (detections && detections.length > 0) {
                drawResults(canvas, displaySize, detections);
                
                // Aggregate expressions
                // We'll pass the first face's expressions to the dashboard
                const topDetections = detections[0].expressions;
                onEmotionDetected(topDetections);
            }
            requestRef.current = requestAnimationFrame(detectFrame);
        };
        
        detectFrame();
    };

    useEffect(() => {
        if (isStreaming && isModelLoaded) {
            // Need a slight delay to ensure video dimensions are known
            setTimeout(handleVideoPlay, 500);
        }
    }, [isStreaming, isModelLoaded]);

    useEffect(() => {
        return () => stopVideo();
    }, []);

    return (
        <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Live Camera Feed</h2>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                    <button 
                        onClick={isStreaming ? stopVideo : startVideo}
                        className={`btn ${isStreaming ? 'active' : ''}`}
                    >
                        {isStreaming ? (
                            <><CameraOff size={18} /> Stop Camera</>
                        ) : (
                            <><Camera size={18} /> Start Camera</>
                        )}
                    </button>
                </div>
            </div>

            <div className="video-container">
                <video
                    ref={videoRef}
                    autoPlay
                    muted
                    onPlay={handleVideoPlay}
                    className="video-element"
                    style={{ transform: 'scaleX(-1)' }} // Mirror the video for natural feel
                />
                <canvas
                    ref={canvasRef}
                    className="canvas-overlay"
                    style={{ transform: 'scaleX(-1)' }}
                />
            </div>
            
            {!isModelLoaded && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
                    Waiting for AI models to load...
                </div>
            )}
        </div>
    );
};

export default CameraFeed;
