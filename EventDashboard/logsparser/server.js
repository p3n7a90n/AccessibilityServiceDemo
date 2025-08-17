require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');

// Create Express app
const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(bodyParser.json());

// MongoDB Connection
mongoose.connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
}).then(() => console.log('MongoDB Connected'))
  .catch(err => console.error('MongoDB Connection Error:', err));

// Log Schema
const logSchema = new mongoose.Schema({
    logs: [
{

    eventType: String,
    packageName: String,
    data: String,
    deviceIdentifier: String
}
    ], // Array of log strings
    timestamp: { type: Date, default: Date.now }
});

const Log = mongoose.model('Log', logSchema);

// API Route to Receive Logs
app.post('/telemetry-data', async (req, res) => {
    try {
        const { data } = req.body;
        console.log('Received telemetry data:', data);

        if (!data || !Array.isArray(data)) {
            return res.status(400).json({ message: 'Invalid data format' });
        }

        const validLogs = data.filter(log => 
            log.eventType && log.packageName && log.data && log.deviceIdentifier
        );

        if (validLogs.length === 0) {
            return res.status(400).json({ message: 'No valid logs to store' });
        }

        // Save to database
        const newLog = new Log({ logs: validLogs });
        await newLog.save();

        res.status(201).json({ message: 'Logs saved successfully' });
    } catch (error) {
        console.error('Error saving logs:', error);
        res.status(500).json({ message: 'Internal server error' });
    }
});


app.get('/logs', async (req, res) => {
    try {
      // Fetch all logs from MongoDB
      const logs = await Log.find();
  
      const formattedLogs = logs.flatMap(log =>
        log.logs.map(entry => ({
          eventType: entry.eventType,
          packageName: entry.packageName,
          data: entry.data,
          device: entry.deviceIdentifier,
          timestamp: new Date(log.timestamp).toLocaleString(), // Use main timestamp
        }))
      );
  
      res.json(formattedLogs);

    } catch (error) {
      console.error('Error fetching logs:', error);
      res.status(500).json({ message: 'Internal server error' });
    }
  });

// Start Server
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
