
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Scan Students</title>
  
  <script src="https://cdn.tailwindcss.com"></script>
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css">
  
  <!-- Firebase -->
  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-app-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-auth-compat.js"></script>
  <script src="https://www.gstatic.com/firebasejs/9.23.0/firebase-database-compat.js"></script>
  
  <!-- Voltbuilder/Cordova -->
  <script>
    // Wait for device ready event
    document.addEventListener('deviceready', onDeviceReady, false);
    
    function onDeviceReady() {
      console.log('Device ready. Cordova version:', device.cordova);
      console.log('Platform:', device.platform);
      console.log('Model:', device.model);
      
      // Initialize permissions
      initPermissions();
    }
    
    async function initPermissions() {
      try {
        // Check for required plugins
        if (typeof Camera !== 'undefined') {
          console.log('Camera plugin available');
        }
        
        if (typeof File !== 'undefined') {
          console.log('File plugin available');
        }
        
        // Request permissions on Android
        if (device.platform === 'Android') {
          const permissions = cordova.plugins.permissions;
          if (permissions) {
            const permissionList = [
              permissions.CAMERA,
              permissions.READ_EXTERNAL_STORAGE,
              permissions.WRITE_EXTERNAL_STORAGE
            ];
            
            permissions.requestPermissions(
              permissionList,
              function(status) {
                if (status.hasPermission) {
                  console.log('All permissions granted');
                } else {
                  console.log('Some permissions denied');
                }
              },
              function(error) {
                console.error('Permission error:', error);
              }
            );
          }
        }
      } catch (error) {
        console.error('Error initializing permissions:', error);
      }
    }
  </script>
  
  <style>
    .toast {
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 16px 24px;
      border-radius: 8px;
      color: white;
      font-weight: 500;
      z-index: 1000;
      animation: slideIn 0.3s ease;
      max-width: 90%;
    }
    
    .toast-success { background: #10b981; }
    .toast-error { background: #ef4444; }
    .toast-warning { background: #f59e0b; }
    .toast-info { background: #3b82f6; }
    
    @keyframes slideIn {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    .loading-overlay {
      position: fixed;
      inset: 0;
      background: rgba(255, 255, 255, 0.9);
      display: flex;
      align-items: center;
      justify-content: center;
      z-index: 1000;
    }
    
    .spinner {
      border: 3px solid rgba(99, 102, 241, 0.3);
      border-radius: 50%;
      border-top: 3px solid #6366f1;
      width: 40px;
      height: 40px;
      animation: spin 1s linear infinite;
    }
    
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
    
    .scan-animation {
      animation: scanPulse 2s ease-in-out infinite;
    }
    
    @keyframes scanPulse {
      0% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0.4); }
      70% { box-shadow: 0 0 0 20px rgba(59, 130, 246, 0); }
      100% { box-shadow: 0 0 0 0 rgba(59, 130, 246, 0); }
    }
    
    /* Modal Styles */
    .modal {
      display: none;
      position: fixed;
      z-index: 1000;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      background-color: rgba(0,0,0,0.5);
    }
    
    .modal-content {
      background-color: white;
      margin: 10% auto;
      padding: 0;
      border-radius: 12px;
      width: 90%;
      max-width: 500px;
      max-height: 80vh;
      overflow-y: auto;
    }
    
    .modal-header {
      padding: 16px 20px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    
    .modal-body {
      padding: 20px;
    }
    
    .modal-footer {
      padding: 16px 20px;
      border-top: 1px solid #e5e7eb;
      display: flex;
      justify-content: flex-end;
      gap: 10px;
    }
    
    .camera-preview {
      width: 100%;
      height: 300px;
      background-color: #000;
      border-radius: 8px;
      overflow: hidden;
      margin-bottom: 15px;
    }
    
    .camera-preview video {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    
    .btn {
      padding: 10px 20px;
      border-radius: 8px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.3s;
      border: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
    }
    
    .btn-primary {
      background-color: #3b82f6;
      color: white;
    }
    
    .btn-primary:hover {
      background-color: #2563eb;
    }
    
    .btn-secondary {
      background-color: #6b7280;
      color: white;
    }
    
    .btn-secondary:hover {
      background-color: #4b5563;
    }
    
    .btn-success {
      background-color: #10b981;
      color: white;
    }
    
    .btn-success:hover {
      background-color: #059669;
    }
    
    .btn-danger {
      background-color: #ef4444;
      color: white;
    }
    
    .btn-danger:hover {
      background-color: #dc2626;
    }
    
    .btn-block {
      display: block;
      width: 100%;
    }
    
    .option-card {
      padding: 20px;
      border: 2px solid #e5e7eb;
      border-radius: 10px;
      margin-bottom: 15px;
      cursor: pointer;
      transition: all 0.3s;
    }
    
    .option-card:hover {
      border-color: #3b82f6;
      background-color: #f0f9ff;
    }
    
    .option-card i {
      font-size: 24px;
      margin-bottom: 10px;
      color: #3b82f6;
    }
    
    .file-list {
      max-height: 300px;
      overflow-y: auto;
      border: 1px solid #e5e7eb;
      border-radius: 8px;
    }
    
    .file-item {
      padding: 12px 15px;
      border-bottom: 1px solid #e5e7eb;
      display: flex;
      align-items: center;
      gap: 12px;
      cursor: pointer;
    }
    
    .file-item:hover {
      background-color: #f9fafb;
    }
    
    .file-item:last-child {
      border-bottom: none;
    }
    
    .file-icon {
      font-size: 20px;
      color: #6b7280;
    }
    
    .file-info {
      flex: 1;
    }
    
    .file-name {
      font-weight: 500;
      color: #1f2937;
    }
    
    .file-size {
      font-size: 12px;
      color: #6b7280;
    }
  </style>
</head>
<body class="bg-gray-50 min-h-screen">
  <!-- Toast Container -->
  <div id="toastContainer"></div>
  
  <!-- Loading Overlay -->
  <div id="loadingOverlay" class="loading-overlay hidden">
    <div class="spinner"></div>
  </div>

  <!-- Camera Modal -->
  <div id="cameraModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="text-lg font-semibold text-gray-800">Take Photo</h2>
        <button onclick="closeCameraModal()" class="text-gray-400 hover:text-gray-600">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div id="cameraPreview" class="camera-preview">
          <!-- Camera preview will be inserted here -->
        </div>
        <div class="grid grid-cols-2 gap-3">
          <button onclick="capturePhoto()" class="btn btn-success">
            <i class="fas fa-camera"></i> Capture
          </button>
          <button onclick="switchCamera()" class="btn btn-secondary">
            <i class="fas fa-sync-alt"></i> Switch Camera
          </button>
        </div>
      </div>
    </div>
  </div>

  <!-- Document Upload Modal -->
  <div id="uploadModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="text-lg font-semibold text-gray-800">Upload Document</h2>
        <button onclick="closeUploadModal()" class="text-gray-400 hover:text-gray-600">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div class="space-y-3">
          <div class="option-card" onclick="openCameraForDocument()">
            <div class="text-center">
              <i class="fas fa-camera"></i>
              <h3 class="font-medium text-gray-800">Take Photo</h3>
              <p class="text-sm text-gray-600">Use camera to capture document</p>
            </div>
          </div>
          
          <div class="option-card" onclick="chooseFileFromGallery()">
            <div class="text-center">
              <i class="fas fa-image"></i>
              <h3 class="font-medium text-gray-800">Choose from Gallery</h3>
              <p class="text-sm text-gray-600">Select image from gallery</p>
            </div>
          </div>
          
          <div class="option-card" onclick="chooseFile()">
            <div class="text-center">
              <i class="fas fa-folder-open"></i>
              <h3 class="font-medium text-gray-800">Choose File</h3>
              <p class="text-sm text-gray-600">Select any file from device</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>

  <!-- File Browser Modal -->
  <div id="fileModal" class="modal">
    <div class="modal-content">
      <div class="modal-header">
        <h2 class="text-lg font-semibold text-gray-800">Select File</h2>
        <button onclick="closeFileModal()" class="text-gray-400 hover:text-gray-600">
          <i class="fas fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <div id="fileList" class="file-list">
          <!-- Files will be listed here -->
        </div>
        <button onclick="browseFiles()" class="btn btn-primary btn-block mt-4">
          <i class="fas fa-folder-plus"></i> Browse Files
        </button>
      </div>
    </div>
  </div>

  <!-- Header -->
  <header class="bg-white shadow">
    <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      <div class="flex justify-between items-center py-4">
        <div class="flex items-center">
          <a href="profile.html" class="mr-4">
            <i class="fas fa-arrow-left text-gray-600 hover:text-blue-600"></i>
          </a>
          <h1 class="text-xl font-bold text-gray-800">Student Scanning</h1>
        </div>
        
        <div class="flex items-center space-x-4">
          <span class="text-sm text-gray-600" id="currentExamIndicator"></span>
          
          <!-- Quick Actions -->
          <div class="flex space-x-2">
            <button onclick="openUploadModal()" class="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded-lg text-sm flex items-center">
              <i class="fas fa-upload mr-2"></i>Upload
            </button>
            <button onclick="takeStudentPhoto()" class="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded-lg text-sm flex items-center">
              <i class="fas fa-camera mr-2"></i>Photo
            </button>
          </div>
          
          <div class="relative">
            <button onclick="toggleMenu()" class="flex items-center space-x-2 focus:outline-none">
              <div class="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden">
                <i class="fas fa-user text-blue-600" id="headerProfileIcon"></i>
                <img id="headerProfileImage" src="" alt="Profile" class="w-full h-full object-cover hidden">
              </div>
              <span class="text-sm font-medium text-gray-700 hidden md:inline" id="headerName">Loading...</span>
              <i class="fas fa-chevron-down text-gray-400 text-xs"></i>
            </button>
            
            <div id="userMenu" class="hidden absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg py-1 z-10">
              <a href="profile.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                <i class="fas fa-user-circle mr-2"></i>My Profile
              </a>
              <a href="scan.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                <i class="fas fa-qrcode mr-2"></i>Scan Students
              </a>
              <a href="pair.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                <i class="fas fa-link mr-2"></i>Pair Booklets
              </a>
              <a href="end-exam.html" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                <i class="fas fa-sign-out-alt mr-2"></i>End Exam
              </a>
              <div class="border-t border-gray-100"></div>
              <button onclick="openUploadModal()" class="block w-full text-left px-4 py-2 text-sm text-blue-600 hover:bg-gray-100">
                <i class="fas fa-file-upload mr-2"></i>Upload Documents
              </button>
              <button onclick="checkDeviceInfo()" class="block w-full text-left px-4 py-2 text-sm text-purple-600 hover:bg-gray-100">
                <i class="fas fa-mobile-alt mr-2"></i>Device Info
              </button>
              <button onclick="logout()" class="block w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-gray-100">
                <i class="fas fa-sign-out-alt mr-2"></i>Logout
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </header>

  <!-- Main Content -->
  <main class="max-w-6xl mx-auto py-8 px-4">
    <!-- Exam Info Card -->
    <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white rounded-xl p-6 mb-6">
      <div class="flex flex-col md:flex-row justify-between items-start md:items-center">
        <div>
          <h2 class="text-xl font-bold" id="examCourseCode">Loading...</h2>
          <p class="text-blue-100 mt-1" id="examCourseTitle">Loading...</p>
          <div class="flex items-center space-x-4 mt-3">
            <span class="text-sm">
              <i class="fas fa-calendar-alt mr-1"></i>
              <span id="examDate">-</span>
            </span>
            <span class="text-sm">
              <i class="fas fa-clock mr-1"></i>
              <span id="examTime">-</span>
            </span>
            <span class="text-sm">
              <i class="fas fa-building mr-1"></i>
              <span id="examVenue">-</span>
            </span>
          </div>
        </div>
        <div class="mt-4 md:mt-0 text-center">
          <div class="text-2xl font-bold" id="attendanceCount">0</div>
          <div class="text-sm text-blue-200">Students Signed In</div>
        </div>
      </div>
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <!-- Left Column: Scanning Interface -->
      <div class="lg:col-span-2">
        <div class="bg-white rounded-lg shadow overflow-hidden">
          <div class="px-6 py-4 border-b">
            <h2 class="text-lg font-semibold text-gray-800">Scan Student Card</h2>
            <p class="text-sm text-gray-600">Use RFID scanner or manual input</p>
          </div>
          
          <div class="p-6">
            <!-- Camera Button -->
            <div class="text-center mb-6">
              <button onclick="openCameraModal()" class="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium inline-flex items-center">
                <i class="fas fa-camera mr-2"></i>
                Open Camera for Student Photo
              </button>
            </div>
            
            <!-- Scanning Area -->
            <div class="text-center mb-8">
              <div class="w-40 h-40 mx-auto mb-6 rounded-full border-4 border-dashed border-blue-400 flex items-center justify-center scan-animation">
                <i class="fas fa-rss text-blue-400 text-5xl"></i>
              </div>
              <p class="text-gray-600 mb-4">Ready to scan student cards...</p>
              
              <!-- Manual Input -->
              <div class="max-w-md mx-auto">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Or enter card number manually:
                </label>
                <div class="flex">
                  <input 
                    type="text" 
                    id="manualCardInput"
                    class="flex-1 border border-gray-300 rounded-l-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter card number (refId)"
                    autocomplete="off"
                  >
                  <button 
                    onclick="scanManualCard()"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-3 rounded-r-lg font-medium"
                  >
                    Scan
                  </button>
                </div>
                <p class="text-xs text-gray-500 mt-2">
                  Press Enter after typing or click Scan button
                </p>
              </div>
            </div>
            
            <!-- Recent Scans -->
            <div class="mt-8">
              <h3 class="font-medium text-gray-700 mb-4">Recent Scans</h3>
              <div id="recentScans" class="space-y-3 max-h-64 overflow-y-auto">
                
              </div>
            </div>
          </div>
        </div>
      </div>
      
      <!-- Right Column: Student Details -->
      <div>
        <div class="bg-white rounded-lg shadow overflow-hidden sticky top-6">
          <div class="px-6 py-4 border-b bg-green-50">
            <h2 class="text-lg font-semibold text-green-800">Student Details</h2>
            <p class="text-sm text-green-600">Scanned student information</p>
          </div>
          
          <div class="p-6">
            <div id="studentDetails" class="text-center py-8">
              <div class="w-20 h-20 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-4">
                <i class="fas fa-user text-gray-400 text-3xl"></i>
              </div>
              <p class="text-gray-500">Scan a student card to view details</p>
            </div>
            
            <!-- Student Photo Preview -->
            <div id="studentPhotoSection" class="hidden mb-6">
              <h4 class="font-medium text-gray-700 mb-3">Student Photo</h4>
              <div id="studentPhotoContainer" class="border-2 border-dashed border-gray-300 rounded-lg p-4 text-center">
                <img id="studentPhoto" src="" alt="Student Photo" class="w-32 h-32 rounded-lg mx-auto mb-3 hidden object-cover">
                <button onclick="takePhotoForStudent()" class="btn btn-primary">
                  <i class="fas fa-camera mr-2"></i>Take Student Photo
                </button>
              </div>
            </div>
            
            <!-- Actions -->
            <div id="studentActions" class="hidden mt-6 space-y-3">
              <button 
                onclick="recordTimeIn()"
                id="timeInBtn"
                class="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-medium flex items-center justify-center"
              >
                <i class="fas fa-sign-in-alt mr-2"></i>
                Record Time In
              </button>
              
              <button 
                onclick="viewStudentCourses()"
                class="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-medium flex items-center justify-center"
              >
                <i class="fas fa-book mr-2"></i>
                View Registered Courses
              </button>
              
              <button 
                onclick="attachStudentDocument()"
                class="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-3 rounded-lg font-medium flex items-center justify-center"
              >
                <i class="fas fa-paperclip mr-2"></i>
                Attach Document
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  </main>

  <script src="js/auth.js"></script>
  <script src="js/common.js"></script>
  
  <script>
    // Global variables
    let currentStudent = null;
    let currentInvigilator = null;
    let currentExam = null;
    let recentScans = [];
    let cameraStream = null;
    let currentCamera = 'back';
    let capturedPhotos = [];

    // Toast function
    function showToast(message, type = 'info') {
      const toastContainer = document.getElementById('toastContainer');
      const toast = document.createElement('div');
      toast.className = `toast toast-${type}`;
      toast.textContent = message;
      
      toastContainer.appendChild(toast);
      
      setTimeout(() => {
        toast.remove();
      }, 3000);
    }
    
    // Toggle user menu
    function toggleMenu() {
      document.getElementById('userMenu').classList.toggle('hidden');
    }
    
    // Modal Functions
    function openCameraModal() {
      document.getElementById('cameraModal').style.display = 'block';
      startCamera();
    }
    
    function closeCameraModal() {
      document.getElementById('cameraModal').style.display = 'none';
      stopCamera();
    }
    
    function openUploadModal() {
      document.getElementById('uploadModal').style.display = 'block';
    }
    
    function closeUploadModal() {
      document.getElementById('uploadModal').style.display = 'none';
    }
    
    function openFileModal() {
      document.getElementById('fileModal').style.display = 'block';
      listFiles();
    }
    
    function closeFileModal() {
      document.getElementById('fileModal').style.display = 'none';
    }
    
    // Camera Functions for Voltbuilder
    function startCamera() {
      // Check if we're on a mobile device with camera plugin
      if (typeof Camera !== 'undefined') {
        // Camera will be opened via plugin when capture is clicked
        return;
      }
      
      // Fallback for web
      if (navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
        const constraints = {
          video: {
            facingMode: currentCamera,
            width: { ideal: 1280 },
            height: { ideal: 720 }
          }
        };
        
        navigator.mediaDevices.getUserMedia(constraints)
          .then(function(stream) {
            cameraStream = stream;
            const preview = document.getElementById('cameraPreview');
            preview.innerHTML = '<video autoplay playsinline></video>';
            const video = preview.querySelector('video');
            video.srcObject = stream;
            video.play();
          })
          .catch(function(error) {
            console.error('Camera error:', error);
            showToast('Camera error: ' + error.message, 'error');
          });
      } else {
        showToast('Camera not available on this device', 'error');
      }
    }
    
    function stopCamera() {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        cameraStream = null;
      }
    }
    
    function switchCamera() {
      currentCamera = currentCamera === 'back' ? 'front' : 'back';
      stopCamera();
      startCamera();
    }
    
    function capturePhoto() {
      if (typeof Camera !== 'undefined') {
        // Use Cordova camera plugin
        const options = {
          quality: 80,
          destinationType: Camera.DestinationType.DATA_URL,
          sourceType: Camera.PictureSourceType.CAMERA,
          encodingType: Camera.EncodingType.JPEG,
          correctOrientation: true,
          saveToPhotoAlbum: false,
          cameraDirection: currentCamera === 'front' ? Camera.Direction.FRONT : Camera.Direction.BACK
        };
        
        navigator.camera.getPicture(onCameraSuccess, onCameraError, options);
      } else {
        // Web fallback
        const preview = document.getElementById('cameraPreview');
        const video = preview.querySelector('video');
        const canvas = document.createElement('canvas');
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        canvas.getContext('2d').drawImage(video, 0, 0);
        
        const imageData = canvas.toDataURL('image/jpeg');
        onCameraSuccess(imageData);
      }
    }
    
    function onCameraSuccess(imageData) {
      showToast('Photo captured successfully', 'success');
      
      // Store the photo
      capturedPhotos.push({
        data: imageData,
        timestamp: new Date().toISOString(),
        studentId: currentStudent ? currentStudent.uid : null
      });
      
      // If there's a current student, display the photo
      if (currentStudent) {
        displayStudentPhoto(imageData);
        saveStudentPhoto(imageData);
      }
      
      closeCameraModal();
    }
    
    function onCameraError(message) {
      console.error('Camera failed: ' + message);
      showToast('Camera failed: ' + message, 'error');
    }
    
    // File Functions for Voltbuilder
    function chooseFileFromGallery() {
      if (typeof Camera !== 'undefined') {
        const options = {
          quality: 80,
          destinationType: Camera.DestinationType.DATA_URL,
          sourceType: Camera.PictureSourceType.PHOTOLIBRARY,
          encodingType: Camera.EncodingType.JPEG,
          correctOrientation: true
        };
        
        navigator.camera.getPicture(function(imageData) {
          showToast('Image selected from gallery', 'success');
          processSelectedFile(imageData, 'image/jpeg');
        }, onCameraError, options);
      } else {
        // Web fallback
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.onchange = function(e) {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
              processSelectedFile(e.target.result, file.type);
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
      }
    }
    
    function chooseFile() {
      // Use file chooser plugin if available
      if (typeof cordova !== 'undefined' && cordova.plugins && cordova.plugins.fileChooser) {
        cordova.plugins.fileChooser.open({}, 
          function(uri) {
            showToast('File selected: ' + uri, 'success');
            openFile(uri);
          },
          function(error) {
            console.error('File chooser error:', error);
            showToast('Error choosing file: ' + error, 'error');
          }
        );
      } else {
        // Web fallback
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = '.pdf,.doc,.docx,.jpg,.jpeg,.png,.txt';
        input.onchange = function(e) {
          const file = e.target.files[0];
          if (file) {
            const reader = new FileReader();
            reader.onload = function(e) {
              processSelectedFile(e.target.result, file.type, file.name);
            };
            reader.readAsDataURL(file);
          }
        };
        input.click();
      }
    }
    
    function processSelectedFile(data, type, name = 'file') {
      // Process the selected file
      console.log('File selected:', { type, name, size: data.length });
      
      // For now, just show a success message
      showToast(`File selected: ${name}`, 'success');
      closeUploadModal();
      
      // Here you would typically upload to Firebase or save locally
    }
    
    function openCameraForDocument() {
      closeUploadModal();
      openCameraModal();
    }
    
    function browseFiles() {
      // This would open native file browser
      chooseFile();
    }
    
    function listFiles() {
      const fileList = document.getElementById('fileList');
      fileList.innerHTML = '<div class="p-4 text-center text-gray-500">Loading files...</div>';
      
      // For demo purposes, show some sample files
      setTimeout(() => {
        const files = [
          { name: 'exam_rules.pdf', size: '2.4 MB', type: 'pdf' },
          { name: 'student_list.xlsx', size: '1.8 MB', type: 'excel' },
          { name: 'attendance_sheet.docx', size: '1.2 MB', type: 'word' },
          { name: 'exam_venue.jpg', size: '3.5 MB', type: 'image' }
        ];
        
        fileList.innerHTML = '';
        files.forEach(file => {
          const fileItem = document.createElement('div');
          fileItem.className = 'file-item';
          fileItem.innerHTML = `
            <i class="fas fa-file-${file.type} file-icon"></i>
            <div class="file-info">
              <div class="file-name">${file.name}</div>
              <div class="file-size">${file.size}</div>
            </div>
          `;
          fileItem.onclick = () => {
            showToast(`Selected: ${file.name}`, 'success');
            closeFileModal();
          };
          fileList.appendChild(fileItem);
        });
      }, 1000);
    }
    
    function openFile(fileUri) {
      // Use file opener plugin if available
      if (typeof cordova !== 'undefined' && cordova.plugins.fileOpener2) {
        cordova.plugins.fileOpener2.open(
          fileUri,
          null,
          function() {
            showToast('File opened successfully', 'success');
          },
          function(error) {
            console.error('Error opening file:', error);
            showToast('Error opening file', 'error');
          }
        );
      } else {
        showToast('File selected: ' + fileUri, 'info');
      }
    }
    
    // Student Photo Functions
    function takePhotoForStudent() {
      if (!currentStudent) {
        showToast('No student selected', 'error');
        return;
      }
      openCameraModal();
    }
    
    function displayStudentPhoto(imageData) {
      const photoContainer = document.getElementById('studentPhotoContainer');
      const photo = document.getElementById('studentPhoto');
      
      // Check if imageData is Data URL or file path
      let src = imageData;
      if (!imageData.startsWith('data:')) {
        src = 'data:image/jpeg;base64,' + imageData;
      }
      
      photo.src = src;
      photo.classList.remove('hidden');
      
      // Hide the take photo button
      const button = photoContainer.querySelector('button');
      if (button) button.classList.add('hidden');
      
      // Show the photo section if hidden
      document.getElementById('studentPhotoSection').classList.remove('hidden');
    }
    
    function saveStudentPhoto(imageData) {
      if (!currentStudent || !currentExam) {
        showToast('No student or exam selected', 'error');
        return;
      }
      
      // Save to Firebase
      const photoData = {
        studentId: currentStudent.uid,
        studentName: currentStudent.fullname,
        registrationNumber: currentStudent.registrationNumber,
        examCode: currentExam.courseCode,
        timestamp: new Date().toISOString(),
        invigilatorId: currentInvigilator.uid,
        invigilatorName: currentInvigilator.fullname
      };
      
      // Convert imageData if it's a Data URL
      if (imageData.startsWith('data:')) {
        // Extract base64 data
        const base64Data = imageData.split(',')[1];
        photoData.photo = base64Data;
      } else {
        photoData.photo = imageData;
      }
      
      // Save to Firebase
      const photoRef = db.ref(`student_photos/${currentExam.courseCode}_${new Date().toISOString().split('T')[0]}`).push();
      photoRef.set(photoData)
        .then(() => {
          showToast('Student photo saved to database', 'success');
        })
        .catch(error => {
          console.error('Error saving photo:', error);
          showToast('Error saving photo: ' + error.message, 'error');
        });
    }
    
    function attachStudentDocument() {
      if (!currentStudent) {
        showToast('No student selected', 'error');
        return;
      }
      openUploadModal();
    }
    
    function checkDeviceInfo() {
      if (typeof device !== 'undefined') {
        let info = `Platform: ${device.platform}\n`;
        info += `Version: ${device.version}\n`;
        info += `Model: ${device.model}\n`;
        info += `Cordova: ${device.cordova}`;
        
        showToast(info, 'info');
      } else {
        showToast('Not running in Cordova/Voltbuilder environment', 'info');
      }
    }
    
    // Initialize RFID scanner simulation
    function initRFIDScanner() {
      let cardNumber = '';
      let lastKeyTime = Date.now();
      
      document.addEventListener('keydown', function(event) {
        if (document.activeElement.id === 'manualCardInput') {
          return;
        }
        
        const now = Date.now();
        if (now - lastKeyTime > 500) {
          cardNumber = '';
        }
        
        lastKeyTime = now;
        
        if (event.key === 'Enter') {
          event.preventDefault();
          if (cardNumber.length > 0) {
            processCardScan(cardNumber);
            cardNumber = '';
          }
        } else if (event.key.length === 1 && /^[a-zA-Z0-9]$/.test(event.key)) {
          cardNumber += event.key;
        }
      });
    }
    
    // Process card scan
    async function processCardScan(cardNumber) {
      const loadingOverlay = document.getElementById('loadingOverlay');
      loadingOverlay.classList.remove('hidden');
      
      try {
        console.log('Processing card scan:', cardNumber);
        const student = await getStudentByCardNumber(cardNumber);
        
        if (!student) {
          showToast('Student not found with this card number', 'error');
          loadingOverlay.classList.add('hidden');
          return;
        }
        
        currentStudent = student;
        displayStudentDetails(student);
        
        // Show photo section
        document.getElementById('studentPhotoSection').classList.remove('hidden');
        
        // Check registration
        const studentCourses = await getStudentCourses(student.uid);
        const isRegistered = checkExamRegistration(studentCourses, currentExam);
        
        if (!isRegistered) {
          showToast('Student is not registered for this exam', 'warning');
        } else {
          showToast(`Student found: ${student.fullname}. Registered for exam.`, 'success');
        }
        
        addRecentScan(student, isRegistered);
        
      } catch (error) {
        console.error('Error processing card scan:', error);
        showToast('Error processing scan: ' + error.message, 'error');
      } finally {
        loadingOverlay.classList.add('hidden');
      }
    }
    
    // Display student details
    function displayStudentDetails(student) {
      const studentDetails = document.getElementById('studentDetails');
      const studentActions = document.getElementById('studentActions');
      
      studentDetails.innerHTML = `
        <div class="text-left">
          <div class="flex items-center mb-4">
            <div class="w-16 h-16 rounded-full bg-blue-100 flex items-center justify-center overflow-hidden mr-4">
              ${student.profilePic ? 
                `<img src="${student.profilePic}" alt="${student.fullname}" class="w-full h-full object-cover">` :
                `<i class="fas fa-user text-blue-600 text-2xl"></i>`
              }
            </div>
            <div>
              <h3 class="font-bold text-gray-800 text-lg">${student.fullname}</h3>
              <p class="text-gray-600">${student.registrationNumber}</p>
            </div>
          </div>
          
          <div class="space-y-2">
            <div class="flex justify-between">
              <span class="text-gray-600">Level:</span>
              <span class="font-medium">${student.level} Level</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Faculty:</span>
              <span class="font-medium">${student.faculty || 'N/A'}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Department:</span>
              <span class="font-medium">${student.department || 'N/A'}</span>
            </div>
            <div class="flex justify-between">
              <span class="text-gray-600">Card Number:</span>
              <span class="font-mono font-medium">${student.refId}</span>
            </div>
          </div>
        </div>
      `;
      
      studentActions.classList.remove('hidden');
    }
    
    // Record time in
    async function recordTimeIn() {
      if (!currentStudent) {
        showToast('No student selected', 'error');
        return;
      }
      
      try {
        const loadingOverlay = document.getElementById('loadingOverlay');
        loadingOverlay.classList.remove('hidden');
        
        const attendance = await createAttendanceRecord(currentStudent, 'timein', currentInvigilator);
        updateAttendanceCount();
        showToast(`Time in recorded for ${currentStudent.fullname}`, 'success');
        updateRecentScanStatus(currentStudent.uid, 'signed-in');
        
        loadingOverlay.classList.add('hidden');
      } catch (error) {
        console.error('Error recording time in:', error);
        showToast('Error recording time in: ' + error.message, 'error');
        loadingOverlay.classList.add('hidden');
      }
    }
    
    // View student courses
    async function viewStudentCourses() {
      if (!currentStudent) {
        showToast('No student selected', 'error');
        return;
      }
      
      try {
        const courses = await getStudentCourses(currentStudent.uid);
        
        if (courses.length === 0) {
          showToast('Student has no registered courses', 'info');
          return;
        }
        
        let coursesHTML = '<div class="space-y-2">';
        courses.forEach(course => {
          const isCurrentExam = currentExam && 
            course.courseCode === currentExam.courseCode &&
            course.academicYear === currentExam.academicYear &&
            course.semester === currentExam.semester;
          
          coursesHTML += `
            <div class="p-3 rounded-lg ${isCurrentExam ? 'bg-green-50 border border-green-200' : 'bg-gray-50'}">
              <div class="flex justify-between items-start">
                <div>
                  <p class="font-medium ${isCurrentExam ? 'text-green-800' : 'text-gray-800'}">
                    ${course.courseCode}
                  </p>
                  <p class="text-sm text-gray-600">${course.courseTitle}</p>
                  <p class="text-xs text-gray-500 mt-1">
                    ${course.academicYear} • ${course.semester}
                  </p>
                </div>
                ${isCurrentExam ? 
                  '<span class="px-2 py-1 text-xs bg-green-100 text-green-800 rounded">Current</span>' : 
                  ''
                }
              </div>
            </div>
          `;
        });
        coursesHTML += '</div>';
        
        const studentDetails = document.getElementById('studentDetails');
        studentDetails.innerHTML += `
          <div class="mt-6 pt-6 border-t">
            <h4 class="font-medium text-gray-700 mb-3">Registered Courses</h4>
            ${coursesHTML}
          </div>
        `;
        
      } catch (error) {
        console.error('Error viewing student courses:', error);
        showToast('Error loading courses: ' + error.message, 'error');
      }
    }
    
    // Add recent scan
    function addRecentScan(student, isRegistered) {
      const scan = {
        id: student.uid,
        name: student.fullname,
        regNumber: student.registrationNumber,
        cardNumber: student.refId,
        time: new Date().toLocaleTimeString(),
        isRegistered: isRegistered,
        status: 'scanned',
        timestamp: Date.now()
      };
      
      recentScans.unshift(scan);
      if (recentScans.length > 10) recentScans.pop();
      
      updateRecentScansDisplay();
    }
    
    // Update recent scan status
    function updateRecentScanStatus(studentId, status) {
      const scan = recentScans.find(s => s.id === studentId);
      if (scan) {
        scan.status = status;
        updateRecentScansDisplay();
      }
    }
    
    // Update recent scans display
    function updateRecentScansDisplay() {
      const recentScansContainer = document.getElementById('recentScans');
      
      if (recentScans.length === 0) {
        recentScansContainer.innerHTML = `
          <div class="text-center py-4 text-gray-500">
            <p>No recent scans</p>
          </div>
        `;
        return;
      }
      
      let html = '';
      recentScans.forEach(scan => {
        const statusColor = scan.status === 'signed-in' ? 'bg-green-100 text-green-800' :
                           'bg-blue-100 text-blue-800';
        
        html += `
          <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div class="flex-1 min-w-0">
              <div class="flex justify-between items-start">
                <div>
                  <p class="font-medium text-gray-800 truncate">${scan.name}</p>
                  <p class="text-xs text-gray-500">${scan.regNumber}</p>
                </div>
                <span class="ml-2 px-2 py-1 text-xs rounded-full ${statusColor}">
                  ${scan.status === 'signed-in' ? 'Signed In' : 'Scanned'}
                </span>
              </div>
              <div class="flex items-center mt-1">
                <span class="text-xs text-gray-500 mr-3">
                  <i class="fas fa-id-card mr-1"></i>${scan.cardNumber}
                </span>
                <span class="text-xs text-gray-500">
                  <i class="fas fa-clock mr-1"></i>${scan.time}
                </span>
              </div>
              ${scan.isRegistered === false ? 
                '<span class="inline-block mt-1 text-xs text-red-600 bg-red-50 px-2 py-0.5 rounded">Not registered</span>' : 
                ''
              }
              ${scan.isRegistered === true ? 
                '<span class="inline-block mt-1 text-xs text-green-600 bg-green-50 px-2 py-0.5 rounded">Registered</span>' : 
                ''
              }
            </div>
          </div>
        `;
      });
      
      recentScansContainer.innerHTML = html;
    }
    
    // Update attendance count
    async function updateAttendanceCount() {
      try {
        if (!currentExam) return;
        
        const courseCodeClean = currentExam.courseCode.replace(/\s+/g, '_').toLowerCase();
        const attendanceNode = `${courseCodeClean}_attendances`;
        
        const attendanceRef = db.ref(attendanceNode);
        const snapshot = await attendanceRef.get();
        
        let count = 0;
        if (snapshot.exists()) {
          snapshot.forEach(() => count++);
        }
        
        document.getElementById('attendanceCount').textContent = count;
      } catch (error) {
        console.error('Error updating attendance count:', error);
      }
    }
    
    // Manual card input
    function scanManualCard() {
      const cardInput = document.getElementById('manualCardInput');
      const cardNumber = cardInput.value.trim();
      
      if (!cardNumber) {
        showToast('Please enter a card number', 'error');
        return;
      }
      
      processCardScan(cardNumber);
      cardInput.value = '';
      cardInput.focus();
    }
    
    // Initialize page
    document.addEventListener('DOMContentLoaded', async function() {
      const loadingOverlay = document.getElementById('loadingOverlay');
      loadingOverlay.classList.remove('hidden');
      
      try {
        console.log('Starting page initialization...');
        
        await waitForAuth();
        const session = checkSession();
        
        if (!session.valid) {
          showToast(session.reason || 'Session expired. Please login again.', 'error');
          setTimeout(() => {
            window.location.href = '../index.html';
          }, 2000);
          return;
        }
        
        const accessCheck = await checkInvigilatorAccess();
        if (!accessCheck.success) {
          showToast('Access denied: ' + accessCheck.error, 'error');
          setTimeout(() => {
            window.location.href = '../index.html';
          }, 2000);
          return;
        }
        
        currentInvigilator = accessCheck.user;
        currentExam = session.currentExam;
        
        if (!currentExam) {
          showToast('No exam selected. Redirecting to profile...', 'error');
          setTimeout(() => {
            window.location.href = 'profile.html';
          }, 2000);
          return;
        }
        
        console.log('User authenticated:', currentInvigilator.fullname, 'Role:', currentInvigilator.role);
        
        // Update UI
        document.getElementById('headerName').textContent = currentInvigilator.fullname;
        document.getElementById('currentExamIndicator').textContent = `Current: ${currentExam.courseCode}`;
        document.getElementById('examCourseCode').textContent = currentExam.courseCode;
        document.getElementById('examCourseTitle').textContent = currentExam.courseTitle;
        document.getElementById('examDate').textContent = currentExam.date;
        document.getElementById('examTime').textContent = currentExam.time;
        document.getElementById('examVenue').textContent = currentExam.venue || 'Not specified';
        
        initRFIDScanner();
        await updateAttendanceCount();
        
        document.getElementById('manualCardInput').addEventListener('keypress', function(e) {
          if (e.key === 'Enter') scanManualCard();
        });
        
        loadingOverlay.classList.add('hidden');
        
      } catch (error) {
        console.error('Error initializing scan page:', error);
        showToast('Error loading page: ' + error.message, 'error');
        loadingOverlay.classList.add('hidden');
        
        setTimeout(() => {
          window.location.href = '../index.html';
        }, 3000);
      }
    });
  </script>
</body>
</html>