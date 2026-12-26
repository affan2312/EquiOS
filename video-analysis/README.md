# 🐎 Horse Riding Posture Analysis System

An AI-powered system that analyzes horse riding posture using MediaPipe and provides real-time feedback with video overlays.

## 🎯 What This System Does

- **Analyzes rider posture** from uploaded videos (left, back, right views)
- **Detects key body positions** using MediaPipe Pose (pre-trained model)
- **Provides real-time feedback** on posture corrections needed
- **Inserts visual overlays** into videos showing skeleton and advice
- **Generates detailed analysis** with specific recommendations

## 📊 Posture Metrics Analyzed

- **Upper Arm**: Shoulder-elbow angle (ideal: 0-50°)
- **Forearm**: Elbow joint angle (ideal: 40-90°)
- **Head**: Head tilt (ideal: 0° - straight ahead)
- **Upper Body**: Torso lean (ideal: 0° - upright)

## 🚀 Quick Start

### 1. Test the System
```bash
# Activate virtual environment
source venv/bin/activate

# Run tests to make sure everything works
python test_demo.py
```

### 2. Process a Video File
```bash
# Place your video file in the project folder and name it 'input.mp4'
# Then run:
python pose_demo.py
```

This will create `output_with_analysis.mp4` with:
- Skeleton overlay on the rider
- Real-time posture feedback panel
- Color-coded status indicators (Green/Yellow/Red)

### 3. Start the API Server (for Flutter app)
```bash
# Start the Flask API server
python app.py
```

The server will run on `http://localhost:5000`

## 📱 Flutter App Integration

### Upload Endpoint
```
POST http://localhost:5000/upload
Content-Type: multipart/form-data

Form data:
- video: [video file]
- view: "left" | "back" | "right"
```

### Response Format
```json
{
  "status": "success",
  "file_id": "unique-id",
  "view_type": "left",
  "processed_video_url": "/result/{file_id}/video",
  "analysis_url": "/result/{file_id}/analysis",
  "quick_feedback": {
    "upper_arm": {
      "angle": 25.3,
      "status": "Good",
      "advice": "Perfect posture!",
      "color": "green"
    },
    "forearm": {
      "angle": 75.1,
      "status": "Needs improvement", 
      "advice": "Bend your elbows more - keep them soft",
      "color": "yellow"
    }
  }
}
```

### Flutter Code Example
```dart
import 'package:http/http.dart' as http;
import 'dart:io';

Future<Map<String, dynamic>> uploadVideo(File videoFile, String view) async {
  var uri = Uri.parse("http://localhost:5000/upload");
  var request = http.MultipartRequest('POST', uri)
    ..fields['view'] = view
    ..files.add(await http.MultipartFile.fromPath('video', videoFile.path));
  
  var streamedResponse = await request.send();
  var response = await http.Response.fromStream(streamedResponse);
  
  if (response.statusCode == 200) {
    return json.decode(response.body);
  } else {
    throw Exception('Upload failed');
  }
}
```

## 🔧 API Endpoints

- `GET /health` - Health check
- `POST /upload` - Upload video for analysis
- `GET /result/{file_id}/video` - Download processed video
- `GET /result/{file_id}/analysis` - Get detailed analysis
- `GET /views` - Get supported view types
- `GET /ideal-angles` - Get ideal angle ranges

## 📁 Project Structure

```
horse_pose_project/
├── venv/                    # Python virtual environment
├── uploads/                 # Temporary uploaded videos
├── results/                 # Processed videos and results
├── pose_demo.py            # Main analysis script
├── app.py                  # Flask API server
├── test_demo.py            # Test suite
└── README.md               # This file
```

## 🎨 Visual Feedback System

The system provides three levels of feedback:

### 🟢 Green (Good)
- Posture is within ideal range
- "Perfect posture!" or "Keep it up!"

### 🟡 Yellow (Needs Improvement)
- Minor adjustments needed
- Specific advice like "Bend your elbows more"

### 🔴 Red (Needs Correction)
- Significant improvement needed
- Detailed correction advice

## 🔄 How It Works

1. **Video Upload**: User uploads video via Flutter app
2. **Frame Extraction**: System processes video frame by frame
3. **Pose Detection**: MediaPipe detects 33 body landmarks
4. **Angle Calculation**: Computes key posture angles
5. **Comparison**: Compares with ideal riding posture ranges
6. **Feedback Generation**: Creates specific advice for corrections
7. **Video Overlay**: Draws skeleton and feedback on video
8. **Results**: Returns processed video + analysis JSON

## 🎯 Ideal Posture Ranges

Based on equestrian best practices:

- **Upper Arm**: 0-50° (relaxed, natural position)
- **Forearm**: 40-90° (soft elbow, good rein contact)
- **Head**: 0° (looking straight ahead)
- **Upper Body**: 0° (upright, balanced)

## 🛠 Customization

You can adjust the ideal angles in `pose_demo.py`:

```python
self.ideal_angles = {
    'upper_arm': {'min': 0, 'max': 50, 'ideal': 25},
    'forearm': {'min': 40, 'max': 90, 'ideal': 65},
    'head': {'min': -5, 'max': 5, 'ideal': 0},
    'upper_body': {'min': -5, 'max': 5, 'ideal': 0},
}
```

## 🚨 Troubleshooting

### MediaPipe Installation Issues
- Make sure you're using Python 3.8-3.11 (not 3.12+)
- Recreate virtual environment: `rm -rf venv && python3.10 -m venv venv`

### Video Processing Issues
- Supported formats: MP4, MOV, AVI, MKV
- Minimum resolution: 480p recommended
- Good lighting helps with pose detection

### API Connection Issues
- Make sure Flask server is running on port 5000
- Use `0.0.0.0` host to allow external connections
- For mobile testing, use ngrok: `ngrok http 5000`

## 📞 Next Steps

1. **Test with your videos**: Place sample riding videos in the folder
2. **Customize feedback**: Adjust ideal angles and advice messages
3. **Integrate with Flutter**: Use the API endpoints in your app
4. **Add more views**: Extend to analyze horse pose as well
5. **Improve accuracy**: Fine-tune based on real riding coach feedback

## 🏆 Features Ready to Use

✅ Pre-trained MediaPipe model (no training needed)  
✅ Real-time pose detection  
✅ Video overlay system  
✅ RESTful API for Flutter integration  
✅ Multiple view support (left/back/right)  
✅ Color-coded feedback system  
✅ Detailed analysis reports  

---

**Ready to analyze some horse riding videos! 🐎**
# equios-video-analystics
<<<<<<< HEAD
# equios-video-analystics
=======
>>>>>>> 1cf30b71cd8f9b43b259cb90bc067e82482b229c
