#!/usr/bin/env python3
"""
Flask API for Horse Riding Posture Analysis
Upload videos via Flutter app and get analyzed results back
"""

from flask import Flask, request, jsonify, send_file
from flask_cors import CORS
from google.cloud import storage
import os
import uuid
import json
import time
import random
import string
import requests
from werkzeug.utils import secure_filename
from datetime import datetime

# Import heavy modules directly for detailed analysis
import cv2
import mediapipe as mp

# Defer other heavy imports until needed to avoid startup timeouts
# from pose_demo import process_video, HorseRidingAnalyzer
# from horse_pose_detector import HorsePoseDetector

app = Flask(__name__)
CORS(app)  # Enable CORS for Flutter app

# Configuration
UPLOAD_FOLDER = 'uploads'
ALLOWED_EXTENSIONS = {'mp4', 'mov', 'avi', 'mkv', 'webm', 'flv'}
MAX_FILE_SIZE = 500 * 1024 * 1024  # 500MB limit

# Increase Flask timeout for video processing
app.config['SEND_FILE_MAX_AGE_DEFAULT'] = 0
app.config['MAX_CONTENT_LENGTH'] = MAX_FILE_SIZE

# GCP Configuration
PROJECT_ID = os.environ.get("GCP_PROJECT_ID")
BUCKET_NAME = os.environ.get("GCS_BUCKET")

# Analytics API Configuration
ANALYTICS_API_URL = "https://equios-node-795560498566.asia-south1.run.app/video_analytics/create"

# OpenAI API Configuration
OPENAI_API_URL = "https://api.openai.com/v1/chat/completions"
OPENAI_API_KEY = os.environ.get("OPENAI_API_KEY", "")

# GCP reads GOOGLE_APPLICATION_CREDENTIALS from the environment

# Create folders if they don't exist
os.makedirs(UPLOAD_FOLDER, exist_ok=True)

def allowed_file(filename):
    return '.' in filename and filename.rsplit('.', 1)[1].lower() in ALLOWED_EXTENSIONS

def check_file_size(file):
    """Check if file size is within limits"""
    file.seek(0, 2)  # Seek to end
    file_size = file.tell()
    file.seek(0)  # Reset to beginning
    return file_size <= MAX_FILE_SIZE

def generate_unique_filename(original_filename):
    """Generate a unique filename with random identifier"""
    identifier = ''.join(random.choices(string.digits, k=16))
    secure_name = secure_filename(original_filename)
    return f"{identifier}-{secure_name}"

def create_video_analytics_record(user_id, ai_response, video_url, analysis_type='rider'):
    """Create video analytics record by calling the external API"""
    try:
        payload = {
            "user_id": user_id,
            "ai_response": json.dumps(ai_response),  # Convert to JSON string
            "video_url": video_url,
            "type": analysis_type  # Add type at top level
        }
        
        headers = {
            'Content-Type': 'application/json'
        }
        
        print(f"📊 Creating video analytics record for user {user_id}")
        print(f"   Video URL: {video_url}")
        print(f"   Analytics API: {ANALYTICS_API_URL}")
        
        response = requests.post(ANALYTICS_API_URL, json=payload, headers=headers, timeout=30)
        
        if response.status_code == 200:
            print(f"✅ Video analytics record created successfully")
            return {
                'success': True,
                'analytics_id': response.json().get('id') if response.json() else None,
                'message': 'Video analytics record created'
            }
        else:
            print(f"❌ Failed to create video analytics record: {response.status_code}")
            print(f"   Response: {response.text}")
            return {
                'success': False,
                'error': f'Analytics API returned {response.status_code}',
                'message': 'Failed to create video analytics record'
            }
            
    except requests.exceptions.Timeout:
        print(f"⏰ Timeout calling analytics API")
        return {
            'success': False,
            'error': 'Timeout calling analytics API',
            'message': 'Analytics API timeout'
        }
    except requests.exceptions.RequestException as e:
        print(f"❌ Error calling analytics API: {str(e)}")
        return {
            'success': False,
            'error': f'Request error: {str(e)}',
            'message': 'Failed to call analytics API'
        }
    except Exception as e:
        print(f"❌ Unexpected error creating analytics record: {str(e)}")
        return {
            'success': False,
            'error': f'Unexpected error: {str(e)}',
            'message': 'Failed to create analytics record'
        }

def upload_to_gcp(file_data, filename, content_type):
    """Upload file to Google Cloud Storage and return public URL"""
    try:
        # Initialize the storage client
        storage_client = storage.Client(project=PROJECT_ID)
        bucket = storage_client.bucket(BUCKET_NAME)
        
        # Generate unique filename
        unique_filename = generate_unique_filename(filename)
        blob = bucket.blob(unique_filename)
        
        # Set metadata
        blob.metadata = {
            'originalname': filename,
            'uploadTime': datetime.utcnow().isoformat()
        }
        
        # Upload the file
        blob.upload_from_string(
            file_data,
            content_type=content_type
        )
        
        # Make the blob publicly accessible
        blob.make_public()
        
        # Return the public URL
        file_url = f"https://storage.googleapis.com/{BUCKET_NAME}/{unique_filename}"
        return file_url
    
    except Exception as e:
        print(f"Error uploading to GCP: {str(e)}")
        raise e

def call_openai_for_posture_analysis(posture_assessment_json):
    """Call OpenAI API to get AI-generated posture analysis feedback"""
    try:
        system_prompt = """You are an AI riding-posture analyzer.

Your task:
- Read the JSON I send.
- For every body part where status is "Needs improvement", "Needs correction", or similar:
    1. Explain what is wrong (based on the angle and status).
    2. Explain what the correct/ideal position should be.
- Keep the explanation short (1–2 lines), similar to Ridesum AI style.
- Ignore anything "Not analyzed" or "Not detected".
- Do NOT give exercises or recommendations.
- Output format:

● Shoulder Drop
Your shoulders are uneven. They should be level and balanced.

● Upper body Tilt
Your upper body is leaning backward. Keep it straight and centered.

Follow this style for all items."""

        payload = {
            "model": "gpt-5.1",
            "messages": [
                {
                    "role": "system",
                    "content": system_prompt
                },
                {
                    "role": "user",
                    "content": json.dumps(posture_assessment_json)
                }
            ]
        }
        
        headers = {
            'Content-Type': 'application/json',
            'Authorization': f'Bearer {OPENAI_API_KEY}'
        }
        
        print(f"🤖 Calling OpenAI API for posture analysis")
        
        response = requests.post(OPENAI_API_URL, json=payload, headers=headers, timeout=30)
        
        if response.status_code == 200:
            response_data = response.json()
            ai_content = response_data.get('choices', [{}])[0].get('message', {}).get('content', '')
            print(f"✅ OpenAI API response received")
            return {
                'success': True,
                'content': ai_content
            }
        else:
            print(f"❌ OpenAI API returned {response.status_code}: {response.text}")
            return {
                'success': False,
                'content': '',
                'error': f'OpenAI API returned {response.status_code}'
            }
            
    except requests.exceptions.Timeout:
        print(f"⏰ Timeout calling OpenAI API")
        return {
            'success': False,
            'content': '',
            'error': 'Timeout calling OpenAI API'
        }
    except requests.exceptions.RequestException as e:
        print(f"❌ Error calling OpenAI API: {str(e)}")
        return {
            'success': False,
            'content': '',
            'error': f'Request error: {str(e)}'
        }
    except Exception as e:
        print(f"❌ Unexpected error calling OpenAI API: {str(e)}")
        return {
            'success': False,
            'content': '',
            'error': f'Unexpected error: {str(e)}'
        }

def _is_landmark_visible(landmark, visibility_threshold=0.5):
    """Check if a landmark is visible based on a threshold"""
    return landmark and landmark.visibility > visibility_threshold

# Lazy loading functions to avoid startup timeouts
def get_horse_riding_analyzer():
    """Lazy load HorseRidingAnalyzer to avoid startup timeouts"""
    try:
        from pose_demo import HorseRidingAnalyzer
        return HorseRidingAnalyzer()
    except ImportError as e:
        print(f"Warning: Could not import HorseRidingAnalyzer: {e}")
        return None

def get_horse_pose_detector():
    """Lazy load HorsePoseDetector to avoid startup timeouts"""
    try:
        from horse_pose_detector import HorsePoseDetector
        return HorsePoseDetector()
    except ImportError as e:
        print(f"Warning: Could not import HorsePoseDetector: {e}")
        return None

def get_cv2():
    """Lazy load cv2 to avoid startup timeouts"""
    try:
        import cv2
        return cv2
    except ImportError as e:
        print(f"Warning: Could not import cv2: {e}")
        return None

def get_video_rotation(video_path):
    """Get video rotation from metadata using ffprobe"""
    import subprocess
    try:
        # First try to get rotation from stream tags
        cmd = [
            'ffprobe',
            '-v', 'quiet',
            '-select_streams', 'v:0',
            '-show_entries', 'stream_tags=rotate',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            video_path
        ]
        result = subprocess.run(cmd, capture_output=True, text=True, timeout=5)
        if result.returncode == 0 and result.stdout.strip():
            rotation = int(result.stdout.strip())
            if rotation != 0:
                print(f"📹 Rotation metadata found: {rotation}°")
                return rotation
        
        # Also check display matrix rotation (some videos use this)
        cmd2 = [
            'ffprobe',
            '-v', 'quiet',
            '-select_streams', 'v:0',
            '-show_entries', 'side_data=rotation',
            '-of', 'default=noprint_wrappers=1:nokey=1',
            video_path
        ]
        result2 = subprocess.run(cmd2, capture_output=True, text=True, timeout=5)
        if result2.returncode == 0 and result2.stdout.strip():
            rotation = int(result2.stdout.strip())
            if rotation != 0:
                print(f"📹 Rotation from side_data found: {rotation}°")
                return rotation
        
        return 0
    except (FileNotFoundError, subprocess.TimeoutExpired, ValueError) as e:
        print(f"⚠️  Could not detect rotation metadata: {e}")
        return 0

def apply_rotation(frame, rotation):
    """Apply rotation to frame if needed"""
    cv2_module = get_cv2()
    if cv2_module is None:
        return frame
    
    if rotation == 90:
        # Rotate 90 degrees clockwise
        frame = cv2_module.rotate(frame, cv2_module.ROTATE_90_CLOCKWISE)
    elif rotation == 180:
        # Rotate 180 degrees
        frame = cv2_module.rotate(frame, cv2_module.ROTATE_180)
    elif rotation == 270 or rotation == -90:
        # Rotate 90 degrees counter-clockwise
        frame = cv2_module.rotate(frame, cv2_module.ROTATE_90_COUNTERCLOCKWISE)
    return frame

def convert_to_web_format(input_path, output_path):
    """Convert video to web-compatible H.264 format using ffmpeg"""
    import subprocess
    try:
        # Use ffmpeg to convert to H.264 with web-compatible settings
        cmd = [
            'ffmpeg',
            '-i', input_path,
            '-c:v', 'libx264',           # H.264 video codec
            '-preset', 'medium',          # Encoding speed/quality tradeoff
            '-crf', '23',                 # Quality (lower = better, 23 is default)
            '-c:a', 'aac',                # AAC audio codec
            '-b:a', '128k',               # Audio bitrate
            '-movflags', '+faststart',    # Enable streaming
            '-pix_fmt', 'yuv420p',        # Pixel format for compatibility
            '-y',                         # Overwrite output file
            output_path
        ]
        
        result = subprocess.run(cmd, capture_output=True, text=True)
        
        if result.returncode != 0:
            print(f"⚠️  FFmpeg error: {result.stderr}")
            # If ffmpeg fails, just copy the original file
            import shutil
            shutil.copy2(input_path, output_path)
            print("⚠️  Using original video format (ffmpeg failed)")
        else:
            print(f"✅ Video converted to web-compatible format")
            
    except FileNotFoundError:
        # If ffmpeg is not installed, just copy the original file
        print("⚠️  FFmpeg not found, using original video format")
        import shutil
        shutil.copy2(input_path, output_path)
    except Exception as e:
        print(f"⚠️  Error converting video: {e}")
        # Fallback to original file
        import shutil
        shutil.copy2(input_path, output_path)

def process_video_sync(file_id, input_path, analysis_type):
    """Process video synchronously and return results"""
    start_time = time.time()
    
    try:
        analyzer = get_horse_riding_analyzer()
        if analyzer is None:
            raise Exception('Failed to initialize pose analyzer')
        
        if analysis_type == 'rider':
            # Process rider-only analysis
            best_view_analysis = analyze_rider_all_views_and_find_best(input_path, analyzer)
            output_filename = f"{file_id}_rider_analyzed.mp4"
            temp_output_path = os.path.join(UPLOAD_FOLDER, f"temp_{output_filename}")
            final_output_path = os.path.join(UPLOAD_FOLDER, output_filename)
            
            # Process video
            process_rider_video(input_path, temp_output_path, best_view_analysis['best_view'])
            
            # Re-encode to web-compatible format
            convert_to_web_format(temp_output_path, final_output_path)
            
            # Remove temp file
            if os.path.exists(temp_output_path):
                os.remove(temp_output_path)
            
            # Upload to Google Cloud Storage
            try:
                with open(final_output_path, 'rb') as f:
                    file_data = f.read()
                gcs_url = upload_to_gcp(file_data, output_filename, 'video/mp4')
                print(f"✅ Uploaded to GCS: {gcs_url}")
            except Exception as gcs_error:
                # Clean up files
                if os.path.exists(final_output_path):
                    os.remove(final_output_path)
                if os.path.exists(input_path):
                    os.remove(input_path)
                raise Exception(f"Failed to upload to GCS: {gcs_error}")
            
            # Clean up local files after successful upload
            if os.path.exists(final_output_path):
                os.remove(final_output_path)
            
            # Generate simple posture assessment with ideal ranges
            posture_assessment = generate_simple_rider_posture_assessment(
                best_view_analysis.get('measurements', {}),
                best_view_analysis['best_view']
            )
            
            # Add diagnostic info
            measurements_data = best_view_analysis.get('measurements', {})
            num_measurements = len(measurements_data.get('measurements', {}))
            best_view = best_view_analysis['best_view']
            detailed_analysis = best_view_analysis.get('detailed_analysis', {})
            
            result = {
                'status': 'success',
                'file_id': file_id,
                'analysis_type': 'rider_only',
                'video_url': gcs_url,
                'best_view': best_view,
                'measurements': measurements_data,
                'rider_posture_assessment': posture_assessment,
                'view_scores': best_view_analysis.get('view_scores', {}),
                'processing_time': time.time() - start_time,
                'timestamp': datetime.now().isoformat(),
                'diagnostics': {
                    'poses_detected': num_measurements > 0,
                    'number_of_measurements': num_measurements,
                    'best_view_score': best_view_analysis.get('view_scores', {}).get(best_view, 0),
                    'frames_analyzed': detailed_analysis.get('sampled_frames', 0),
                    'frames_with_poses': detailed_analysis.get('frames_with_poses', 0),
                    'detection_rate_percent': round(detailed_analysis.get('detection_rate', 0), 1),
                    'message': 'No poses detected. Make sure the rider is clearly visible in the frame.' if num_measurements == 0 else 'Poses detected successfully'
                }
            }
            
        elif analysis_type == 'horse':
            # Process horse-only analysis
            best_view_analysis = analyze_horse_all_views_and_find_best(input_path, analyzer)
            output_filename = f"{file_id}_horse_analyzed.mp4"
            temp_output_path = os.path.join(UPLOAD_FOLDER, f"temp_{output_filename}")
            final_output_path = os.path.join(UPLOAD_FOLDER, output_filename)
            
            # Process video
            process_horse_video(input_path, temp_output_path, best_view_analysis['best_view'])
            
            # Re-encode to web-compatible format
            convert_to_web_format(temp_output_path, final_output_path)
            
            # Remove temp file
            if os.path.exists(temp_output_path):
                os.remove(temp_output_path)
            
            # Upload to Google Cloud Storage
            try:
                with open(final_output_path, 'rb') as f:
                    file_data = f.read()
                gcs_url = upload_to_gcp(file_data, output_filename, 'video/mp4')
                print(f"✅ Uploaded to GCS: {gcs_url}")
            except Exception as gcs_error:
                # Clean up files
                if os.path.exists(final_output_path):
                    os.remove(final_output_path)
                if os.path.exists(input_path):
                    os.remove(input_path)
                raise Exception(f"Failed to upload to GCS: {gcs_error}")
            
            # Clean up local files after successful upload
            if os.path.exists(final_output_path):
                os.remove(final_output_path)
            
            result = {
                'status': 'success',
                'file_id': file_id,
                'analysis_type': 'horse_only',
                'video_url': gcs_url,
                'best_view': best_view_analysis['best_view'],
                'horse_analysis': best_view_analysis.get('horse_analysis', {}),
                'view_scores': best_view_analysis.get('view_scores', {}),
                'processing_time': time.time() - start_time,
                'timestamp': datetime.now().isoformat()
            }
        
        # Clean up input file
        if os.path.exists(input_path):
            os.remove(input_path)
        
        return result
        
    except Exception as e:
        # Clean up input file on error
        if os.path.exists(input_path):
            os.remove(input_path)
        raise e

@app.route('/', methods=['GET'])
def home():
    """Root endpoint for basic health check"""
    return jsonify({
        'status': 'success',
        'message': 'Horse Riding Posture Analysis API is running on Cloud Run!',
        'timestamp': datetime.now().isoformat()
    }), 200

@app.route('/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        'status': 'healthy',
        'message': 'Horse Riding Posture Analysis API is running',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/test', methods=['GET'])
def test_endpoint():
    """Simple test endpoint that doesn't require heavy imports"""
    return jsonify({
        'status': 'success',
        'message': 'API is working! Heavy ML models will load on first video upload.',
        'timestamp': datetime.now().isoformat(),
        'note': 'This endpoint works without loading MediaPipe or YOLO models'
    })

@app.route('/upload/rider', methods=['POST'])
def upload_video_rider_only():
    """Upload video for rider-only analysis (synchronous processing)"""
    try:
        # Check if video file is present
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400
        
        file = request.files['video']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Allowed: mp4, mov, avi, mkv'}), 400
        
        # Check file size
        if not check_file_size(file):
            return jsonify({'error': f'File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB'}), 400
        
        # Get user_id from form data
        user_id = request.form.get('user_id')
        if not user_id:
            return jsonify({'error': 'user_id is required'}), 400
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        file_extension = file.filename.rsplit('.', 1)[1].lower()
        input_filename = f"{file_id}.{file_extension}"
        input_path = os.path.join(UPLOAD_FOLDER, input_filename)
        
        # Save uploaded file
        file.save(input_path)
        
        # Process video synchronously
        result = process_video_sync(file_id, input_path, 'rider')
        
        # If processing was successful, call OpenAI API and add AI response
        if result.get('status') == 'success':
            # Get the posture assessment
            posture_assessment = result.get('rider_posture_assessment', {})
            
            # Call OpenAI API to get AI-generated feedback
            openai_result = call_openai_for_posture_analysis(posture_assessment)
            
            # Add AI response to posture assessment
            if openai_result.get('success'):
                posture_assessment['ai_response'] = openai_result.get('content', '')
                result['rider_posture_assessment'] = posture_assessment
                print(f"✅ AI response added to posture assessment")
            else:
                # If OpenAI call fails, still add empty ai_response field
                posture_assessment['ai_response'] = ''
                result['rider_posture_assessment'] = posture_assessment
                print(f"⚠️  OpenAI API call failed, but continuing with empty ai_response")
            
            # Create video analytics record
            analytics_result = create_video_analytics_record(
                user_id=user_id,
                ai_response=result.get('rider_posture_assessment', {}),
                video_url=result.get('video_url', ''),
                analysis_type='rider'
            )
            
            # Add analytics creation result to response
            result['analytics_creation'] = analytics_result
            
            if analytics_result.get('success'):
                print(f"✅ Complete flow successful for user {user_id}")
            else:
                print(f"⚠️  Video processed but analytics creation failed for user {user_id}")
        else:
            print(f"❌ Video processing failed for user {user_id}")
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/upload/horse', methods=['POST'])
def upload_video_horse_only():
    """Upload video for horse-only analysis (synchronous processing)"""
    try:
        # Check if video file is present
        if 'video' not in request.files:
            return jsonify({'error': 'No video file provided'}), 400
        
        file = request.files['video']
        if file.filename == '':
            return jsonify({'error': 'No file selected'}), 400
        
        if not allowed_file(file.filename):
            return jsonify({'error': 'Invalid file type. Allowed: mp4, mov, avi, mkv'}), 400
        
        # Check file size
        if not check_file_size(file):
            return jsonify({'error': f'File too large. Maximum size: {MAX_FILE_SIZE // (1024*1024)}MB'}), 400
        
        # Get user_id from form data
        user_id = request.form.get('user_id')
        if not user_id:
            return jsonify({'error': 'user_id is required'}), 400
        
        # Generate unique filename
        file_id = str(uuid.uuid4())
        file_extension = file.filename.rsplit('.', 1)[1].lower()
        input_filename = f"{file_id}.{file_extension}"
        input_path = os.path.join(UPLOAD_FOLDER, input_filename)
        
        # Save uploaded file
        file.save(input_path)
        
        # Process video synchronously
        result = process_video_sync(file_id, input_path, 'horse')
        
        # If processing was successful, create video analytics record
        if result.get('status') == 'success':
            analytics_result = create_video_analytics_record(
                user_id=user_id,
                ai_response=result.get('horse_analysis', {}),
                video_url=result.get('video_url', ''),
                analysis_type='horse'
            )
            
            # Add analytics creation result to response
            result['analytics_creation'] = analytics_result
            
            if analytics_result.get('success'):
                print(f"✅ Complete flow successful for user {user_id}")
            else:
                print(f"⚠️  Video processed but analytics creation failed for user {user_id}")
        else:
            print(f"❌ Video processing failed for user {user_id}")
        
        return jsonify(result), 200
        
    except Exception as e:
        return jsonify({'error': str(e)}), 500

@app.route('/status/<file_id>', methods=['GET'])
def get_processing_status(file_id):
    """Status endpoint - Not needed for synchronous processing"""
    return jsonify({
        'message': 'Status tracking not available. API now processes videos synchronously.',
        'note': 'Upload endpoints return complete results directly in the response.',
        'file_id': file_id,
        'timestamp': datetime.now().isoformat()
    }), 200

def analyze_rider_all_views_and_find_best(video_path, analyzer):
    """Analyze all views and return best measurements from each view"""
    all_measurements = {}
    all_detailed_analyses = {}
    
    for view_type in ['left', 'back', 'right']:
        # Generate detailed rider analysis for this view
        detailed_analysis = generate_rider_analysis(video_path, analyzer, view_type)
        all_detailed_analyses[view_type] = detailed_analysis
        
        # Generate rider measurements for this view
        rider_measurements = generate_rider_measurements_from_analysis(detailed_analysis, view_type, analyzer)
        all_measurements[view_type] = rider_measurements
    
    # Combine best measurements from all views
    combined_measurements = combine_best_measurements_from_all_views(all_measurements, analyzer)
    
    # Determine overall best view for display (most measurements detected)
    view_scores = {}
    for view_type_key, rider_measurements_data in all_measurements.items():
        # Extract measurements and visible_landmark_counts
        measurements = rider_measurements_data.get('measurements', {})
        visible_landmark_counts = rider_measurements_data.get('visible_landmark_counts', {})
        
        score = calculate_view_score(measurements, view_type_key, visible_landmark_counts)
        view_scores[view_type_key] = score
    
    best_view = max(view_scores, key=view_scores.get)
    
    return {
        'best_view': best_view,
        'measurements': combined_measurements,
        'view_scores': view_scores,
        'detailed_analysis': all_detailed_analyses[best_view]  # Include detailed analysis for diagnostics
    }

def analyze_horse_all_views_and_find_best(video_path, analyzer):
    """Analyze all views for horse-only and return the best one"""
    view_scores = {}
    all_analyses = {}
    
    for view_type in ['left', 'back', 'right']:
        # Generate horse analysis for this view
        horse_analysis = generate_horse_analysis(video_path, analyzer, view_type)
        all_analyses[view_type] = horse_analysis
        
        # Calculate score based on horse detection quality (placeholder)
        score = calculate_horse_view_score(horse_analysis)
        view_scores[view_type] = score
    
    # Find the best view
    best_view = max(view_scores, key=view_scores.get)
    
    return {
        'best_view': best_view,
        'horse_analysis': all_analyses[best_view],
        'view_scores': view_scores
    }

def combine_best_measurements_from_all_views(all_measurements, analyzer):
    """Combine the best measurements from all views - use whichever view detected each angle best"""
    
    # Define which measurements are best detected in which views
    view_measurement_preference = {
        # Side views are best for these measurements
        'head': ['left', 'right'],
        'upper_body': ['left', 'right'],
        'upper_arm': ['left', 'right'],
        'forearm': ['left', 'right'],
        'lower_leg': ['left', 'right'],
        
        # Back view is best for these measurements
        'shoulder_drop': ['back'],
        'elbow_drop': ['back'],
        'knee_drop': ['back'],
        'head_tilt': ['back'],
        'upper_body_tilt': ['back'],
        'hip_drop': ['back'],
        'ankle_drop': ['back']
    }
    
    combined_measurements = {}
    
    # For each measurement, pick the best view that detected it
    for metric_key, preferred_views in view_measurement_preference.items():
        best_measurement = None
        best_view = None
        
        # Try preferred views first, then fallback to any view that detected it
        all_views_to_try = preferred_views + ['left', 'back', 'right']
        
        for view_type in all_views_to_try:
            if view_type in all_measurements:
                view_measurements = all_measurements[view_type].get('measurements', {})
                if metric_key in view_measurements:
                    measurement_data = view_measurements[metric_key]
                    # Check if this measurement has valid data
                    if (measurement_data.get('current_angle') != 'N/A' and 
                        isinstance(measurement_data.get('current_angle'), (int, float)) and
                        measurement_data.get('total_samples', 0) > 0):
                        
                        # Prefer measurements with more samples (better detection)
                        if (best_measurement is None or 
                            measurement_data.get('total_samples', 0) > best_measurement.get('total_samples', 0)):
                            best_measurement = measurement_data
                            best_view = view_type
        
        # Add the best measurement found, or create N/A if none found
        if best_measurement:
            combined_measurements[metric_key] = best_measurement
            print(f"✅ Using {metric_key} from {best_view} view: {best_measurement['current_angle']}°")
        else:
            # Create N/A measurement
            ideal_data = analyzer.ideal_angles.get(metric_key, {'min': 0, 'max': 0})
            combined_measurements[metric_key] = {
                'name': analyzer.get_clean_metric_name(metric_key),
                'current_angle': 'N/A',
                'ideal_min': ideal_data.get('min', 0),
                'ideal_max': ideal_data.get('max', 0),
                'ideal_range': f"{ideal_data.get('min', 0)}-{ideal_data.get('max', 0)}°",
                'status': 'Not detected',
                'color': 'gray',
                'deviation': 'N/A',
                'advice': 'Unable to detect this measurement from any view',
                'total_samples': 0
            }
            print(f"❌ No valid detection for {metric_key} in any view")
    
    return {
        'view_type': 'combined',
        'view_name': 'Best Measurements from All Views',
        'measurements': combined_measurements,
        'analysis_summary': {
            'total_measurements': len(combined_measurements),
            'detected_measurements': len([m for m in combined_measurements.values() if m.get('current_angle') != 'N/A'])
        }
    }

def calculate_view_score(measurements, view_type, visible_landmark_counts):
    """Calculate a score for how good a view is for rider analysis, prioritizing characteristic measurements and landmark visibility"""
    
    if not measurements:
        return 0
    
    score = 0
    
    # Define characteristic measurements for each view
    side_view_metrics = ['head', 'upper_body', 'upper_arm', 'forearm', 'lower_leg']
    back_view_metrics = ['shoulder_drop', 'elbow_drop', 'knee_drop', 'head_tilt', 'upper_body_tilt', 'hip_drop', 'ankle_drop']
    
    # Base score for each detected measurement
    for metric_key, data in measurements.items():
        if data.get('current_angle') != 'N/A' and data.get('total_samples', 0) > 0:
            score += 10 # Base score for detecting any measurement
            if data.get('status') == 'Good':
                score += 5 # Bonus for good quality measurement
            
            # Add bonus for characteristic measurements
            if view_type in ['left', 'right'] and metric_key in side_view_metrics:
                score += 20 # Higher bonus for side-specific metrics in side views
            elif view_type == 'back' and metric_key in back_view_metrics:
                score += 20 # Higher bonus for back-specific metrics in back view
    
    # Apply penalties/bonuses based on visible landmark counts
    if view_type == 'left':
        # Max possible left side landmarks counted in generate_rider_analysis is 5
        if visible_landmark_counts.get('left_side_landmarks', 0) < 3: # If less than 3 key left landmarks are visible
            score -= 100 # Heavy penalty
        elif visible_landmark_counts.get('left_side_landmarks', 0) >= 4:
            score += 50 # Bonus for good left side visibility
        
        # Penalize if right side landmarks are also highly visible in a supposed left view
        if visible_landmark_counts.get('right_side_landmarks', 0) > 2:
            score -= 50
            
    elif view_type == 'right':
        # Max possible right side landmarks counted in generate_rider_analysis is 5
        if visible_landmark_counts.get('right_side_landmarks', 0) < 3: # If less than 3 key right landmarks are visible
            score -= 100 # Heavy penalty
        elif visible_landmark_counts.get('right_side_landmarks', 0) >= 4:
            score += 50 # Bonus for good right side visibility
            
        # Penalize if left side landmarks are also highly visible in a supposed right view
        if visible_landmark_counts.get('left_side_landmarks', 0) > 2:
            score -= 50
            
    elif view_type == 'back':
        # Max possible back view landmarks counted (shoulders + hips symmetry) is 2
        if visible_landmark_counts.get('back_view_landmarks', 0) < 1: # If less than 1 key back landmark pair is visible
            score -= 100 # Heavy penalty
        elif visible_landmark_counts.get('back_view_landmarks', 0) == 2:
            score += 50 # Bonus for good back view visibility
            
        # Penalize if only one side is highly visible in a supposed back view
        if visible_landmark_counts.get('left_side_landmarks', 0) > 3 or \
           visible_landmark_counts.get('right_side_landmarks', 0) > 3:
            score -= 50
                
    return max(0, score) # Ensure score is not negative

def calculate_horse_view_score(horse_analysis):
    """Calculate a score for how good a view is for horse analysis"""
    # Get gait summary data
    gait_summary = horse_analysis.get('gait_summary', {})
    
    detection_rate = gait_summary.get('detection_rate', 0)
    avg_confidence = gait_summary.get('average_confidence', 0)
    total_detections = gait_summary.get('total_detections', 0)
    
    # Calculate score based on detection quality
    # Higher detection rate and confidence = higher score
    score = int(detection_rate * 100 + avg_confidence * 50 + total_detections * 2)
    
    return max(score, 0)  # Ensure non-negative score

def generate_detailed_analysis(video_path, analyzer, view_type):
    """Generate detailed analysis of the entire video"""
    cv2 = get_cv2()
    if cv2 is None:
        print("Error: Failed to load cv2 for analysis")
        return {}
    
    cap = cv2.VideoCapture(video_path)
    
    frame_count = 0
    all_angles = {}
    
    # Sample every 10th frame for analysis
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        if frame_count % 10 == 0:  # Sample every 10th frame
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = analyzer.pose.process(rgb_frame)
            
            if results.pose_landmarks:
                feedback = analyzer.analyze_pose(results.pose_landmarks, view_type)
                
                for metric, data in feedback.items():
                    if data['angle'] is not None:
                        if metric not in all_angles:
                            all_angles[metric] = []
                        all_angles[metric].append({
                            'frame': frame_count,
                            'time': frame_count / cap.get(cv2.CAP_PROP_FPS),
                            'angle': data['angle'],
                            'status': data['status']
                        })
        
        frame_count += 1
    
    cap.release()
    
    # Generate summary statistics
    summary = {}
    for metric, angles in all_angles.items():
        if angles:
            angle_values = [a['angle'] for a in angles]
            avg_angle = sum(angle_values) / len(angle_values)
            
            # Count statuses
            status_counts = {}
            for angle_data in angles:
                status = angle_data['status']
                status_counts[status] = status_counts.get(status, 0) + 1
            
            summary[metric] = {
                'average_angle': avg_angle,
                'total_samples': len(angles),
                'status_distribution': status_counts,
                'recommendation': get_overall_recommendation(metric, avg_angle, status_counts),
                'ideal_range': analyzer.ideal_angles.get(metric, {}).get('min', 0) if metric in analyzer.ideal_angles else 0
            }
    
    return {
        'view_type': view_type,
        'total_frames': frame_count,
        'analysis_samples': sum(len(angles) for angles in all_angles.values()),
        'summary': summary,
        'detailed_frames': all_angles
    }

def process_rider_video(input_path, output_path, view_type='back'):
    """Process video for rider-only analysis"""
    analyzer = get_horse_riding_analyzer()
    cv2 = get_cv2()
    
    if analyzer is None or cv2 is None:
        print("Error: Failed to load required modules for video processing")
        return
    
    # Detect video rotation
    rotation = get_video_rotation(input_path)
    print(f"📹 Video rotation detected: {rotation}°")
    
    # Open video
    cap = cv2.VideoCapture(input_path)
    
    # Get video properties
    fps = int(cap.get(cv2.CAP_PROP_FPS))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    
    # Determine output dimensions based on rotation
    if rotation == 90 or rotation == 270 or rotation == -90:
        # Swap width and height for 90/270 degree rotations
        output_width = height
        output_height = width
        print(f"🔄 Rotated video: output dimensions {output_width}x{output_height}")
    else:
        output_width = width
        output_height = height
    
    # Setup video writer with correct dimensions
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(output_path, fourcc, fps, (output_width, output_height))
    
    frame_count = 0
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Apply rotation if needed (before processing)
        if rotation != 0:
            frame = apply_rotation(frame, rotation)
        
        # Convert BGR to RGB for pose processing
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Process pose
        results = analyzer.pose.process(rgb_frame)
        
        if results.pose_landmarks:
            # Draw colored skeleton lines like in the screenshot
            frame = analyzer.draw_colored_skeleton(frame, results.pose_landmarks, view_type)
            
            # Analyze pose with view type (for API response only)
            feedback = analyzer.analyze_pose(results.pose_landmarks, view_type)
            
            # Draw simple view indicator only
            frame = analyzer.draw_clean_feedback(frame, feedback, view_type)
        
        # Write frame
        out.write(frame)
        frame_count += 1
    
    # Cleanup
    cap.release()
    out.release()

def process_horse_video(input_path, output_path, view_type='back'):
    """Process video for horse-only analysis with actual horse detection"""
    horse_detector = get_horse_pose_detector()
    cv2 = get_cv2()
    
    if horse_detector is None or cv2 is None:
        print("Error: Failed to load required modules for video processing")
        return
    
    # Open video
    cap = cv2.VideoCapture(input_path)
    
    # Get video properties
    fps = int(cap.get(cv2.CAP_PROP_FPS))
    width = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    height = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    
    # Setup video writer
    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    out = cv2.VideoWriter(output_path, fourcc, fps, (width, height))
    
    frame_count = 0
    total_horses_detected = 0
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Process frame with horse detection and pose estimation
        processed_frame, analysis = horse_detector.process_frame(frame, view_type)
        
        # Count horses detected
        if analysis['horses_detected'] > 0:
            total_horses_detected += 1
        
        # Write frame
        out.write(processed_frame)
        frame_count += 1
    
    # Cleanup
    cap.release()
    out.release()
    
    return {
        'total_frames': frame_count,
        'frames_with_horses': total_horses_detected,
        'detection_rate': total_horses_detected / frame_count if frame_count > 0 else 0
    }

def generate_rider_analysis(video_path, analyzer, view_type):
    """Generate detailed rider-only analysis"""
    cv2 = get_cv2()
    if cv2 is None:
        print("Error: Failed to load cv2 for analysis")
        return {}
    
    # Detect video rotation
    rotation = get_video_rotation(video_path)
    if rotation != 0:
        print(f"📹 Video rotation detected: {rotation}° - applying rotation for accurate analysis")
    
    cap = cv2.VideoCapture(video_path)
    
    frame_count = 0
    sampled_frames = 0
    frames_with_poses = 0
    all_angles = {}
    
    # Initialize landmark visibility counts
    visible_landmark_counts = {
        'left_side_landmarks': 0,
        'right_side_landmarks': 0,
        'back_view_landmarks': 0,
        'total_landmarks_detected': 0
    }
    
    print(f"🔍 Starting rider analysis for view: {view_type}")
    
    # Sample every 10th frame for analysis
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        if frame_count % 10 == 0:  # Sample every 10th frame
            sampled_frames += 1
            
            # Apply rotation if needed (critical for accurate angle calculations)
            if rotation != 0:
                frame = apply_rotation(frame, rotation)
            
            rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
            results = analyzer.pose.process(rgb_frame)
            
            if results.pose_landmarks:
                frames_with_poses += 1
                feedback = analyzer.analyze_pose(results.pose_landmarks, view_type)
                
                # Count visible landmarks for this frame
                landmarks = results.pose_landmarks.landmark
                
                # Side view landmarks
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_SHOULDER]): visible_landmark_counts['left_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_HIP]): visible_landmark_counts['left_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_KNEE]): visible_landmark_counts['left_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_ANKLE]): visible_landmark_counts['left_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_EAR]): visible_landmark_counts['left_side_landmarks'] += 1
                
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_SHOULDER]): visible_landmark_counts['right_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_HIP]): visible_landmark_counts['right_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_KNEE]): visible_landmark_counts['right_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_ANKLE]): visible_landmark_counts['right_side_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_EAR]): visible_landmark_counts['right_side_landmarks'] += 1
                
                # Back view specific landmarks (shoulders and hips for symmetry)
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_SHOULDER]) and \
                   _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_SHOULDER]):
                    visible_landmark_counts['back_view_landmarks'] += 1
                if _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.LEFT_HIP]) and \
                   _is_landmark_visible(landmarks[mp.solutions.pose.PoseLandmark.RIGHT_HIP]):
                    visible_landmark_counts['back_view_landmarks'] += 1
                
                # Total visible landmarks in this frame
                visible_count_in_frame = sum(1 for lm in landmarks if _is_landmark_visible(lm))
                visible_landmark_counts['total_landmarks_detected'] += visible_count_in_frame
                
                # Debug: Print first detection
                if frames_with_poses == 1:
                    print(f"✅ First pose detected at frame {frame_count}")
                    print(f"   Metrics detected: {list(feedback.keys())}")
                
                for metric, data in feedback.items():
                    if data['angle'] is not None:
                        if metric not in all_angles:
                            all_angles[metric] = []
                        all_angles[metric].append({
                            'frame': frame_count,
                            'time': frame_count / cap.get(cv2.CAP_PROP_FPS),
                            'angle': data['angle'],
                            'status': data['status']
                        })
        
        frame_count += 1
    
    cap.release()
    
    # Normalize landmark counts by sampled frames
    if sampled_frames > 0:
        for key in visible_landmark_counts:
            visible_landmark_counts[key] /= sampled_frames
    
    # Print detection statistics
    detection_rate = (frames_with_poses / sampled_frames * 100) if sampled_frames > 0 else 0
    print(f"📊 Detection stats for {view_type} view:")
    print(f"   Total frames: {frame_count}")
    print(f"   Sampled frames: {sampled_frames}")
    print(f"   Frames with poses: {frames_with_poses}")
    print(f"   Detection rate: {detection_rate:.1f}%")
    print(f"   Unique metrics: {list(all_angles.keys())}")
    print(f"   Visible landmark counts (avg per sampled frame): {visible_landmark_counts}")
    
    # Generate summary statistics for rider
    summary = {}
    for metric, angles in all_angles.items():
        if angles:
            angle_values = [a['angle'] for a in angles]
            avg_angle = sum(angle_values) / len(angle_values)
            
            # Count statuses
            status_counts = {}
            for angle_data in angles:
                status = angle_data['status']
                status_counts[status] = status_counts.get(status, 0) + 1
            
            summary[metric] = {
                'average_angle': avg_angle,
                'total_samples': len(angles),
                'status_distribution': status_counts,
                'recommendation': get_overall_recommendation(metric, avg_angle, status_counts),
                'ideal_range': analyzer.ideal_angles.get(metric, {}).get('min', 0) if metric in analyzer.ideal_angles else 0
            }
    
    return {
        'analysis_type': 'rider_only',
        'view_type': view_type,
        'total_frames': frame_count,
        'sampled_frames': sampled_frames,
        'frames_with_poses': frames_with_poses,
        'detection_rate': detection_rate,
        'analysis_samples': sum(len(angles) for angles in all_angles.values()),
        'rider_summary': summary,
        'detailed_frames': all_angles,
        'visible_landmark_counts': visible_landmark_counts # Add visible landmark counts
    }

def generate_horse_analysis(video_path, analyzer, view_type):
    """Generate detailed horse-only analysis using actual horse detection"""
    horse_detector = get_horse_pose_detector()
    cv2 = get_cv2()
    
    if horse_detector is None or cv2 is None:
        print("Error: Failed to load required modules for horse analysis")
        return {}
    
    cap = cv2.VideoCapture(video_path)
    
    frame_count = 0
    horse_detection_count = 0
    total_confidence = 0
    detection_analyses = []
    
    # Sample every 10th frame for analysis
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        if frame_count % 10 == 0:  # Sample every 10th frame
            # Detect horses in this frame
            horses = horse_detector.detect_horses(frame)
            
            if horses:
                horse_detection_count += 1
                frame_confidence = sum(h['confidence'] for h in horses) / len(horses)
                total_confidence += frame_confidence
                
                detection_analyses.append({
                    'frame': frame_count,
                    'time': frame_count / cap.get(cv2.CAP_PROP_FPS),
                    'horses_detected': len(horses),
                    'avg_confidence': frame_confidence,
                    'analysis': horse_detector.analyze_horse_gait(frame, horses)
                })
        
        frame_count += 1
    
    cap.release()
    
    # Calculate overall statistics
    avg_confidence = total_confidence / horse_detection_count if horse_detection_count > 0 else 0
    detection_rate = horse_detection_count / (frame_count // 10) if frame_count > 0 else 0
    
    # Generate gait analysis summary
    gait_summary = {
        'detection_rate': detection_rate,
        'average_confidence': avg_confidence,
        'total_detections': horse_detection_count,
        'analysis_quality': 'High' if avg_confidence > 0.8 else 'Medium' if avg_confidence > 0.6 else 'Low'
    }
    
    return {
        'analysis_type': 'horse_only',
        'view_type': view_type,
        'total_frames': frame_count,
        'detection_frames': horse_detection_count,
        'analysis_samples': len(detection_analyses),
        'horse_analysis': {
            'detection_method': 'YOLO v8 for horse detection',
            'pose_estimation': 'MediaPipe pose on detected horse regions',
            'gait_analysis': 'Basic movement analysis based on detection confidence',
            'detection_rate': f'{detection_rate:.2%}',
            'average_confidence': f'{avg_confidence:.2f}'
        },
        'gait_summary': gait_summary,
        'detailed_analyses': detection_analyses,
        'technical_requirements': {
            'current_method': 'YOLO + MediaPipe pose estimation',
            'recommended_method': 'DeepLabCut or SLEAP for horses',
            'model_training': 'Horse-specific dataset needed',
            'landmark_detection': '33+ body points for horses',
            'gait_analysis': 'Specialized algorithms required'
        },
        'recommendation': 'This analysis uses YOLO for horse detection and MediaPipe for pose estimation. For professional horse analysis, use specialized equine analysis software with trained animal pose estimation models.'
    }

def generate_rider_measurements_from_analysis(detailed_analysis, view_type, analyzer):
    """Generate rider measurements in the same format as /rider-parameters but with actual values"""
    
    # Get the summary data from detailed analysis (use rider_summary key)
    summary = detailed_analysis.get('rider_summary', {})
    visible_landmark_counts = detailed_analysis.get('visible_landmark_counts', {})
    
    # Create the same structure as /rider-parameters but with actual calculated values
    measurements = {}
    
    for metric, data in summary.items():
        if metric in analyzer.ideal_angles:
            ideal_data = analyzer.ideal_angles[metric]
            current_angle = round(data['average_angle'], 1)
            ideal_min = ideal_data.get('min', 0)
            ideal_max = ideal_data.get('max', 0)
            
            # Determine status based on current angle vs ideal range
            if ideal_min <= current_angle <= ideal_max:
                status = "Good"
                color = "green"
            elif abs(current_angle - ideal_min) <= 5 or abs(current_angle - ideal_max) <= 5:
                status = "Needs improvement"
                color = "yellow"
            else:
                status = "Needs correction"
                color = "red"
            
            # Calculate deviation from ideal
            ideal_center = (ideal_min + ideal_max) / 2
            deviation = round(abs(current_angle - ideal_center), 1)
            
            measurements[metric] = {
                'name': analyzer.get_clean_metric_name(metric),
                'current_angle': current_angle,
                'ideal_min': ideal_min,
                'ideal_max': ideal_max,
                'ideal_range': f"{ideal_min}-{ideal_max}°",
                'status': status,
                'color': color,
                'deviation': deviation,
                'advice': get_advice_for_metric(metric, current_angle, ideal_min, ideal_max),
                'total_samples': data.get('total_samples', 0)
            }
    
    return {
        'view_type': view_type,
        'view_name': f"{view_type.title()} View" if view_type == 'back' else f"{view_type.title()} Side Profile",
        'measurements': measurements,
        'analysis_summary': {
            'total_frames': detailed_analysis.get('total_frames', 0),
            'analysis_samples': detailed_analysis.get('analysis_samples', 0)
        },
        'visible_landmark_counts': visible_landmark_counts # Pass visible landmark counts
    }

def get_advice_for_metric(metric, current_angle, ideal_min, ideal_max):
    """Generate specific advice for each metric"""
    advice_map = {
        'head': lambda: "Keep your head level and looking forward" if current_angle > ideal_max else "Slightly raise your head to look forward",
        'upper_body': lambda: "Straighten your upper body" if abs(current_angle) > 5 else "Maintain your current upper body position",
        'upper_arm': lambda: "Relax your upper arm position" if current_angle > ideal_max else "Slightly adjust your arm position",
        'forearm': lambda: "Keep your forearm at a comfortable angle" if ideal_min <= current_angle <= ideal_max else "Adjust your forearm angle",
        'lower_leg': lambda: "Maintain your leg position" if abs(current_angle) < 5 else "Adjust your lower leg angle",
        'shoulder_drop': lambda: "Keep your shoulders level" if abs(current_angle) < 3 else "Level your shoulders",
        'head_tilt': lambda: "Keep your head straight" if abs(current_angle) < 3 else "Straighten your head",
        'elbow_drop': lambda: "Keep your elbows level" if abs(current_angle) < 3 else "Level your elbows",
        'upper_body_tilt': lambda: "Keep your upper body straight" if abs(current_angle) < 3 else "Straighten your upper body",
        'knee_drop': lambda: "Keep your knees level" if abs(current_angle) < 3 else "Level your knees",
        'hip_drop': lambda: "Keep your hips level" if abs(current_angle) < 3 else "Level your hips",
        'ankle_drop': lambda: "Keep your ankles level" if abs(current_angle) < 3 else "Level your ankles"
    }
    
    return advice_map.get(metric, lambda: "Maintain good posture")() if metric in advice_map else "Focus on maintaining proper form"

def get_overall_recommendation(metric, avg_angle, status_counts):
    """Generate overall recommendation based on analysis"""
    # Get ideal values from analyzer
    analyzer = get_horse_riding_analyzer()
    if analyzer is None:
        return "Unable to generate recommendation - analyzer not available"
    
    ideal_angle = analyzer.ideal_angles.get(metric, {}).get('ideal', 0)
    
    deviation = abs(avg_angle - ideal_angle)
    
    if deviation < 3:
        return "Excellent posture! Keep it up."
    elif deviation < 8:
        return f"Good posture with minor adjustments needed. Focus on {analyzer.get_clean_metric_name(metric)}."
    else:
        return f"Significant improvement needed in {analyzer.get_clean_metric_name(metric)}. Consider professional coaching."

def generate_simple_rider_posture_assessment(measurements, best_view):
    """
    Generate simple posture assessment for all three views.
    Best view has actual values, other views show N/A.
    {
        "left": {
            "Upper arm": {"ideal": "0-50", "your": 34, "status": "Good"},
            ...
        },
        "back": {
            "Shoulder Drop": {"ideal": "0-0", "your": "N/A", "status": "Not analyzed"},
            ...
        },
        "right": {
            "Upper arm": {"ideal": "0-50", "your": "N/A", "status": "Not analyzed"},
            ...
        }
    }
    """
    # Get analyzer to access ideal angles
    analyzer = get_horse_riding_analyzer()
    if analyzer is None:
        return {}
    
    # Extract the actual measurements dict (only for best view)
    actual_measurements = measurements.get('measurements', {})
    
    print(f"🔍 DEBUG: Generating assessment for ALL views (best: '{best_view}')")
    print(f"   Measurements available for best view: {len(actual_measurements)}")
    if actual_measurements:
        print(f"   Keys: {list(actual_measurements.keys())}")
    
    # Define all views and their measurements
    all_views_structure = {
        'left': ['upper_arm', 'head', 'upper_body', 'forearm', 'lower_leg'],
        'back': ['shoulder_drop', 'elbow_drop', 'knee_drop', 'head_tilt', 'upper_body_tilt', 'hip_drop', 'ankle_drop'],
        'right': ['head', 'upper_body', 'lower_leg', 'forearm', 'upper_arm']
    }
    
    # Create assessment for all three views
    assessment = {}
    
    for view_name, metric_keys in all_views_structure.items():
        assessment[view_name] = {}
        
        is_best_view = (view_name == best_view)
        
        for metric_key in metric_keys:
            # Get ideal angles from analyzer
            if metric_key in analyzer.ideal_angles:
                ideal_data = analyzer.ideal_angles[metric_key]
                ideal_min = ideal_data.get('min', 0)
                ideal_max = ideal_data.get('max', 0)
                ideal_range = f"{ideal_min}-{ideal_max}"
                
                metric_name = analyzer.get_clean_metric_name(metric_key)
                
                if is_best_view and metric_key in actual_measurements:
                    # Best view with actual data
                    metric_data = actual_measurements[metric_key]
                    current_angle = metric_data.get('current_angle', 'N/A')
                    status = metric_data.get('status', 'Unknown')
                    advice = metric_data.get('advice', '')
                    
                    assessment[view_name][metric_name] = {
                        'ideal': ideal_range,
                        'your': current_angle if isinstance(current_angle, (int, float)) else 'N/A',
                        'status': status,
                        'advice': advice
                    }
                    print(f"   ✅ {view_name}/{metric_name} = {current_angle}° (ideal: {ideal_range})")
                else:
                    # Other views or missing measurements - show N/A
                    assessment[view_name][metric_name] = {
                        'ideal': ideal_range,
                        'your': 'N/A',
                        'status': 'Not analyzed' if not is_best_view else 'Not detected',
                        'advice': f'Switch to {view_name} view for this measurement' if not is_best_view else 'Unable to detect this measurement'
                    }
                    print(f"   ⚪ {view_name}/{metric_name} = N/A (ideal: {ideal_range})")
    
    print(f"✅ Assessment generated for all 3 views")
    print(f"   Left: {len(assessment.get('left', {}))} measurements")
    print(f"   Back: {len(assessment.get('back', {}))} measurements")
    print(f"   Right: {len(assessment.get('right', {}))} measurements")
    
    return assessment

def get_rider_posture_reference_data():
    """
    Get comprehensive rider posture reference data with ideal angle ranges
    Returns structured data for all body segments/joints from different views
    """
    return {
        "side_profile_parameters": [
            {
                "body_segment": "Head Tilt (forward/back)",
                "view": "Side Profile",
                "ideal_angle_range": "-5° to 5°",
                "comments": "Neutral position; prevents tipping forward or back"
            },
            {
                "body_segment": "Neck Incline",
                "view": "Side Profile",
                "ideal_angle_range": "5° to 15°",
                "comments": "Slight forward angle; maintains soft connection"
            },
            {
                "body_segment": "Back Inclination",
                "view": "Side Profile",
                "ideal_angle_range": "0° to 5° (trot), 5° to 10° (canter)",
                "comments": "Allows following the horse's motion without leaning"
            },
            {
                "body_segment": "Shoulder–Hip–Heel Line",
                "view": "Side Profile",
                "ideal_angle_range": "-3° to 3° from vertical",
                "comments": "Ideal alignment; beyond 5° = poor posture"
            },
            {
                "body_segment": "Elbow Angle",
                "view": "Side Profile",
                "ideal_angle_range": "85° to 100°",
                "comments": "Allows soft hands and rein following"
            },
            {
                "body_segment": "Wrist Angle (flat)",
                "view": "Side Profile",
                "ideal_angle_range": "-10° to 10°",
                "comments": "Neutral wrist; prevents backward curling or dropping"
            },
            {
                "body_segment": "Hip–Knee–Ankle Angle",
                "view": "Side Profile",
                "ideal_angle_range": "110° to 130°",
                "comments": "Optimal leg position without gripping"
            },
            {
                "body_segment": "Heel Drop Angle",
                "view": "Side Profile",
                "ideal_angle_range": "15° to 30° (heel below toe)",
                "comments": "Shock absorption; heels must not rise above toe"
            }
        ],
        "back_view_parameters": [
            {
                "body_segment": "Torso Rotation",
                "view": "Back View",
                "ideal_angle_range": "-5° to 5°",
                "comments": "Indicates twist in spine or shoulders"
            },
            {
                "body_segment": "Shoulder Tilt (levelness)",
                "view": "Back View",
                "ideal_angle_range": "-3° to 3°",
                "comments": "Collapsed shoulder shows beyond this range"
            },
            {
                "body_segment": "Hip Tilt (levelness)",
                "view": "Back View",
                "ideal_angle_range": "-3° to 3°",
                "comments": "Indicates seat imbalance or leaning"
            },
            {
                "body_segment": "Knee Symmetry",
                "view": "Back View",
                "ideal_angle_range": "±2 cm difference",
                "comments": "Measures leg pressure and stirrup length alignment"
            },
            {
                "body_segment": "Leg Vertical Line Deviation",
                "view": "Back View",
                "ideal_angle_range": "-5° to 5° from vertical",
                "comments": "Tracks straightness of leg line on both sides"
            },
            {
                "body_segment": "Spine Curvature (lateral)",
                "view": "Back View",
                "ideal_angle_range": "-5° to 5° bend",
                "comments": "Ideal is neutral; curves may indicate collapse or twist"
            }
        ]
    }

def generate_rider_posture_assessment(measurements, best_view):
    """
    Generate comprehensive posture assessment comparing detected measurements 
    with ideal reference ranges based on the detected view
    """
    reference_data = get_rider_posture_reference_data()
    
    # Debug: Print what we received
    print(f"DEBUG: best_view = {best_view}")
    print(f"DEBUG: measurements keys = {measurements.keys() if measurements else 'None'}")
    if measurements and 'measurements' in measurements:
        print(f"DEBUG: measurements['measurements'] keys = {measurements['measurements'].keys()}")
        print(f"DEBUG: First measurement sample = {list(measurements['measurements'].items())[0] if measurements['measurements'] else 'Empty'}")
    
    # Map our detected measurements to reference parameters
    measurement_mapping = {
        'left': {
            'head': 'Head Tilt (forward/back)',
            'upper_body': 'Back Inclination',
            'upper_arm': 'Elbow Angle',
            'forearm': 'Wrist Angle (flat)',
            'lower_leg': 'Heel Drop Angle'
        },
        'right': {
            'head': 'Head Tilt (forward/back)',
            'upper_body': 'Back Inclination',
            'upper_arm': 'Elbow Angle',
            'forearm': 'Wrist Angle (flat)',
            'lower_leg': 'Heel Drop Angle'
        },
        'back': {
            'shoulder_drop': 'Shoulder Tilt (levelness)',
            'hip_drop': 'Hip Tilt (levelness)',
            'upper_body_tilt': 'Torso Rotation',
            'knee_drop': 'Knee Symmetry'
        }
    }
    
    # Determine if this is a side view or back view
    is_side_view = best_view in ['left', 'right']
    
    posture_assessment = {
        "view_analyzed": best_view,
        "view_type": "Side Profile" if is_side_view else "Back View",
        "detected_parameters": [],
        "not_visible_parameters": [],
        "all_detected_measurements": []  # Simple list of all detected angles
    }
    
    # Extract the actual measurements dict
    actual_measurements = measurements.get('measurements', {})
    print(f"DEBUG: actual_measurements = {actual_measurements}")
    print(f"DEBUG: Number of measurements = {len(actual_measurements)}")
    
    # Add ALL detected measurements first (simple format)
    for metric_key, metric_data in actual_measurements.items():
        posture_assessment['all_detected_measurements'].append({
            'metric_name': metric_data.get('name', metric_key),
            'current_angle': metric_data.get('current_angle', 'N/A'),
            'ideal_min': metric_data.get('ideal_min', 0),
            'ideal_max': metric_data.get('ideal_max', 0),
            'ideal_range': metric_data.get('ideal_range', 'N/A'),
            'status': metric_data.get('status', 'Unknown'),
            'advice': metric_data.get('advice', '')
        })
    
    if is_side_view:
        # Process side profile parameters
        for param in reference_data['side_profile_parameters']:
            body_segment = param['body_segment']
            
            # Find if this parameter was detected
            detected = False
            measurement_data = None
            
            # Get the mapping for this view
            view_mapping = measurement_mapping.get(best_view, {})
            
            for metric_key, ref_name in view_mapping.items():
                print(f"DEBUG: Checking metric_key='{metric_key}', ref_name='{ref_name}', body_segment='{body_segment}'")
                print(f"DEBUG: metric_key in actual_measurements = {metric_key in actual_measurements}")
                
                if ref_name == body_segment and metric_key in actual_measurements:
                    detected = True
                    measurement_data = actual_measurements[metric_key]
                    print(f"DEBUG: MATCHED! measurement_data = {measurement_data}")
                    break
            
            if detected and measurement_data:
                posture_assessment['detected_parameters'].append({
                    "body_segment": body_segment,
                    "ideal_range": param['ideal_angle_range'],
                    "current_angle": f"{measurement_data['current_angle']}°",
                    "status": measurement_data['status'],
                    "comments": param['comments']
                })
            else:
                posture_assessment['not_visible_parameters'].append({
                    "body_segment": body_segment,
                    "ideal_range": param['ideal_angle_range'],
                    "current_angle": "N/A",
                    "status": "Not Detected",
                    "comments": param['comments']
                })
        
        # Add all back view parameters as not visible
        for param in reference_data['back_view_parameters']:
            posture_assessment['not_visible_parameters'].append({
                "body_segment": param['body_segment'],
                "ideal_range": param['ideal_angle_range'],
                "current_angle": "N/A",
                "status": "Not Visible from Side View",
                "comments": param['comments']
            })
    else:
        # Process back view parameters
        for param in reference_data['back_view_parameters']:
            body_segment = param['body_segment']
            
            # Find if this parameter was detected
            detected = False
            measurement_data = None
            
            # Get the mapping for this view
            view_mapping = measurement_mapping.get(best_view, {})
            
            for metric_key, ref_name in view_mapping.items():
                print(f"DEBUG: Checking metric_key='{metric_key}', ref_name='{ref_name}', body_segment='{body_segment}'")
                print(f"DEBUG: metric_key in actual_measurements = {metric_key in actual_measurements}")
                
                if ref_name == body_segment and metric_key in actual_measurements:
                    detected = True
                    measurement_data = actual_measurements[metric_key]
                    print(f"DEBUG: MATCHED! measurement_data = {measurement_data}")
                    break
            
            if detected and measurement_data:
                posture_assessment['detected_parameters'].append({
                    "body_segment": body_segment,
                    "ideal_range": param['ideal_angle_range'],
                    "current_angle": f"{measurement_data['current_angle']}°",
                    "status": measurement_data['status'],
                    "comments": param['comments']
                })
            else:
                posture_assessment['not_visible_parameters'].append({
                    "body_segment": body_segment,
                    "ideal_range": param['ideal_angle_range'],
                    "current_angle": "N/A",
                    "status": "Not Detected",
                    "comments": param['comments']
                })
        
        # Add all side profile parameters as not visible
        for param in reference_data['side_profile_parameters']:
            posture_assessment['not_visible_parameters'].append({
                "body_segment": param['body_segment'],
                "ideal_range": param['ideal_angle_range'],
                "current_angle": "N/A",
                "status": "Not Visible from Back View",
                "comments": param['comments']
            })
    
    return posture_assessment


@app.route('/views', methods=['GET'])
def get_supported_views():
    """Get list of supported view types"""
    return jsonify({
        'supported_views': ['left', 'back', 'right'],
        'description': {
            'left': 'Side view from the left side of the rider',
            'back': 'Rear view from behind the rider',
            'right': 'Side view from the right side of the rider'
        }
    })

@app.route('/ideal-angles', methods=['GET'])
def get_ideal_angles():
    """Get the ideal angles for each view type"""
    analyzer = get_horse_riding_analyzer()
    if analyzer is None:
        return jsonify({'error': 'Failed to initialize pose analyzer'}), 500
    
    return jsonify({
        'ideal_angles': analyzer.ideal_angles,
        'description': 'Ideal angle ranges for horse riding posture analysis'
    })

@app.route('/rider-posture-reference', methods=['GET'])
def get_rider_posture_reference():
    """Get comprehensive rider posture reference data with ideal angle ranges"""
    reference_data = get_rider_posture_reference_data()
    
    return jsonify({
        'status': 'success',
        'reference_data': reference_data,
        'description': 'Comprehensive rider posture reference data for all body segments from different views',
        'timestamp': datetime.now().isoformat()
    })

@app.route('/rider-parameters', methods=['GET'])
def get_rider_parameters():
    """Get structured rider posture parameters for mobile app mapping"""
    analyzer = get_horse_riding_analyzer()
    if analyzer is None:
        return jsonify({'error': 'Failed to initialize pose analyzer'}), 500
    
    # Define parameters for each view type matching mobile app
    parameters = {
        'left': {
            'view_name': 'Left Side Profile',
            'measurements': {
                'head': {
                    'name': 'Head',
                    'ideal_range': f"{analyzer.ideal_angles['head']['min']}-{analyzer.ideal_angles['head']['max']}°",
                    'description': 'Head position'
                },
                'upper_body': {
                    'name': 'Upper body',
                    'ideal_range': f"{analyzer.ideal_angles['upper_body']['min']}-{analyzer.ideal_angles['upper_body']['max']}°",
                    'description': 'Upper body position'
                },
                'upper_arm': {
                    'name': 'Upper arm',
                    'ideal_range': f"{analyzer.ideal_angles['upper_arm']['min']}-{analyzer.ideal_angles['upper_arm']['max']}°",
                    'description': 'Upper arm angle'
                },
                'forearm': {
                    'name': 'Forearm',
                    'ideal_range': f"{analyzer.ideal_angles['forearm']['min']}-{analyzer.ideal_angles['forearm']['max']}°",
                    'description': 'Forearm angle'
                },
                'lower_leg': {
                    'name': 'Lower leg',
                    'ideal_range': f"{analyzer.ideal_angles['lower_leg']['min']}-{analyzer.ideal_angles['lower_leg']['max']}°",
                    'description': 'Lower leg angle'
                }
            }
        },
        'back': {
            'view_name': 'Back View',
            'measurements': {
                'shoulder_drop': {
                    'name': 'Shoulder Drop',
                    'ideal_range': f"{analyzer.ideal_angles['shoulder_drop']['min']}-{analyzer.ideal_angles['shoulder_drop']['max']}°",
                    'description': 'Shoulder levelness'
                },
                'head_tilt': {
                    'name': 'Head Tilt',
                    'ideal_range': f"{analyzer.ideal_angles['head_tilt']['min']}-{analyzer.ideal_angles['head_tilt']['max']}°",
                    'description': 'Head tilt'
                },
                'elbow_drop': {
                    'name': 'Elbow Drop',
                    'ideal_range': f"{analyzer.ideal_angles['elbow_drop']['min']}-{analyzer.ideal_angles['elbow_drop']['max']}°",
                    'description': 'Elbow levelness'
                },
                'upper_body_tilt': {
                    'name': 'Upper body Tilt',
                    'ideal_range': f"{analyzer.ideal_angles['upper_body_tilt']['min']}-{analyzer.ideal_angles['upper_body_tilt']['max']}°",
                    'description': 'Upper body tilt'
                },
                'knee_drop': {
                    'name': 'Knee Drop',
                    'ideal_range': f"{analyzer.ideal_angles['knee_drop']['min']}-{analyzer.ideal_angles['knee_drop']['max']}°",
                    'description': 'Knee levelness'
                },
                'hip_drop': {
                    'name': 'Hip Drop',
                    'ideal_range': f"{analyzer.ideal_angles['hip_drop']['min']}-{analyzer.ideal_angles['hip_drop']['max']}°",
                    'description': 'Hip levelness'
                },
                'ankle_drop': {
                    'name': 'Ankle Drop',
                    'ideal_range': f"{analyzer.ideal_angles['ankle_drop']['min']}-{analyzer.ideal_angles['ankle_drop']['max']}°",
                    'description': 'Ankle levelness'
                }
            }
        },
        'right': {
            'view_name': 'Right Side Profile',
            'measurements': {
                'head': {
                    'name': 'Head',
                    'ideal_range': f"{analyzer.ideal_angles['head']['min']}-{analyzer.ideal_angles['head']['max']}°",
                    'description': 'Head position'
                },
                'upper_body': {
                    'name': 'Upper body',
                    'ideal_range': f"{analyzer.ideal_angles['upper_body']['min']}-{analyzer.ideal_angles['upper_body']['max']}°",
                    'description': 'Upper body position'
                },
                'upper_arm': {
                    'name': 'Upper arm',
                    'ideal_range': f"{analyzer.ideal_angles['upper_arm']['min']}-{analyzer.ideal_angles['upper_arm']['max']}°",
                    'description': 'Upper arm angle'
                },
                'forearm': {
                    'name': 'Forearm',
                    'ideal_range': f"{analyzer.ideal_angles['forearm']['min']}-{analyzer.ideal_angles['forearm']['max']}°",
                    'description': 'Forearm angle'
                },
                'lower_leg': {
                    'name': 'Lower leg',
                    'ideal_range': f"{analyzer.ideal_angles['lower_leg']['min']}-{analyzer.ideal_angles['lower_leg']['max']}°",
                    'description': 'Lower leg angle'
                }
            }
        }
    }
    
    return jsonify({
        'rider_parameters': parameters,
        'description': 'Structured rider posture parameters for mobile app mapping',
        'total_measurements': 13,
        'supported_views': ['left', 'back', 'right']
    })

if __name__ == '__main__':
    print("🐎 Starting Horse Riding Posture Analysis API...")
    print("=" * 60)
    print("API Endpoints:")
    print("  POST /upload/rider - Upload video for RIDER-ONLY analysis")
    print("    • Analyzes all views and returns best view")
    print("    • Focuses on rider posture with detailed measurements")
    print("    • Returns complete results in response (synchronous)")
    print("    • Automatically uploads to Google Cloud Storage")
    print("    • Automatically creates video analytics record")
    print("    • Requires: video file + user_id parameter")
    print("  POST /upload/horse - Upload video for HORSE-ONLY analysis")
    print("    • Analyzes all views and returns best view")
    print("    • Detects horse and provides gait analysis")
    print("    • Returns complete results in response (synchronous)")
    print("    • Automatically uploads to Google Cloud Storage")
    print("    • Automatically creates video analytics record")
    print("    • Requires: video file + user_id parameter")
    print("  GET  /views - Get supported view types")
    print("  GET  /ideal-angles - Get ideal angle ranges")
    print("  GET  /rider-parameters - Get structured parameters for mobile app")
    print("  GET  /health - Health check")
    print()
    print("Key Features:")
    print("  • Automatic best view detection")
    print("  • Synchronous video processing (returns results immediately)")
    print("  • Separate endpoints for rider and horse analysis")
    print("  • Complete analysis data in upload response")
    print("  • Videos uploaded to Google Cloud Storage only (no local storage)")
    print("  • Returns public GCP URL for processed video")
    print()
    print("Example uploads:")
    print("  POST http://localhost:8080/upload/rider (rider only)")
    print("    Form data: video=file, user_id=705")
    print("  POST http://localhost:8080/upload/horse (horse only)")
    print("    Form data: video=file, user_id=705")
    print("  Note: API will wait until processing completes before responding")
    print("  Response includes: video_url (GCP public URL) + analytics_creation status")
    print()
    
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", 8080)))
