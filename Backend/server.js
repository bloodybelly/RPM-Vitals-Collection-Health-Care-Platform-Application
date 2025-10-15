import mongoose from 'mongoose';

const MONGO_URI = 'mongodb://localhost:27017/HealthData';

// Define Schema only once
const HealthDataSchema = new mongoose.Schema({
    PatientId: String,
    PatientName: String,
    DoctorId: String,
    HeartRate: [Number],
    bpm: Number,
    spo2: Number,
    blood_pressure: { systolic: Number, diastolic: Number },
    RespiratoryRate: Number,
    SkinTemperature: Number,
    ActivityCalories: Number,
    SleepTracking: String,
    weight: Number,
    age: Number,
    height: Number,
    gender: String,
    activityLevel: String,
    weeklyExerciseHours: Number,
    lastWorkout: String
});

// Attach methods only once
HealthDataSchema.methods.speak = function speak() {
    console.log("\nData Saved Successfully!....\n");
};

// Use existing model if it exists, otherwise define it
const HealthRecord = mongoose.models.HealthRecord || mongoose.model('HealthRecord', HealthDataSchema);

async function saveHealthData(data) {
    try {
        await mongoose.connect(MONGO_URI, {
            useNewUrlParser: true,
            useUnifiedTopology: true
        });

        const patient_1 = new HealthRecord(data);

        await patient_1.save();
        patient_1.speak();

        await mongoose.disconnect(); // Close connection properly
    } catch (error) {
        console.error("Error saving health data:", error);
    }
}

const checkVitalChanges = (currentData, previousData, thresholdData) => {
    let changeCount = 0;

    for (let key in thresholdData) {
        if (key in currentData && key in previousData) {
            if (typeof currentData[key] === 'object' && !Array.isArray(currentData[key])) { // For nested structures like blood_pressure
                for (let subKey in currentData[key]) {
                    if (Math.abs(currentData[key][subKey] - previousData[key][subKey]) > thresholdData[key][subKey]) {
                        changeCount++;
                    }
                }
            } else if (Array.isArray(currentData[key])) { // For lists like HeartRate
                let currentAvg = currentData[key].reduce((a, b) => a + b, 0) / currentData[key].length;
                let previousAvg = previousData[key].reduce((a, b) => a + b, 0) / previousData[key].length;
                if (Math.abs(currentAvg - previousAvg) > thresholdData[key]) {
                    changeCount++;
                }
            } else {
                if (Math.abs(currentData[key] - previousData[key]) > thresholdData[key]) {
                    changeCount++;
                }
            }
        }
    }

    return changeCount > 3;
};

const thresholdData = {
    "bpm": 2,
    "spo2": 1,
    "blood_pressure": { "systolic": 3, "diastolic": 2 },
    "RespiratoryRate": 1,
    "SkinTemperature": 0.2,
    "ActivityCalories": 50,
    "SleepTracking": 15,  // Threshold in minutes
    "HeartRate": 3,  // Threshold for average difference
    "lastWorkout": 1  // Threshold in days
};

let currentData = {};

const fetchData = async () => {
    try {
        const response = await fetch('http://192.168.121.190:5000/patientVitals');
        const result = await response.json();
        const previousData = currentData;
        currentData = result;
        if (checkVitalChanges(currentData, previousData, thresholdData)) {
            saveHealthData(currentData);
        }
    } catch (error) {
        console.log(error.message);
    }
};

setInterval(fetchData, 5000);