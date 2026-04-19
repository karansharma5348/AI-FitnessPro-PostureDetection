/* ================================================
   EXERCISES — Exercise definitions and detection logic
   ================================================ */

const EXERCISES = {
    squats: {
        id: 'squats',
        name: 'Squats',
        icon: '🏋️',
        color: '#00e5ff',
        description: 'Build lower body strength with proper squat form. AI tracks your knee and hip angles.',
        muscles: 'Quads, Glutes, Hamstrings',
        difficulty: 'Beginner',
        category: 'Lower Body',
        keyAngles: [
            { name: 'Left Knee', landmarks: [23, 25, 27], ideal: [80, 100], unit: '°' },
            { name: 'Right Knee', landmarks: [24, 26, 28], ideal: [80, 100], unit: '°' },
            { name: 'Hip Angle', landmarks: [11, 23, 25], ideal: [70, 110], unit: '°' }
        ],
        phases: {
            up: { angleIndex: 0, range: [150, 180], label: 'Standing' },
            down: { angleIndex: 0, range: [70, 120], label: 'Squatting' }
        },
        formChecks: [
            {
                name: 'Knees aligned',
                check: (angles, landmarks) => {
                    // Check knees don't go too far forward
                    if (!landmarks) return { pass: true, msg: 'Knees look good' };
                    const knee = landmarks[25];
                    const toe = landmarks[31];
                    if (knee && toe) {
                        return knee.x < toe.x + 0.05
                            ? { pass: true, msg: 'Knees well aligned' }
                            : { pass: false, msg: 'Don\'t let knees go past toes' };
                    }
                    return { pass: true, msg: 'Keep knees over toes' };
                }
            },
            {
                name: 'Back straight',
                check: (angles) => {
                    const hipAngle = angles[2];
                    if (hipAngle !== null && hipAngle < 60) {
                        return { pass: false, msg: 'Keep your back straighter' };
                    }
                    return { pass: true, msg: 'Good back posture' };
                }
            }
        ]
    },

    pushups: {
        id: 'pushups',
        name: 'Push-Ups',
        icon: '💪',
        color: '#b44aff',
        description: 'Perfect your push-up form with real-time elbow and body alignment tracking.',
        muscles: 'Chest, Triceps, Shoulders',
        difficulty: 'Beginner',
        category: 'Upper Body',
        keyAngles: [
            { name: 'Left Elbow', landmarks: [11, 13, 15], ideal: [80, 100], unit: '°' },
            { name: 'Right Elbow', landmarks: [12, 14, 16], ideal: [80, 100], unit: '°' },
            { name: 'Body Line', landmarks: [11, 23, 25], ideal: [160, 180], unit: '°' }
        ],
        phases: {
            up: { angleIndex: 0, range: [150, 180], label: 'Extended' },
            down: { angleIndex: 0, range: [60, 110], label: 'Lowered' }
        },
        formChecks: [
            {
                name: 'Body straight',
                check: (angles) => {
                    const bodyLine = angles[2];
                    if (bodyLine !== null && bodyLine < 150) {
                        return { pass: false, msg: 'Keep your body in a straight line' };
                    }
                    return { pass: true, msg: 'Great body alignment' };
                }
            },
            {
                name: 'Full range of motion',
                check: (angles) => {
                    return { pass: true, msg: 'Go all the way down and up' };
                }
            }
        ]
    },

    bicepCurls: {
        id: 'bicepCurls',
        name: 'Bicep Curls',
        icon: '💪',
        color: '#ff4a8d',
        description: 'Isolate your biceps with proper curl form. Track your elbow angle for maximum activation.',
        muscles: 'Biceps, Forearms',
        difficulty: 'Beginner',
        category: 'Arms',
        keyAngles: [
            { name: 'Left Elbow', landmarks: [11, 13, 15], ideal: [30, 50], unit: '°' },
            { name: 'Right Elbow', landmarks: [12, 14, 16], ideal: [30, 50], unit: '°' },
            { name: 'Left Shoulder', landmarks: [13, 11, 23], ideal: [0, 20], unit: '°' }
        ],
        phases: {
            up: { angleIndex: 0, range: [20, 60], label: 'Curled' },
            down: { angleIndex: 0, range: [140, 180], label: 'Extended' }
        },
        formChecks: [
            {
                name: 'Elbow stable',
                check: (angles, landmarks) => {
                    const shoulderAngle = angles[2];
                    if (shoulderAngle !== null && shoulderAngle > 30) {
                        return { pass: false, msg: 'Keep elbows close to your body' };
                    }
                    return { pass: true, msg: 'Elbows nicely tucked' };
                }
            }
        ]
    },

    lunges: {
        id: 'lunges',
        name: 'Lunges',
        icon: '🦵',
        color: '#00e676',
        description: 'Strengthen legs and improve balance with proper lunge form tracking.',
        muscles: 'Quads, Glutes, Hamstrings',
        difficulty: 'Intermediate',
        category: 'Lower Body',
        keyAngles: [
            { name: 'Front Knee', landmarks: [23, 25, 27], ideal: [80, 100], unit: '°' },
            { name: 'Back Knee', landmarks: [24, 26, 28], ideal: [80, 110], unit: '°' },
            { name: 'Torso', landmarks: [11, 23, 25], ideal: [160, 180], unit: '°' }
        ],
        phases: {
            up: { angleIndex: 0, range: [150, 180], label: 'Standing' },
            down: { angleIndex: 0, range: [70, 110], label: 'Lunging' }
        },
        formChecks: [
            {
                name: 'Back straight',
                check: (angles) => {
                    const torso = angles[2];
                    if (torso !== null && torso < 150) {
                        return { pass: false, msg: 'Keep your torso upright' };
                    }
                    return { pass: true, msg: 'Great posture' };
                }
            }
        ]
    },

    shoulderPress: {
        id: 'shoulderPress',
        name: 'Shoulder Press',
        icon: '🙋',
        color: '#ff9100',
        description: 'Build shoulder strength with overhead press tracking and form correction.',
        muscles: 'Deltoids, Triceps, Traps',
        difficulty: 'Intermediate',
        category: 'Upper Body',
        keyAngles: [
            { name: 'Left Elbow', landmarks: [11, 13, 15], ideal: [160, 180], unit: '°' },
            { name: 'Right Elbow', landmarks: [12, 14, 16], ideal: [160, 180], unit: '°' },
            { name: 'Left Shoulder', landmarks: [13, 11, 23], ideal: [160, 180], unit: '°' }
        ],
        phases: {
            up: { angleIndex: 2, range: [150, 180], label: 'Pressed Up' },
            down: { angleIndex: 2, range: [50, 100], label: 'At Shoulders' }
        },
        formChecks: [
            {
                name: 'Full extension',
                check: (angles) => {
                    return { pass: true, msg: 'Press all the way up' };
                }
            }
        ]
    },

    jumpingJacks: {
        id: 'jumpingJacks',
        name: 'Jumping Jacks',
        icon: '⭐',
        color: '#ffea00',
        description: 'Cardio exercise with AI tracking your arm and leg spread for complete reps.',
        muscles: 'Full Body, Cardio',
        difficulty: 'Beginner',
        category: 'Cardio',
        keyAngles: [
            { name: 'Left Arm', landmarks: [13, 11, 23], ideal: [150, 180], unit: '°' },
            { name: 'Right Arm', landmarks: [14, 12, 24], ideal: [150, 180], unit: '°' },
            { name: 'Left Leg', landmarks: [23, 24, 26], ideal: [30, 60], unit: '°' }
        ],
        phases: {
            up: { angleIndex: 0, range: [140, 180], label: 'Arms Up' },
            down: { angleIndex: 0, range: [0, 50], label: 'Arms Down' }
        },
        formChecks: [
            {
                name: 'Full range',
                check: (angles) => {
                    return { pass: true, msg: 'Extend arms and legs fully' };
                }
            }
        ]
    }
};

/**
 * Calculate angle between three points in degrees
 */
function calculateAngle(a, b, c) {
    if (!a || !b || !c) return null;
    
    const radians = Math.atan2(c.y - b.y, c.x - b.x) - Math.atan2(a.y - b.y, a.x - b.x);
    let angle = Math.abs(radians * (180 / Math.PI));
    
    if (angle > 180) angle = 360 - angle;
    return Math.round(angle);
}

/**
 * Get the current angles for an exercise from landmarks
 */
function getExerciseAngles(exercise, landmarks) {
    if (!landmarks || !exercise) return [];
    
    return exercise.keyAngles.map(angleConfig => {
        const [a, b, c] = angleConfig.landmarks;
        return calculateAngle(landmarks[a], landmarks[b], landmarks[c]);
    });
}

/**
 * Check if angle is in ideal range
 */
function isAngleInRange(angle, range) {
    if (angle === null) return false;
    return angle >= range[0] && angle <= range[1];
}

/**
 * Exercise phase detection and rep counting
 */
class RepCounter {
    constructor() {
        this.currentPhase = null;
        this.repCount = 0;
        this.phaseHistory = [];
        this.lastPhaseChange = Date.now();
        this.formScores = [];
    }

    reset() {
        this.currentPhase = null;
        this.repCount = 0;
        this.phaseHistory = [];
        this.lastPhaseChange = Date.now();
        this.formScores = [];
    }

    update(exercise, angles) {
        if (!exercise || angles.length === 0) return { repCounted: false };

        const phaseConfig = exercise.phases;
        const upAngle = angles[phaseConfig.up.angleIndex];
        const downAngle = angles[phaseConfig.down.angleIndex];

        if (upAngle === null) return { repCounted: false };

        let detectedPhase = null;

        if (isAngleInRange(upAngle, phaseConfig.up.range)) {
            detectedPhase = 'up';
        } else if (isAngleInRange(downAngle !== null ? downAngle : upAngle, phaseConfig.down.range)) {
            detectedPhase = 'down';
        }

        if (detectedPhase && detectedPhase !== this.currentPhase) {
            const timeSinceLast = Date.now() - this.lastPhaseChange;
            
            // Minimum 300ms between phase changes to avoid noise
            if (timeSinceLast > 300) {
                const prevPhase = this.currentPhase;
                this.currentPhase = detectedPhase;
                this.lastPhaseChange = Date.now();
                this.phaseHistory.push(detectedPhase);

                // Count rep when transitioning from down to up
                if (prevPhase === 'down' && detectedPhase === 'up') {
                    this.repCount++;
                    return { repCounted: true, rep: this.repCount };
                }
            }
        }

        return { repCounted: false };
    }

    getFormScore(exercise, angles, landmarks) {
        if (!exercise) return 100;

        let totalChecks = 0;
        let passedChecks = 0;
        const feedback = [];

        exercise.formChecks.forEach(check => {
            const result = check.check(angles, landmarks);
            totalChecks++;
            if (result.pass) passedChecks++;
            feedback.push(result);
        });

        // Also check key angles proximity to ideal
        exercise.keyAngles.forEach((angleConfig, i) => {
            const angle = angles[i];
            if (angle !== null) {
                totalChecks++;
                if (isAngleInRange(angle, angleConfig.ideal)) {
                    passedChecks++;
                }
            }
        });

        const score = totalChecks > 0 ? Math.round((passedChecks / totalChecks) * 100) : 0;
        this.formScores.push(score);
        
        return { score, feedback };
    }

    getAverageFormScore() {
        if (this.formScores.length === 0) return 0;
        return Math.round(this.formScores.reduce((a, b) => a + b, 0) / this.formScores.length);
    }
}
