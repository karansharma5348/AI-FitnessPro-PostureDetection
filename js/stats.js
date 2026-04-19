/* ================================================
   STATS — Workout history & analytics
   ================================================ */

class StatsManager {
    constructor() {
        this.STORAGE_KEY = 'fitai_workouts';
        this.workouts = this.loadWorkouts();
    }

    loadWorkouts() {
        try {
            const data = localStorage.getItem(this.STORAGE_KEY);
            return data ? JSON.parse(data) : [];
        } catch {
            return [];
        }
    }

    save() {
        try {
            localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.workouts));
        } catch (e) {
            console.warn('Could not save to localStorage:', e);
        }
    }

    addWorkout(workout) {
        this.workouts.unshift({
            id: Date.now(),
            exerciseId: workout.exerciseId,
            exerciseName: workout.exerciseName,
            reps: workout.reps,
            duration: workout.duration,        // in seconds
            formScore: workout.formScore,      // 0-100
            date: new Date().toISOString(),
            icon: workout.icon || '🏋️'
        });
        this.save();
    }

    getTotalWorkouts() {
        return this.workouts.length;
    }

    getTotalReps() {
        return this.workouts.reduce((sum, w) => sum + (w.reps || 0), 0);
    }

    getTotalTimeMinutes() {
        const totalSeconds = this.workouts.reduce((sum, w) => sum + (w.duration || 0), 0);
        return Math.round(totalSeconds / 60);
    }

    getAverageFormScore() {
        const scored = this.workouts.filter(w => w.formScore > 0);
        if (scored.length === 0) return 0;
        return Math.round(scored.reduce((sum, w) => sum + w.formScore, 0) / scored.length);
    }

    getExerciseBreakdown() {
        const breakdown = {};
        this.workouts.forEach(w => {
            if (!breakdown[w.exerciseName]) {
                breakdown[w.exerciseName] = { count: 0, reps: 0, icon: w.icon };
            }
            breakdown[w.exerciseName].count++;
            breakdown[w.exerciseName].reps += w.reps || 0;
        });
        return breakdown;
    }

    getRecentWorkouts(limit = 10) {
        return this.workouts.slice(0, limit);
    }

    clearAll() {
        this.workouts = [];
        this.save();
    }
}
