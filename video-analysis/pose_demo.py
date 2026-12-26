#!/usr/bin/env python3
"""
Horse Riding Posture Analysis Demo
This script demonstrates how MediaPipe can analyze rider posture and provide feedback
"""

import cv2
import mediapipe as mp
import numpy as np
import math

class HorseRidingAnalyzer:
    def __init__(self):
        # Initialize MediaPipe pose detection
        self.mp_pose = mp.solutions.pose
        self.pose = self.mp_pose.Pose(
            static_image_mode=False,
            model_complexity=1,
            enable_segmentation=False,
            min_detection_confidence=0.3,  # Lowered from 0.5 to detect more poses
            min_tracking_confidence=0.3    # Lowered from 0.5 to track more reliably
        )
        self.mp_drawing = mp.solutions.drawing_utils
        
        # Visibility threshold for drawing landmarks
        self.visibility_threshold = 0.5 # Only draw landmarks with visibility above this
        
        # Define ideal angles based on mobile app screenshots
        self.ideal_angles = {
            # Side Profile Measurements (Left/Right)
            'head': {'min': 0, 'max': 0, 'ideal': 0},                 # Head: Ideal 0°
            'upper_body': {'min': 0, 'max': 0, 'ideal': 0},           # Upper body: Ideal 0°
            'upper_arm': {'min': 0, 'max': 50, 'ideal': 25},          # Upper arm: Ideal 0-50°
            'forearm': {'min': 40, 'max': 90, 'ideal': 65},           # Forearm: Ideal 40-90°
            'lower_leg': {'min': 0, 'max': 0, 'ideal': 0},            # Lower leg: Ideal 0°
            
            # Back View Measurements
            'shoulder_drop': {'min': 0, 'max': 0, 'ideal': 0},        # Shoulder Drop: Ideal 0°
            'head_tilt': {'min': 0, 'max': 0, 'ideal': 0},            # Head Tilt: Ideal 0°
            'elbow_drop': {'min': 0, 'max': 0, 'ideal': 0},           # Elbow Drop: Ideal 0°
            'upper_body_tilt': {'min': 0, 'max': 0, 'ideal': 0},      # Upper body Tilt: Ideal 0°
            'knee_drop': {'min': 0, 'max': 0, 'ideal': 0},            # Knee Drop: Ideal 0°
            'hip_drop': {'min': 0, 'max': 0, 'ideal': 0},             # Hip Drop: Ideal 0°
            'ankle_drop': {'min': 0, 'max': 0, 'ideal': 0},           # Ankle Drop: Ideal 0°
        }
    
    def calculate_angle(self, point1, point2, point3):
        """Calculate angle between three points"""
        if point1 is None or point2 is None or point3 is None:
            return None
            
        # Convert to numpy arrays
        p1 = np.array([point1.x, point1.y])
        p2 = np.array([point2.x, point2.y])
        p3 = np.array([point3.x, point3.y])
        
        # Calculate vectors
        v1 = p1 - p2
        v2 = p3 - p2
        
        # Calculate angle
        cos_angle = np.dot(v1, v2) / (np.linalg.norm(v1) * np.linalg.norm(v2))
        cos_angle = np.clip(cos_angle, -1.0, 1.0)
        angle = math.degrees(math.acos(cos_angle))
        
        return angle
    
    def calculate_angle_to_vertical(self, point1, point2):
        """Calculate angle of line relative to vertical"""
        if point1 is None or point2 is None:
            return None
            
        p1 = np.array([point1.x, point1.y])
        p2 = np.array([point2.x, point2.y])
        
        # Vector from p1 to p2
        vector = p2 - p1
        
        # Vertical reference vector (pointing up)
        vertical = np.array([0, -1])
        
        # Calculate angle
        cos_angle = np.dot(vector, vertical) / (np.linalg.norm(vector) * np.linalg.norm(vertical))
        cos_angle = np.clip(cos_angle, -1.0, 1.0)
        angle = math.degrees(math.acos(cos_angle))
        
        # Adjust for direction (left/right)
        if vector[0] > 0:  # Pointing right
            angle = -angle
            
        return angle
    
    def _is_landmark_visible(self, landmark):
        """Check if a landmark is visible based on a threshold"""
        return landmark and landmark.visibility > self.visibility_threshold
        
    def calculate_distance(self, point1, point2):
        """Calculate distance between two points in pixels"""
        if point1 is None or point2 is None:
            return None
        p1 = np.array([point1.x, point1.y])
        p2 = np.array([point2.x, point2.y])
        return np.linalg.norm(p2 - p1)
    
    def calculate_angle_to_horizontal(self, point1, point2):
        """Calculate angle of line relative to horizontal"""
        if point1 is None or point2 is None:
            return None
            
        p1 = np.array([point1.x, point1.y])
        p2 = np.array([point2.x, point2.y])
        
        # Vector from p1 to p2
        vector = p2 - p1
        
        # Horizontal reference vector (pointing right)
        horizontal = np.array([1, 0])
        
        # Calculate angle
        cos_angle = np.dot(vector, horizontal) / (np.linalg.norm(vector) * np.linalg.norm(horizontal))
        cos_angle = np.clip(cos_angle, -1.0, 1.0)
        angle = math.degrees(math.acos(cos_angle))
        
        # Adjust for direction (up/down)
        if vector[1] > 0:  # Pointing down
            angle = -angle
            
        return angle
    
    def analyze_pose(self, landmarks, view_type='back'):
        """Analyze rider pose and return feedback based on view type"""
        if not landmarks:
            return {}
        
        # Get all key landmarks
        nose = landmarks.landmark[self.mp_pose.PoseLandmark.NOSE]
        left_ear = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_EAR]
        right_ear = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_EAR]
        left_shoulder = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_SHOULDER]
        right_shoulder = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_SHOULDER]
        left_elbow = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_ELBOW]
        right_elbow = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_ELBOW]
        left_wrist = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_WRIST]
        right_wrist = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_WRIST]
        left_hip = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_HIP]
        right_hip = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_HIP]
        left_knee = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_KNEE]
        right_knee = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_KNEE]
        left_ankle = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_ANKLE]
        right_ankle = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_ANKLE]
        left_heel = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_HEEL]
        right_heel = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_HEEL]
        left_foot_index = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_FOOT_INDEX]
        right_foot_index = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_FOOT_INDEX]
        
        # Calculate measurements based on view type
        measurements = {}
        
        if view_type in ['left', 'right']:
            # Side Profile Measurements
            measurements.update(self._calculate_side_profile_measurements(
                nose, left_ear, right_ear, left_shoulder, right_shoulder,
                left_elbow, right_elbow, left_wrist, right_wrist,
                left_hip, right_hip, left_knee, right_knee,
                left_ankle, right_ankle, view_type
            ))
        
        if view_type == 'back':
            # Back View Measurements
            measurements.update(self._calculate_back_view_measurements(
                nose, left_shoulder, right_shoulder, left_elbow, right_elbow,
                left_hip, right_hip, left_knee, right_knee,
                left_ankle, right_ankle
            ))
        
        # Generate feedback
        feedback = {}
        for measurement_name, measurement_value in measurements.items():
            if measurement_value is not None and measurement_name in self.ideal_angles:
                ideal = self.ideal_angles[measurement_name]
                deviation = abs(measurement_value - ideal['ideal'])
                
                if deviation < 3:
                    status = "Good"
                    color = (0, 255, 0)  # Green
                elif deviation < 8:
                    status = "Needs improvement"
                    color = (0, 255, 255)  # Yellow
                else:
                    status = "Needs correction"
                    color = (0, 0, 255)  # Red
                
                feedback[measurement_name] = {
                    'angle': measurement_value,
                    'status': status,
                    'color': color,
                    'advice': self.get_advice(measurement_name, measurement_value, ideal),
                    'deviation': deviation,
                    'ideal_range': f"{ideal['min']}-{ideal['max']}°"
                }
        
        return feedback
    
    def _calculate_side_profile_measurements(self, nose, left_ear, right_ear, left_shoulder, right_shoulder,
                                           left_elbow, right_elbow, left_wrist, right_wrist,
                                           left_hip, right_hip, left_knee, right_knee,
                                           left_ankle, right_ankle, view_type):
        """Calculate side profile measurements matching mobile app"""
        measurements = {}
        
        # Use left or right side based on view, only if visible
        shoulder = None
        elbow = None
        wrist = None
        hip = None
        knee = None
        ankle = None
        ear = None
        
        if view_type == 'left':
            if self._is_landmark_visible(left_shoulder): shoulder = left_shoulder
            if self._is_landmark_visible(left_elbow): elbow = left_elbow
            if self._is_landmark_visible(left_wrist): wrist = left_wrist
            if self._is_landmark_visible(left_hip): hip = left_hip
            if self._is_landmark_visible(left_knee): knee = left_knee
            if self._is_landmark_visible(left_ankle): ankle = left_ankle
            if self._is_landmark_visible(left_ear): ear = left_ear
        else:  # right
            if self._is_landmark_visible(right_shoulder): shoulder = right_shoulder
            if self._is_landmark_visible(right_elbow): elbow = right_elbow
            if self._is_landmark_visible(right_wrist): wrist = right_wrist
            if self._is_landmark_visible(right_hip): hip = right_hip
            if self._is_landmark_visible(right_knee): knee = right_knee
            if self._is_landmark_visible(right_ankle): ankle = right_ankle
            if self._is_landmark_visible(right_ear): ear = right_ear
        
        # Head - nose to ear center relative to vertical
        # Use the visible ear for head angle calculation
        if self._is_landmark_visible(nose) and ear:
            measurements['head'] = self.calculate_angle_to_vertical(ear, nose)
        
        # Upper body - shoulder to hip relative to vertical
        if hip and shoulder:
            measurements['upper_body'] = self.calculate_angle_to_vertical(hip, shoulder)
        
        # Upper arm - angle of upper arm segment (shoulder to elbow) relative to vertical
        # This measures the position/orientation of the upper arm (0-50° ideal range)
        # For riding posture, arm should be forward and slightly down from vertical
        if shoulder and elbow:
            # Calculate angle from vertical (0° = straight down, 90° = horizontal)
            upper_arm_angle = self.calculate_angle_to_vertical(shoulder, elbow)
            # Take absolute value to get magnitude
            upper_arm_angle = abs(upper_arm_angle)
            # If angle > 90°, the arm is pointing backward/upward, normalize it
            # For riding, we care about forward position, so clamp to 0-90°
            if upper_arm_angle > 90:
                # If arm is pointing backward, measure the forward component
                upper_arm_angle = 180 - upper_arm_angle
            # Ensure it's in 0-90° range (ideal riding posture is 0-50°)
            measurements['upper_arm'] = min(max(upper_arm_angle, 0), 90)
        
        # Forearm - angle of forearm segment (elbow to wrist) relative to upper arm
        # This measures the elbow bend (40-90° ideal range)
        # We calculate the angle between the upper arm vector and forearm vector
        if shoulder and elbow and wrist:
            # Calculate angle at elbow joint (shoulder-elbow-wrist)
            joint_angle = self.calculate_angle(shoulder, elbow, wrist)
            # For riding posture, we want the elbow to be bent 40-90°
            # The joint angle tells us how open the elbow is
            # If joint_angle = 140°, the elbow is bent by 40° (180° - 140°)
            # If joint_angle = 90°, the elbow is bent by 90°
            # So the bend amount = 180° - joint_angle
            # But we want this to be in 40-90° range
            bend_amount = 180 - joint_angle
            measurements['forearm'] = bend_amount
        
        # Lower leg - hip-knee-ankle angle
        if hip and knee and ankle:
            measurements['lower_leg'] = self.calculate_angle(hip, knee, ankle)
        
        return measurements
    
    def _calculate_back_view_measurements(self, nose, left_shoulder, right_shoulder, left_elbow, right_elbow,
                                        left_hip, right_hip, left_knee, right_knee, left_ankle, right_ankle):
        """Calculate back view measurements matching mobile app"""
        measurements = {}
        
        # Shoulder Drop - deviation from horizontal
        if self._is_landmark_visible(left_shoulder) and self._is_landmark_visible(right_shoulder):
            measurements['shoulder_drop'] = (left_shoulder.y - right_shoulder.y) * 100
        
        # Head Tilt - nose relative to vertical (using nose and a point directly below it)
        if self._is_landmark_visible(nose):
            # For back view, head tilt is usually side-to-side.
            # A simple way to estimate this is to compare nose x-coordinate to shoulder center x-coordinate.
            # However, the current implementation uses calculate_angle_to_vertical(nose, nose) which is always 0.
            # Let's assume 'head_tilt' in back view refers to lateral tilt.
            # For now, we'll keep it as N/A or a placeholder if no specific lateral tilt calculation is defined.
            # If the user wants lateral head tilt, we'd need to define points for that.
            # For now, let's make it N/A if not clearly defined.
            measurements['head_tilt'] = None # Or implement a proper lateral head tilt calculation
        
        # Elbow Drop - deviation from horizontal
        if self._is_landmark_visible(left_elbow) and self._is_landmark_visible(right_elbow):
            measurements['elbow_drop'] = (left_elbow.y - right_elbow.y) * 100
        
        # Upper body Tilt - shoulder center to hip center
        shoulder_center_x = None
        shoulder_center_y = None
        hip_center_x = None
        hip_center_y = None

        if self._is_landmark_visible(left_shoulder) and self._is_landmark_visible(right_shoulder):
            shoulder_center_x = (left_shoulder.x + right_shoulder.x) / 2
            shoulder_center_y = (left_shoulder.y + right_shoulder.y) / 2
        
        if self._is_landmark_visible(left_hip) and self._is_landmark_visible(right_hip):
            hip_center_x = (left_hip.x + right_hip.x) / 2
            hip_center_y = (left_hip.y + right_hip.y) / 2
        
        if shoulder_center_x is not None and hip_center_x is not None:
            shoulder_center = type('Point', (), {'x': shoulder_center_x, 'y': shoulder_center_y})
            hip_center = type('Point', (), {'x': hip_center_x, 'y': hip_center_y})
            measurements['upper_body_tilt'] = self.calculate_angle_to_vertical(hip_center, shoulder_center)
        
        # Knee Drop - deviation from horizontal
        if self._is_landmark_visible(left_knee) and self._is_landmark_visible(right_knee):
            measurements['knee_drop'] = (left_knee.y - right_knee.y) * 100
        
        # Hip Drop - deviation from horizontal
        if self._is_landmark_visible(left_hip) and self._is_landmark_visible(right_hip):
            measurements['hip_drop'] = (left_hip.y - right_hip.y) * 100
        
        # Ankle Drop - deviation from horizontal
        if self._is_landmark_visible(left_ankle) and self._is_landmark_visible(right_ankle):
            measurements['ankle_drop'] = (left_ankle.y - right_ankle.y) * 100
        
        return measurements
    
    def get_advice(self, measurement_name, measurement_value, ideal):
        """Generate specific advice based on measurement deviation"""
        advice_map = {
            'head_tilt': {
                'too_forward': "Keep your head up - look forward, not down",
                'too_back': "Bring your head forward slightly - look ahead"
            },
            'neck_incline': {
                'too_forward': "Relax your neck - don't push forward too much",
                'too_back': "Move your head slightly forward for better connection"
            },
            'back_inclination': {
                'too_forward': "Sit taller - imagine lifting your chest up",
                'too_back': "Lean forward slightly - follow the horse's motion"
            },
            'shoulder_hip_heel_line': {
                'too_forward': "Align your shoulders over your hips and heels",
                'too_back': "Bring your shoulders back into alignment"
            },
            'elbow_angle': {
                'too_bent': "Straighten your elbows slightly - avoid being too stiff",
                'too_straight': "Bend your elbows more - keep them soft and flexible"
            },
            'wrist_angle': {
                'too_forward': "Keep your wrists flat - don't curl them back",
                'too_back': "Straighten your wrists - maintain neutral position"
            },
            'hip_knee_ankle_angle': {
                'too_bent': "Straighten your leg slightly - don't grip too tight",
                'too_straight': "Bend your knee more - maintain proper leg position"
            },
            'heel_drop_angle': {
                'too_high': "Drop your heels down - maintain proper foot position",
                'too_low': "Raise your heels slightly - avoid over-flexing"
            },
            'torso_rotation': {
                'too_left': "Straighten your shoulders - don't twist to the left",
                'too_right': "Straighten your shoulders - don't twist to the right"
            },
            'shoulder_tilt': {
                'too_left': "Level your shoulders - don't drop the left shoulder",
                'too_right': "Level your shoulders - don't drop the right shoulder"
            },
            'hip_tilt': {
                'too_left': "Balance your seat - don't lean to the left",
                'too_right': "Balance your seat - don't lean to the right"
            },
            'knee_symmetry': {
                'too_different': "Even out your leg pressure - both knees should be level"
            },
            'leg_vertical_deviation': {
                'too_forward': "Bring your legs back - maintain vertical alignment",
                'too_back': "Move your legs forward slightly - find proper position"
            },
            'spine_curvature': {
                'too_left': "Straighten your spine - don't curve to the left",
                'too_right': "Straighten your spine - don't curve to the right"
            }
        }
        
        # Determine the issue
        if measurement_name in advice_map:
            if measurement_value > ideal['max']:
                if 'too_forward' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_forward']
                elif 'too_right' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_right']
                elif 'too_straight' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_straight']
                elif 'too_high' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_high']
            elif measurement_value < ideal['min']:
                if 'too_back' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_back']
                elif 'too_left' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_left']
                elif 'too_bent' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_bent']
                elif 'too_low' in advice_map[measurement_name]:
                    return advice_map[measurement_name]['too_low']
        
        return "Keep practicing - you're doing well!"
    
    def draw_clean_feedback(self, frame, feedback, view_type='back'):
        """Draw simple clean skeleton overlay like in the screenshot"""
        height, width = frame.shape[:2]
        
        # Create clean overlay with just the skeleton
        overlay = frame.copy()
        
        # Add simple view indicator at top (minimal)
        self.draw_simple_view_indicator(overlay, view_type, width)
        
        return overlay
    
    def draw_clean_metric_cards(self, frame, feedback, width, height, view_type):
        """Draw clean metric cards like in mobile app screenshots"""
        card_width = 180
        card_height = 70
        margin = 30
        
        # Define positions based on view type
        if view_type in ['left', 'right']:
            positions = [
                (margin, margin),  # Top left - Head
                (width - card_width - margin, margin),  # Top right - Upper body
                (margin, height - card_height - 150 - margin),  # Bottom left - Upper arm
                (width - card_width - margin, height - card_height - 150 - margin),  # Bottom right - Forearm
                (width // 2 - card_width // 2, height - card_height - 80),  # Center bottom - Lower leg
            ]
            metric_keys = ['head_tilt', 'back_inclination', 'elbow_angle', 'wrist_angle', 'hip_knee_ankle_angle']
        else:  # back view
            positions = [
                (margin, margin),  # Top left - Shoulder Drop
                (width - card_width - margin, margin),  # Top right - Elbow Drop
                (margin, height - card_height - 150 - margin),  # Bottom left - Knee Drop
                (width - card_width - margin, height - card_height - 150 - margin),  # Bottom right - Head Tilt
                (width // 2 - card_width // 2, margin + 80),  # Center top - Upper body Tilt
                (width // 2 - card_width // 2, height - card_height - 80),  # Center bottom - Hip Drop
            ]
            metric_keys = ['shoulder_tilt', 'elbow_angle', 'knee_symmetry', 'head_tilt', 'torso_rotation', 'hip_tilt']
        
        # Draw cards for available metrics
        for i, metric_key in enumerate(metric_keys):
            if i >= len(positions) or metric_key not in feedback:
                continue
                
            data = feedback[metric_key]
            if data['angle'] is None:
                continue
                
            x, y = positions[i]
            
            # Create card background with clean design
            card_color = self.get_clean_card_color(data['status'])
            cv2.rectangle(frame, (x, y), (x + card_width, y + card_height), card_color, -1)
            
            # Add subtle border
            cv2.rectangle(frame, (x, y), (x + card_width, y + card_height), (255, 255, 255), 1)
            
            # Add metric name (cleaner formatting)
            metric_name = self.get_clean_metric_name(metric_key)
            cv2.putText(frame, metric_name, (x + 10, y + 20), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
            
            # Add current value
            cv2.putText(frame, f"You: {data['angle']:.0f}°", (x + 10, y + 40), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Add ideal range
            cv2.putText(frame, f"Ideal: {data['ideal_range']}", (x + 10, y + 60), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.4, (200, 200, 200), 1)
    
    def draw_performance_indicator(self, frame, feedback, width, height):
        """Draw performance indicator bar like in mobile app"""
        bar_height = 20
        bar_width = width - 100
        bar_x = 50
        bar_y = height - 60
        
        # Create gradient bar background
        for i in range(bar_width):
            # Create gradient from red to yellow to green
            if i < bar_width // 3:
                color = (0, 0, 255)  # Red
            elif i < 2 * bar_width // 3:
                color = (0, 255, 255)  # Yellow
            else:
                color = (0, 255, 0)  # Green
            
            cv2.rectangle(frame, (bar_x + i, bar_y), (bar_x + i + 1, bar_y + bar_height), color, -1)
        
        # Calculate overall score based on feedback
        if feedback:
            good_count = sum(1 for data in feedback.values() if data['status'] == 'Good')
            total_count = len(feedback)
            score_ratio = good_count / total_count if total_count > 0 else 0.5
            
            # Position indicator
            indicator_x = bar_x + int(score_ratio * bar_width)
            cv2.circle(frame, (indicator_x, bar_y + bar_height // 2), 12, (255, 255, 255), -1)
            cv2.circle(frame, (indicator_x, bar_y + bar_height // 2), 12, (0, 0, 0), 2)
            
            # Add "You" label
            cv2.putText(frame, "You", (indicator_x - 15, bar_y - 5), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.4, (255, 255, 255), 1)
        
        # Add labels
        cv2.putText(frame, "Let's get to work!", (bar_x, bar_y - 25), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
        cv2.putText(frame, "Ideal Body Position", (bar_x + bar_width - 120, bar_y - 25), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)
    
    def draw_view_indicator(self, frame, view_type, width):
        """Draw view type indicator at top"""
        # Create view tabs
        tab_width = 80
        tab_height = 40
        start_x = width // 2 - (3 * tab_width) // 2
        
        views = ['Left', 'Back', 'Right']
        for i, view in enumerate(views):
            x = start_x + i * tab_width
            y = 20
            
            # Highlight current view
            if view.lower() == view_type:
                cv2.rectangle(frame, (x, y), (x + tab_width, y + tab_height), (60, 60, 60), -1)
                text_color = (255, 255, 255)
            else:
                cv2.rectangle(frame, (x, y), (x + tab_width, y + tab_height), (40, 40, 40), -1)
                text_color = (150, 150, 150)
            
            cv2.rectangle(frame, (x, y), (x + tab_width, y + tab_height), (100, 100, 100), 1)
            
            # Add view name
            cv2.putText(frame, view, (x + 25, y + 25), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, text_color, 2)
    
    def get_clean_card_color(self, status):
        """Get clean card background color based on status"""
        if status == "Good":
            return (0, 120, 0)  # Dark green
        elif "improvement" in status:
            return (0, 120, 255)  # Orange
        else:
            return (0, 0, 120)  # Dark red
    
    def get_clean_metric_name(self, metric_key):
        """Get clean metric name for display"""
        name_map = {
            'head': 'Head',
            'upper_body': 'Upper body',
            'upper_arm': 'Upper arm',
            'forearm': 'Forearm',
            'lower_leg': 'Lower leg',
            'shoulder_drop': 'Shoulder Drop',
            'head_tilt': 'Head Tilt',
            'elbow_drop': 'Elbow Drop',
            'upper_body_tilt': 'Upper body Tilt',
            'knee_drop': 'Knee Drop',
            'hip_drop': 'Hip Drop',
            'ankle_drop': 'Ankle Drop'
        }
        return name_map.get(metric_key, metric_key.replace('_', ' ').title())
    
    def draw_simple_view_indicator(self, frame, view_type, width):
        """Draw simple view type indicator at top"""
        # Simple text indicator
        cv2.putText(frame, f"{view_type.upper()} VIEW", (20, 30), 
                   cv2.FONT_HERSHEY_SIMPLEX, 0.8, (255, 255, 255), 2)
    
    def draw_colored_skeleton(self, frame, landmarks, view_type):
        """Draw colored skeleton lines like in the screenshot - simplified to match the image"""
        height, width = frame.shape[:2]
        
        # Get key landmarks
        nose = landmarks.landmark[self.mp_pose.PoseLandmark.NOSE]
        left_ear = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_EAR]
        right_ear = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_EAR]
        left_shoulder = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_SHOULDER]
        right_shoulder = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_SHOULDER]
        left_elbow = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_ELBOW]
        right_elbow = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_ELBOW]
        left_wrist = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_WRIST]
        right_wrist = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_WRIST]
        left_hip = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_HIP]
        right_hip = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_HIP]
        left_knee = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_KNEE]
        right_knee = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_KNEE]
        left_ankle = landmarks.landmark[self.mp_pose.PoseLandmark.LEFT_ANKLE]
        right_ankle = landmarks.landmark[self.mp_pose.PoseLandmark.RIGHT_ANKLE]
        
        # Convert to pixel coordinates, checking visibility
        def to_pixel_visible(landmark):
            if not self._is_landmark_visible(landmark):
                return None
            x = int(landmark.x * width)
            y = int(landmark.y * height)
            # Ensure coordinates are within frame bounds
            x = max(0, min(x, width - 1))
            y = max(0, min(y, height - 1))
            return (x, y)
        
        # Draw skeleton based on view type - simplified to match the image
        if view_type == 'left':
            # LEFT SIDE VIEW - use left side landmarks
            shoulder = left_shoulder
            elbow = left_elbow
            wrist = left_wrist
            hip = left_hip
            knee = left_knee
            ankle = left_ankle
            
            # Use ear for head reference (more accurate for side view)
            ear = left_ear
            
            # Convert to pixel coordinates, checking visibility
            ear_pixel = to_pixel_visible(ear)
            shoulder_pixel = to_pixel_visible(shoulder)
            elbow_pixel = to_pixel_visible(elbow)
            wrist_pixel = to_pixel_visible(wrist)
            hip_pixel = to_pixel_visible(hip)
            knee_pixel = to_pixel_visible(knee)
            ankle_pixel = to_pixel_visible(ankle)
            
            print(f"Drawing LEFT side skeleton")
            print(f"Points: ear={ear_pixel}, shoulder={shoulder_pixel}, hip={hip_pixel}")
            
            # Draw main spine lines
            if ear_pixel and shoulder_pixel and hip_pixel:
                # Red line: head/ear to shoulder (neck/upper spine angle)
                cv2.line(frame, ear_pixel, shoulder_pixel, (0, 0, 255), 4)
                
                # Green line: shoulder to hip (torso alignment)
                cv2.line(frame, shoulder_pixel, hip_pixel, (0, 255, 0), 4)
            else:
                print("Warning: Invalid coordinates for LEFT side spine lines")
            
            # Draw arm lines
            if shoulder_pixel and elbow_pixel and wrist_pixel:
                # Blue line: shoulder to elbow (upper arm)
                cv2.line(frame, shoulder_pixel, elbow_pixel, (255, 0, 0), 3)
                
                # Cyan line: elbow to wrist (forearm)
                cv2.line(frame, elbow_pixel, wrist_pixel, (255, 255, 0), 3)
            else:
                print("Warning: Invalid coordinates for LEFT side arm lines")
            
            # Draw leg lines
            if hip_pixel and knee_pixel and ankle_pixel:
                # Magenta line: hip to knee (thigh)
                cv2.line(frame, hip_pixel, knee_pixel, (255, 0, 255), 3)
                
                # Yellow line: knee to ankle (shin)
                cv2.line(frame, knee_pixel, ankle_pixel, (0, 255, 255), 3)
            else:
                print("Warning: Invalid coordinates for LEFT side leg lines")
            
            # Draw white circles for all key joints
            if ear_pixel:
                cv2.circle(frame, ear_pixel, 6, (255, 255, 255), -1)
            if shoulder_pixel:
                cv2.circle(frame, shoulder_pixel, 6, (255, 255, 255), -1)
            if elbow_pixel:
                cv2.circle(frame, elbow_pixel, 5, (255, 255, 255), -1)
            if wrist_pixel:
                cv2.circle(frame, wrist_pixel, 5, (255, 255, 255), -1)
            if hip_pixel:
                cv2.circle(frame, hip_pixel, 6, (255, 255, 255), -1)
            if knee_pixel:
                cv2.circle(frame, knee_pixel, 5, (255, 255, 255), -1)
            if ankle_pixel:
                cv2.circle(frame, ankle_pixel, 5, (255, 255, 255), -1)
            
        elif view_type == 'right':
            # RIGHT SIDE VIEW - use right side landmarks
            shoulder = right_shoulder
            elbow = right_elbow
            wrist = right_wrist
            hip = right_hip
            knee = right_knee
            ankle = right_ankle
            
            # Use ear for head reference (more accurate for side view)
            ear = right_ear
            
            # Convert to pixel coordinates, checking visibility
            ear_pixel = to_pixel_visible(ear)
            shoulder_pixel = to_pixel_visible(shoulder)
            elbow_pixel = to_pixel_visible(elbow)
            wrist_pixel = to_pixel_visible(wrist)
            hip_pixel = to_pixel_visible(hip)
            knee_pixel = to_pixel_visible(knee)
            ankle_pixel = to_pixel_visible(ankle)
            
            print(f"Drawing RIGHT side skeleton")
            print(f"Points: ear={ear_pixel}, shoulder={shoulder_pixel}, hip={hip_pixel}")
            
            # Draw main spine lines
            if ear_pixel and shoulder_pixel and hip_pixel:
                # Red line: head/ear to shoulder (neck/upper spine angle)
                cv2.line(frame, ear_pixel, shoulder_pixel, (0, 0, 255), 4)
                
                # Green line: shoulder to hip (torso alignment)
                cv2.line(frame, shoulder_pixel, hip_pixel, (0, 255, 0), 4)
            else:
                print("Warning: Invalid coordinates for RIGHT side spine lines")
            
            # Draw arm lines
            if shoulder_pixel and elbow_pixel and wrist_pixel:
                # Blue line: shoulder to elbow (upper arm)
                cv2.line(frame, shoulder_pixel, elbow_pixel, (255, 0, 0), 3)
                
                # Cyan line: elbow to wrist (forearm)
                cv2.line(frame, elbow_pixel, wrist_pixel, (255, 255, 0), 3)
            else:
                print("Warning: Invalid coordinates for RIGHT side arm lines")
            
            # Draw leg lines
            if hip_pixel and knee_pixel and ankle_pixel:
                # Magenta line: hip to knee (thigh)
                cv2.line(frame, hip_pixel, knee_pixel, (255, 0, 255), 3)
                
                # Yellow line: knee to ankle (shin)
                cv2.line(frame, knee_pixel, ankle_pixel, (0, 255, 255), 3)
            else:
                print("Warning: Invalid coordinates for RIGHT side leg lines")
            
            # Draw white circles for all key joints
            if ear_pixel:
                cv2.circle(frame, ear_pixel, 6, (255, 255, 255), -1)
            if shoulder_pixel:
                cv2.circle(frame, shoulder_pixel, 6, (255, 255, 255), -1)
            if elbow_pixel:
                cv2.circle(frame, elbow_pixel, 5, (255, 255, 255), -1)
            if wrist_pixel:
                cv2.circle(frame, wrist_pixel, 5, (255, 255, 255), -1)
            if hip_pixel:
                cv2.circle(frame, hip_pixel, 6, (255, 255, 255), -1)
            if knee_pixel:
                cv2.circle(frame, knee_pixel, 5, (255, 255, 255), -1)
            if ankle_pixel:
                cv2.circle(frame, ankle_pixel, 5, (255, 255, 255), -1)
            
        else:  # back view
            # Back view - draw center spine line and side limbs
            left_shoulder_pixel = to_pixel_visible(left_shoulder)
            right_shoulder_pixel = to_pixel_visible(right_shoulder)
            left_elbow_pixel = to_pixel_visible(left_elbow)
            right_elbow_pixel = to_pixel_visible(right_elbow)
            left_wrist_pixel = to_pixel_visible(left_wrist)
            right_wrist_pixel = to_pixel_visible(right_wrist)
            left_hip_pixel = to_pixel_visible(left_hip)
            right_hip_pixel = to_pixel_visible(right_hip)
            left_knee_pixel = to_pixel_visible(left_knee)
            right_knee_pixel = to_pixel_visible(right_knee)
            left_ankle_pixel = to_pixel_visible(left_ankle)
            right_ankle_pixel = to_pixel_visible(right_ankle)
            
            # Calculate center points for unified skeleton
            shoulder_center = None
            if left_shoulder_pixel and right_shoulder_pixel:
                shoulder_center = ((left_shoulder_pixel[0] + right_shoulder_pixel[0]) // 2,
                                 (left_shoulder_pixel[1] + right_shoulder_pixel[1]) // 2)
            hip_center = None
            if left_hip_pixel and right_hip_pixel:
                hip_center = ((left_hip_pixel[0] + right_hip_pixel[0]) // 2,
                             (left_hip_pixel[1] + right_hip_pixel[1]) // 2)
            
            # Use nose for head reference in back view
            nose_pixel = to_pixel_visible(nose)
            
            print(f"Drawing BACK view skeleton")
            print(f"Points: nose={nose_pixel}, shoulder_center={shoulder_center}, hip_center={hip_center}")
            
            # Draw main spine lines
            if nose_pixel and shoulder_center and hip_center:
                # Red line: head to shoulder (neck/upper spine angle)
                cv2.line(frame, nose_pixel, shoulder_center, (0, 0, 255), 4)
                
                # Green line: shoulder to hip (torso alignment)
                cv2.line(frame, shoulder_center, hip_center, (0, 255, 0), 4)
            else:
                print("Warning: Invalid coordinates for BACK view spine lines")
            
            # Draw left arm lines
            if left_shoulder_pixel and left_elbow_pixel and left_wrist_pixel:
                # Blue line: left shoulder to left elbow
                cv2.line(frame, left_shoulder_pixel, left_elbow_pixel, (255, 0, 0), 3)
                
                # Cyan line: left elbow to left wrist
                cv2.line(frame, left_elbow_pixel, left_wrist_pixel, (255, 255, 0), 3)
            else:
                print("Warning: Invalid coordinates for LEFT arm lines")
            
            # Draw right arm lines
            if right_shoulder_pixel and right_elbow_pixel and right_wrist_pixel:
                # Blue line: right shoulder to right elbow
                cv2.line(frame, right_shoulder_pixel, right_elbow_pixel, (255, 0, 0), 3)
                
                # Cyan line: right elbow to right wrist
                cv2.line(frame, right_elbow_pixel, right_wrist_pixel, (255, 255, 0), 3)
            else:
                print("Warning: Invalid coordinates for RIGHT arm lines")
            
            # Draw left leg lines
            if left_hip_pixel and left_knee_pixel and left_ankle_pixel:
                # Magenta line: left hip to left knee
                cv2.line(frame, left_hip_pixel, left_knee_pixel, (255, 0, 255), 3)
                
                # Yellow line: left knee to left ankle
                cv2.line(frame, left_knee_pixel, left_ankle_pixel, (0, 255, 255), 3)
            else:
                print("Warning: Invalid coordinates for LEFT leg lines")
            
            # Draw right leg lines
            if right_hip_pixel and right_knee_pixel and right_ankle_pixel:
                # Magenta line: right hip to right knee
                cv2.line(frame, right_hip_pixel, right_knee_pixel, (255, 0, 255), 3)
                
                # Yellow line: right knee to right ankle
                cv2.line(frame, right_knee_pixel, right_ankle_pixel, (0, 255, 255), 3)
            else:
                print("Warning: Invalid coordinates for RIGHT leg lines")
            
            # Draw white circles for all key joints
            if nose_pixel:
                cv2.circle(frame, nose_pixel, 6, (255, 255, 255), -1)
            if shoulder_center:
                cv2.circle(frame, shoulder_center, 6, (255, 255, 255), -1)
            if hip_center:
                cv2.circle(frame, hip_center, 6, (255, 255, 255), -1)
            if left_elbow_pixel:
                cv2.circle(frame, left_elbow_pixel, 5, (255, 255, 255), -1)
            if right_elbow_pixel:
                cv2.circle(frame, right_elbow_pixel, 5, (255, 255, 255), -1)
            if left_wrist_pixel:
                cv2.circle(frame, left_wrist_pixel, 5, (255, 255, 255), -1)
            if right_wrist_pixel:
                cv2.circle(frame, right_wrist_pixel, 5, (255, 255, 255), -1)
            if left_knee_pixel:
                cv2.circle(frame, left_knee_pixel, 5, (255, 255, 255), -1)
            if right_knee_pixel:
                cv2.circle(frame, right_knee_pixel, 5, (255, 255, 255), -1)
            if left_ankle_pixel:
                cv2.circle(frame, left_ankle_pixel, 5, (255, 255, 255), -1)
            if right_ankle_pixel:
                cv2.circle(frame, right_ankle_pixel, 5, (255, 255, 255), -1)
        
        return frame
    
    def draw_metric_cards(self, frame, feedback, width, height):
        """Draw metric cards around the pose (like in the screenshot)"""
        card_width = 200
        card_height = 80
        margin = 20
        
        positions = [
            (margin, margin),  # Top left
            (width - card_width - margin, margin),  # Top right
            (margin, height - card_height - 120 - margin),  # Bottom left
            (width - card_width - margin, height - card_height - 120 - margin),  # Bottom right
        ]
        
        metric_keys = list(feedback.keys())[:4]  # Take first 4 metrics
        
        for i, (metric, data) in enumerate(feedback.items()):
            if i >= 4 or data['angle'] is None:
                continue
                
            x, y = positions[i]
            
            # Create card background
            card_color = self.get_card_color(data['status'])
            cv2.rectangle(frame, (x, y), (x + card_width, y + card_height), card_color, -1)
            
            # Add card border
            cv2.rectangle(frame, (x, y), (x + card_width, y + card_height), (255, 255, 255), 2)
            
            # Add metric name
            metric_name = metric.replace('_', ' ').title()
            cv2.putText(frame, metric_name, (x + 10, y + 25), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.6, (255, 255, 255), 2)
            
            # Add angle value
            cv2.putText(frame, f"You: {data['angle']:.0f}", (x + 10, y + 45), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.7, (255, 255, 255), 2)
            
            # Add ideal range
            ideal_range = self.ideal_angles[metric]
            cv2.putText(frame, f"Ideal: {ideal_range['min']}-{ideal_range['max']}", (x + 10, y + 65), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.5, (200, 200, 200), 1)
    
    def get_card_color(self, status):
        """Get card background color based on status"""
        if status == "Good":
            return (0, 150, 0)  # Green
        elif "improvement" in status:
            return (0, 150, 255)  # Orange
        else:
            return (0, 0, 150)  # Red

def process_video(input_path, output_path, view_type='back'):
    """Process a video file and generate posture analysis with clean output"""
    analyzer = HorseRidingAnalyzer()
    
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
    all_feedback = []
    
    print(f"Processing video with {view_type} view...")
    
    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break
        
        # Convert BGR to RGB
        rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        
        # Process pose
        results = analyzer.pose.process(rgb_frame)
        
        if results.pose_landmarks:
            # Draw colored skeleton lines like in the screenshot
            frame = analyzer.draw_colored_skeleton(frame, results.pose_landmarks, view_type)
            
            # Analyze pose with view type (for API response only)
            feedback = analyzer.analyze_pose(results.pose_landmarks, view_type)
            all_feedback.append(feedback)
            
            # Draw simple view indicator only
            frame = analyzer.draw_clean_feedback(frame, feedback, view_type)
        
        # Write frame
        out.write(frame)
        frame_count += 1
        
        if frame_count % 30 == 0:  # Print progress every 30 frames
            print(f"Processed {frame_count} frames...")
    
    # Cleanup
    cap.release()
    out.release()
    
    print(f"✅ Video processing complete! Output saved to: {output_path}")
    
    # Generate summary
    if all_feedback:
        print(f"\n📊 POSTURE ANALYSIS SUMMARY ({view_type.upper()} VIEW):")
        print("=" * 50)
        
        # Get all unique metrics from feedback
        all_metrics = set()
        for f in all_feedback:
            all_metrics.update(f.keys())
        
        for metric in sorted(all_metrics):
            angles = [f[metric]['angle'] for f in all_feedback if metric in f and f[metric]['angle'] is not None]
            if angles and metric in analyzer.ideal_angles:
                avg_angle = np.mean(angles)
                max_deviation = max([abs(a - analyzer.ideal_angles[metric]['ideal']) for a in angles])
                
                print(f"{analyzer.get_clean_metric_name(metric)}:")
                print(f"  Average: {avg_angle:.1f}°")
                print(f"  Max deviation: {max_deviation:.1f}°")
                print(f"  Ideal range: {analyzer.ideal_angles[metric]['min']}-{analyzer.ideal_angles[metric]['max']}°")
                print()

if __name__ == "__main__":
    # Example usage
    input_video = "input.mp4"  # Put your video file here
    output_video = "output_with_analysis.mp4"
    
    print("🐎 Horse Riding Posture Analysis Demo")
    print("=" * 40)
    print("This demo will:")
    print("1. Detect rider pose using MediaPipe")
    print("2. Calculate posture angles")
    print("3. Compare with ideal riding posture")
    print("4. Generate feedback and overlay on video")
    print()
    
    # Check if input file exists
    import os
    if not os.path.exists(input_video):
        print(f"❌ Input video '{input_video}' not found!")
        print("Please place a video file named 'input.mp4' in this folder.")
        print()
        print("To test with webcam instead, uncomment the webcam section below.")
        
        # Uncomment this section to test with webcam
        # print("Testing with webcam...")
        # cap = cv2.VideoCapture(0)
        # analyzer = HorseRidingAnalyzer()
        # while True:
        #     ret, frame = cap.read()
        #     if not ret:
        #         break
        #     
        #     rgb_frame = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        #     results = analyzer.pose.process(rgb_frame)
        #     
        #     if results.pose_landmarks:
        #         analyzer.mp_drawing.draw_landmarks(frame, results.pose_landmarks, analyzer.mp_pose.POSE_CONNECTIONS)
        #         feedback = analyzer.analyze_pose(results.pose_landmarks)
        #         frame = analyzer.draw_feedback(frame, feedback)
        #     
        #     cv2.imshow('Horse Riding Analysis', frame)
        #     if cv2.waitKey(1) & 0xFF == ord('q'):
        #         break
        # 
        # cap.release()
        # cv2.destroyAllWindows()
    else:
        process_video(input_video, output_video)
