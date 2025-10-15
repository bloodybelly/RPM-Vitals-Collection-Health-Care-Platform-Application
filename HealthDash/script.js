// find data from MongoDB
import mongoose from 'mongoose';

await mongoose.connect('mongodb://localhost:27017/HealthData');

const HealthDataSchema = new mongoose.Schema({
    PatientId: String,
    DoctorId: String,
    HeartRate: [Number],
    bpm: Number,
    spo2: Number,
    blood_pressure: {systolic: Number, diastolic: Number},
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

HealthDataSchema.methods.speak = function speak() {
    console.log("Data Saved Successfully!....");
};

const HealthRecord = mongoose.model('HealthRecord', HealthDataSchema);

const HealthRecords = await HealthRecord.find();
console.log(HealthRecords);

mongoose.connection.close();

// host data as a json file
import http from 'http';

const hostname = '127.0.0.1';
const port = 3000;

const server = http.createServer((req, res) => {
    console.log("Request received:", req.url);

    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

    if (req.method === 'OPTIONS') {
        res.writeHead(204);
        return res.end();
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(HealthRecords));
});

server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
});