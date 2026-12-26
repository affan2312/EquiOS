#!/usr/bin/env python3
"""
Horse Pose Detection using YOLO and MediaPipe
Detects horses and attempts pose estimation
"""

import cv2
import numpy as np
from ultralytics import YOLO
import mediapipe as mp

class HorsePoseDetector:
    def __init__(self):
        """Initialize horse pose detector"""
        # Load YOLO model for object detection
        self.yolo_model = YOLO('yolov8n.pt')  # Load nano model for speed
        
        # Initialize MediaPipe pose for potential pose estimation
        self.mp_pose = mp.solutions.pose
        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=1,
            enable_segmentation=False,
            min_detection_confidence=0.5,
            min_tracking_confidence=0.5
        )
        
        # Horse class ID in COCO dataset
        self.horse_class_id = 17  # Horse class in COCO
        
        # Colors for drawing
        self.colors = {
            'horse_box': (0, 255, 0),      # Green for horse bounding box
            'pose_line': (255, 0, 0),      # Blue for pose lines
            'pose_point': (0, 0, 255),     # Red for pose points
            'text': (255, 255, 255)        # White for text
        }
    
    def detect_horses(self, frame):
        """Detect horses in the frame using YOLO"""
        results = self.yolo_model(frame, verbose=False)
        
        horses = []
        for result in results:
            boxes = result.boxes
            if boxes is not None:
                for box in boxes:
                    # Check if detected object is a horse
                    if int(box.cls[0]) == self.horse_class_id:
                        # Get bounding box coordinates
                        x1, y1, x2, y2 = box.xyxy[0].cpu().numpy()
                        confidence = box.conf[0].cpu().numpy()
                        
                        horses.append({
                            'bbox': [int(x1), int(y1), int(x2), int(y2)],
                            'confidence': float(confidence)
                        })
        
        return horses
    
    def draw_horse_detection(self, frame, horses):
        """Draw horse detection boxes on frame"""
        for horse in horses:
            x1, y1, x2, y2 = horse['bbox']
            confidence = horse['confidence']
            
            # Draw bounding box
            cv2.rectangle(frame, (x1, y1), (x2, y2), self.colors['horse_box'], 2)
            
            # Draw confidence label
            label = f"Horse: {confidence:.2f}"
            label_size = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.6, 2)[0]
            cv2.rectangle(frame, (x1, y1 - label_size[1] - 10), 
                         (x1 + label_size[0], y1), self.colors['horse_box'], -1)
            cv2.putText(frame, label, (x1, y1 - 5), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, self.colors['text'], 2)
        
        return frame
    
    def attempt_horse_pose_estimation(self, frame, horses):
        """Attempt to estimate pose for detected horses"""
        if not horses:
            return frame
        
        # For each detected horse, try to estimate pose
        for horse in horses:
            x1, y1, x2, y2 = horse['bbox']
            
            # Extract horse region
            horse_region = frame[y1:y2, x1:x2]
            
            if horse_region.size > 0:
                # Convert to RGB for MediaPipe
                horse_rgb = cv2.cvtColor(horse_region, cv2.COLOR_BGR2RGB)
                
                # Try pose estimation on horse region
                results = self.pose.process(horse_rgb)
                
                if results.pose_landmarks:
                    # Draw pose landmarks on the horse region
                    self.draw_horse_pose_landmarks(horse_region, results.pose_landmarks)
                    
                    # Add pose detection indicator
                    cv2.putText(frame, "Horse Pose Detected", (x1, y1 - 30), 
                               cv2.FONT_HERSHEY_SIMPLEX, 0.7, self.colors['pose_line'], 2)
                else:
                    # No pose detected
                    cv2.putText(frame, "No Horse Pose Detected", (x1, y1 - 30), 
                               cv2.FONT_HERSHEY_SIMPLEX, 0.7, (0, 0, 255), 2)
        
        return frame
    
    def draw_horse_pose_landmarks(self, frame, landmarks):
        """Draw pose landmarks on horse region"""
        h, w, _ = frame.shape
        
        # Draw landmarks
        for landmark in landmarks.landmark:
            x = int(landmark.x * w)
            y = int(landmark.y * h)
            cv2.circle(frame, (x, y), 3, self.colors['pose_point'], -1)
        
        # Draw connections (simplified horse skeleton)
        connections = [
            # Head to neck
            (0, 1), (1, 2), (2, 3), (3, 7),
            # Spine
            (11, 12), (12, 23), (23, 24),
            # Front legs
            (11, 13), (13, 15), (12, 14), (14, 16),
            # Back legs  
            (23, 25), (25, 27), (24, 26), (26, 28)
        ]
        
        for connection in connections:
            if (connection[0] < len(landmarks.landmark) and 
                connection[1] < len(landmarks.landmark)):
                
                pt1 = landmarks.landmark[connection[0]]
                pt2 = landmarks.landmark[connection[1]]
                
                x1, y1 = int(pt1.x * w), int(pt1.y * h)
                x2, y2 = int(pt2.x * w), int(pt2.y * h)
                
                cv2.line(frame, (x1, y1), (x2, y2), self.colors['pose_line'], 2)
    
    def analyze_horse_gait(self, frame, horses):
        """Analyze horse gait and movement"""
        analysis = {
            'horses_detected': len(horses),
            'gait_analysis': 'Basic gait analysis - requires specialized models',
            'movement_quality': 'Standard movement detected',
            'recommendations': []
        }
        
        if horses:
            # Basic analysis based on detection
            avg_confidence = sum(h['confidence'] for h in horses) / len(horses)
            
            if avg_confidence > 0.8:
                analysis['movement_quality'] = 'High confidence horse detection'
                analysis['recommendations'].append('Good visibility for analysis')
            elif avg_confidence > 0.6:
                analysis['movement_quality'] = 'Moderate confidence horse detection'
                analysis['recommendations'].append('Consider better lighting or angle')
            else:
                analysis['movement_quality'] = 'Low confidence horse detection'
                analysis['recommendations'].append('Improve video quality or positioning')
        
        return analysis
    
    def process_frame(self, frame, view_type='back'):
        """Process a single frame for horse detection and pose estimation"""
        # Detect horses
        horses = self.detect_horses(frame)
        
        # Draw horse detections
        frame = self.draw_horse_detection(frame, horses)
        
        # Attempt pose estimation
        frame = self.attempt_horse_pose_estimation(frame, horses)
        
        # Analyze gait
        analysis = self.analyze_horse_gait(frame, horses)
        
        # Add analysis text
        y_offset = 30
        cv2.putText(frame, f"HORSE ANALYSIS - {view_type.upper()} VIEW", (10, y_offset), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 0), 2)
        
        y_offset += 40
        cv2.putText(frame, f"Horses detected: {analysis['horses_detected']}", (10, y_offset), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
        y_offset += 30
        cv2.putText(frame, f"Quality: {analysis['movement_quality']}", (10, y_offset), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
        
        if analysis['recommendations']:
            y_offset += 30
            cv2.putText(frame, f"Note: {analysis['recommendations'][0]}", (10, y_offset), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 2)
        
        return frame, analysis
