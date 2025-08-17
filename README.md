# Android Accessibility Service Demo

This project demonstrates how [**Android AccessibilityService**](https://developer.android.com/reference/android/accessibilityservice/AccessibilityService) can be used to track user activities, store data, and display it in a UI.  

⚠️ AccessibilityService is a powerful feature intended to help users with disabilities, but it can also be abused by malicious apps to steal sensitive data or gain control of devices.  

---

## Features
- Detects if any apps are using Accessibility Services  
- Tracks user activities (e.g., focus changes, button clicks)  
- Saves activity logs in **MongoDB**  
- Displays data in a simple **frontend UI**  
- App icon is hidden from the home screen and app drawer (using an intent)  

---

## Project Structure
- **/BackgroundActivity** → Android demo app (AccessibilityService implementation)  
- **/EventDashboard/logsparser** → Backend server (MongoDB integration)  
- **/EventDashboard/logsparserFE** → Web UI for viewing logs  

---

