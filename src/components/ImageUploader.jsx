import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import { detectEmotions, drawResults } from '../utils/faceApiHelper';

const ImageUploader = ({ onEmotionDetected, isModelLoaded }) => {
    const [imageSrc, setImageSrc] = useState(null);
    const [isAnalyzing, setIsAnalyzing] = useState(false);
    const imgRef = useRef(null);
    const canvasRef = useRef(null);

    const handleFile = (file) => {
        if (!file || !file.type.startsWith('image/')) return;
        
        const reader = new FileReader();
        reader.onload = (e) => {
            setImageSrc(e.target.result);
            onEmotionDetected(null); // Reset expressions
        };
        reader.readAsDataURL(file);
    };

    const onDrop = (e) => {
        e.preventDefault();
        handleFile(e.dataTransfer.files[0]);
    };

    const onFileInput = (e) => {
        handleFile(e.target.files[0]);
    };

    const analyzeImage = async () => {
        if (!isModelLoaded || !imgRef.current || !canvasRef.current || !imageSrc) return;
        
        setIsAnalyzing(true);
        const img = imgRef.current;
        const canvas = canvasRef.current;
        
        // Ensure image is fully loaded before analysis
        if (img.complete) {
            runDetection(img, canvas);
        } else {
            img.onload = () => runDetection(img, canvas);
        }
    };

    const runDetection = async (img, canvas) => {
        const displaySize = { width: img.width, height: img.height };
        canvas.width = displaySize.width;
        canvas.height = displaySize.height;

        const detections = await detectEmotions(img);
        
        if (detections && detections.length > 0) {
            drawResults(canvas, displaySize, detections);
            const topDetections = detections[0].expressions;
            onEmotionDetected(topDetections);
        }
        setIsAnalyzing(false);
    };

    // Auto-analyze when image changes
    useEffect(() => {
        if (imageSrc) {
            // small delay to allow DOM to render the image properly
            setTimeout(analyzeImage, 100);
        }
    }, [imageSrc]);

    const clearImage = () => {
        setImageSrc(null);
        onEmotionDetected(null);
    };

    if (imageSrc) {
        return (
            <div className="glass-panel" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <h2 style={{ fontSize: '1.25rem', fontWeight: 600 }}>Image Analysis</h2>
                    <button onClick={clearImage} className="btn" style={{ padding: '0.5rem' }}>
                        <X size={18} />
                    </button>
                </div>
                
                <div className="video-container" style={{ backgroundColor: 'transparent' }}>
                    <img 
                        ref={imgRef}
                        src={imageSrc} 
                        alt="Uploaded for analysis" 
                        className="video-element"
                        style={{ objectFit: 'contain' }}
                    />
                    <canvas 
                        ref={canvasRef}
                        className="canvas-overlay"
                    />
                    
                    {isAnalyzing && (
                        <div style={{
                            position: 'absolute',
                            inset: 0,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            backgroundColor: 'rgba(0,0,0,0.5)',
                            backdropFilter: 'blur(4px)',
                            color: 'white',
                            fontSize: '1.125rem'
                        }}>
                            <div className="loader">
                                <ImageIcon size={32} />
                                Analyzing Facial Expressions...
                            </div>
                        </div>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="glass-panel">
            <h2 style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: '1.5rem' }}>Static Analysis</h2>
            
            <label 
                className="file-drop-zone"
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
            >
                <div style={{ padding: '1rem', borderRadius: '50%', background: 'rgba(255,255,255,0.05)' }}>
                    <Upload size={32} color="var(--accent-light)" />
                </div>
                <div>
                    <p style={{ fontWeight: 500, color: 'var(--text-main)', marginBottom: '0.25rem' }}>Click to upload or drag & drop</p>
                    <p style={{ fontSize: '0.875rem' }}>JPEG, PNG, WebP allowed</p>
                </div>
                <input 
                    type="file" 
                    accept="image/*" 
                    style={{ display: 'none' }} 
                    onChange={onFileInput}
                />
            </label>
        </div>
    );
};

export default ImageUploader;
