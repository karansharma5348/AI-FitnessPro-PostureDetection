/* ================================================
   POSE DETECTION — MediaPipe Pose integration
   ================================================ */

class PoseDetector {
    constructor() {
        this.pose = null;
        this.camera = null;
        this.isRunning = false;
        this.onResults = null;
        this.videoElement = null;
        this.canvasElement = null;
        this.canvasCtx = null;
        this.lastLandmarks = null;
    }

    async init(videoElement, canvasElement, onResults) {
        this.videoElement = videoElement;
        this.canvasElement = canvasElement;
        this.canvasCtx = canvasElement.getContext('2d');
        this.onResults = onResults;

        // Initialize MediaPipe Pose
        this.pose = new Pose({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/pose@0.5.1675469404/${file}`;
            }
        });

        this.pose.setOptions({
            modelComplexity: 1,
            smoothLandmarks: true,
            enableSegmentation: false,
            smoothSegmentation: false,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.pose.onResults((results) => this.handleResults(results));

        // Initialize camera
        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                if (this.isRunning && this.pose) {
                    await this.pose.send({ image: this.videoElement });
                }
            },
            width: 1280,
            height: 720
        });
    }

    async start() {
        this.isRunning = true;
        await this.camera.start();
    }

    stop() {
        this.isRunning = false;
        if (this.camera) {
            this.camera.stop();
        }
    }

    handleResults(results) {
        if (!this.canvasCtx || !this.canvasElement) return;

        const canvas = this.canvasElement;
        const ctx = this.canvasCtx;

        // Match canvas to video size
        canvas.width = this.videoElement.videoWidth;
        canvas.height = this.videoElement.videoHeight;

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        if (results.poseLandmarks) {
            this.lastLandmarks = results.poseLandmarks;
            this.drawSkeleton(results.poseLandmarks, canvas.width, canvas.height);
            
            if (this.onResults) {
                this.onResults(results.poseLandmarks);
            }
        }
    }

    drawSkeleton(landmarks, width, height) {
        const ctx = this.canvasCtx;

        // Connection pairs for drawing the skeleton
        const connections = [
            // Face
            [0, 1], [1, 2], [2, 3], [3, 7],
            [0, 4], [4, 5], [5, 6], [6, 8],
            [9, 10],
            // Torso
            [11, 12], [11, 23], [12, 24], [23, 24],
            // Left arm
            [11, 13], [13, 15], [15, 17], [15, 19], [15, 21], [17, 19],
            // Right arm
            [12, 14], [14, 16], [16, 18], [16, 20], [16, 22], [18, 20],
            // Left leg
            [23, 25], [25, 27], [27, 29], [27, 31], [29, 31],
            // Right leg
            [24, 26], [26, 28], [28, 30], [28, 32], [30, 32]
        ];

        // Draw connections with gradient
        connections.forEach(([startIdx, endIdx]) => {
            const start = landmarks[startIdx];
            const end = landmarks[endIdx];
            
            if (start && end && start.visibility > 0.5 && end.visibility > 0.5) {
                const sx = start.x * width;
                const sy = start.y * height;
                const ex = end.x * width;
                const ey = end.y * height;

                // Create gradient for each connection
                const gradient = ctx.createLinearGradient(sx, sy, ex, ey);
                gradient.addColorStop(0, 'rgba(0, 229, 255, 0.8)');
                gradient.addColorStop(1, 'rgba(180, 74, 255, 0.8)');

                ctx.beginPath();
                ctx.moveTo(sx, sy);
                ctx.lineTo(ex, ey);
                ctx.strokeStyle = gradient;
                ctx.lineWidth = 3;
                ctx.lineCap = 'round';
                ctx.stroke();
            }
        });

        // Draw landmark points
        landmarks.forEach((landmark, index) => {
            if (landmark.visibility > 0.5) {
                const x = landmark.x * width;
                const y = landmark.y * height;

                // Outer glow
                ctx.beginPath();
                ctx.arc(x, y, 8, 0, 2 * Math.PI);
                ctx.fillStyle = 'rgba(0, 229, 255, 0.15)';
                ctx.fill();

                // Inner dot
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                
                // Color based on body part
                if (index <= 10) {
                    ctx.fillStyle = '#b44aff'; // Head
                } else if (index <= 22) {
                    ctx.fillStyle = '#00e5ff'; // Arms
                } else {
                    ctx.fillStyle = '#00e676'; // Legs
                }
                ctx.fill();

                // White border
                ctx.beginPath();
                ctx.arc(x, y, 4, 0, 2 * Math.PI);
                ctx.strokeStyle = 'rgba(255, 255, 255, 0.6)';
                ctx.lineWidth = 1;
                ctx.stroke();
            }
        });
    }

    getLandmarks() {
        return this.lastLandmarks;
    }
}
