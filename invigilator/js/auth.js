// auth.js - FIXED VERSION

// Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyBhmXylNGMwFKxiJXu3ZUVFSOxh7WaVCgk",
  authDomain: "examadminsystem.firebaseapp.com",
  databaseURL: "https://examadminsystem-default-rtdb.firebaseio.com",
  projectId: "examadminsystem",
  storageBucket: "examadminsystem.firebasestorage.app",
  messagingSenderId: "1064149434712",
  appId: "1:1064149434712:web:1dcf154d976c17d61d252d"
};

// Initialize Firebase if not already initialized
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

const auth = firebase.auth();
const db = firebase.database();

// Authentication state management
let currentUser = null;
let userData = null;

// Authentication Verification - SIMPLIFIED VERSION
async function verifyUserAuthentication() {
  try {
    console.log('Verifying user authentication...');
    
    // Check if user is logged in with Firebase Auth
    const user = auth.currentUser;
    if (!user) {
      console.log('No user found in auth.currentUser');
      throw new Error('User not authenticated. Please log in again.');
    }
    
    console.log('Firebase user found:', user.uid);
    currentUser = user;
    
    // Verify user exists in database
    const userRef = db.ref("users/" + user.uid);
    const snapshot = await userRef.get();
    
    if (!snapshot.exists()) {
      console.log('User not found in database:', user.uid);
      throw new Error('User record not found in system.');
    }
    
    const userData = snapshot.val();
    console.log('User data loaded:', userData);
    
    // Check if account is active
    if (userData.isActive === false) {
      throw new Error('Account is disabled. Contact administrator.');
    }
    
    // Check if user has appropriate role
    const allowedRoles = ['lecturer', 'staff', 'invigilator'];
    if (!allowedRoles.includes(userData.role)) {
      throw new Error('Access denied. Only staff and lecturers can access this portal.');
    }
    
    // Store user data globally
    window.currentUser = user;
    window.userData = { ...userData, uid: user.uid };
    
    return window.userData;
    
  } catch (error) {
    console.error('Authentication verification failed:', error);
    
    // Clear any invalid session
    sessionStorage.clear();
    if (auth.currentUser) {
      await auth.signOut();
    }
    
    throw error;
  }
}

// Session Management
function checkSession() {
  try {
    console.log('Checking session...');
    
    // Check if user is authenticated with Firebase
    const user = auth.currentUser;
    if (!user) {
      console.log('No authenticated user');
      return { 
        valid: false, 
        reason: 'No user logged in',
        redirect: true 
      };
    }
    
    // Check if we have user data in memory
    if (!window.userData) {
      console.log('User data not loaded, will verify...');
      return { 
        valid: false, 
        reason: 'User data not loaded',
        redirect: false,
        userUID: user.uid 
      };
    }
    
    // Get current exam from session storage
    const examData = sessionStorage.getItem('currentExam');
    let currentExam = null;
    
    if (examData) {
      try {
        currentExam = JSON.parse(examData);
        console.log('Current exam found:', currentExam.courseCode);
      } catch (e) {
        console.error('Error parsing exam data:', e);
        sessionStorage.removeItem('currentExam');
      }
    }
    
    console.log('Session check passed');
    return { 
      valid: true, 
      userUID: user.uid,
      currentExam: currentExam,
      userData: window.userData
    };
    
  } catch (error) {
    console.error('Error checking session:', error);
    return { 
      valid: false, 
      reason: 'Error checking session: ' + error.message,
      redirect: true 
    };
  }
}

// Toast notification
function showToast(message, type = 'info') {
  console.log(`Toast [${type}]: ${message}`);
  
  // Check if toast container exists
  let toastContainer = document.getElementById('toastContainer');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'toastContainer';
    toastContainer.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      z-index: 9999;
      max-width: 400px;
    `;
    document.body.appendChild(toastContainer);
  }
  
  // Remove existing toasts
  const existingToasts = toastContainer.querySelectorAll('.toast');
  existingToasts.forEach(toast => {
    if (toast.parentNode) {
      toast.parentNode.removeChild(toast);
    }
  });
  
  // Create new toast
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.style.cssText = `
    background: ${type === 'success' ? '#10b981' : 
                 type === 'error' ? '#ef4444' : 
                 type === 'warning' ? '#f59e0b' : '#3b82f6'};
    color: white;
    padding: 12px 16px;
    border-radius: 8px;
    margin-bottom: 10px;
    animation: slideIn 0.3s ease;
    display: flex;
    align-items: center;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
  `;
  
  const icon = type === 'success' ? 'check-circle' :
               type === 'error' ? 'exclamation-circle' :
               type === 'warning' ? 'exclamation-triangle' : 'info-circle';
  
  toast.innerHTML = `
    <i class="fas fa-${icon} mr-2"></i>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);
  
  // Remove toast after 5 seconds
  setTimeout(() => {
    if (toast.parentNode) {
      toast.style.opacity = '0';
      toast.style.transform = 'translateX(100%)';
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }
  }, 5000);
}

// Logout function
async function logoutUser() {
  try {
    console.log('Logging out...');
    
    // Sign out from Firebase
    await auth.signOut();
    
    // Clear all storage
    sessionStorage.clear();
    localStorage.clear();
    
    // Clear global variables
    window.currentUser = null;
    window.userData = null;
    
    console.log('Logout successful');
    showToast('Logged out successfully', 'success');
    
    // Redirect to login page
    setTimeout(() => {
      window.location.href = '../index.html';
    }, 1000);
    
  } catch (error) {
    console.error('Logout error:', error);
    showToast('Error during logout: ' + error.message, 'error');
  }
}

// Wait for auth to be ready
async function waitForAuth() {
  console.log('Waiting for auth...');
  return new Promise((resolve, reject) => {
    const unsubscribe = auth.onAuthStateChanged(async (user) => {
      unsubscribe();
      
      if (user) {
        console.log('Auth ready, user found:', user.uid);
        try {
          // Verify the user
          const verifiedUser = await verifyUserAuthentication();
          resolve(verifiedUser);
        } catch (error) {
          reject(error);
        }
      } else {
        console.log('Auth ready, no user found');
        resolve(null);
      }
    });
    
    // Timeout after 10 seconds
    setTimeout(() => {
      unsubscribe();
      reject(new Error('Authentication timeout'));
    }, 10000);
  });
}

// Check if user has access to invigilator pages
async function checkInvigilatorAccess() {
  try {
    console.log('Checking invigilator access...');
    
    // First check session
    const session = checkSession();
    if (!session.valid) {
      if (session.redirect) {
        throw new Error('Session invalid, redirecting...');
      }
      // Try to verify authentication
      await verifyUserAuthentication();
    }
    
    // Get verified user data
    const user = window.userData || await verifyUserAuthentication();
    
    if (!user) {
      throw new Error('No user data available');
    }
    
    console.log('Invigilator access granted for:', user.fullname);
    return { success: true, user: user };
    
  } catch (error) {
    console.error('Invigilator access check failed:', error);
    return { 
      success: false, 
      error: error.message,
      redirect: true 
    };
  }
}

// Initialize auth state listener
auth.onAuthStateChanged(async (user) => {
  console.log('Auth state changed:', user ? 'User logged in' : 'User logged out');
  
  if (!user) {
    // User signed out - clear everything
    sessionStorage.clear();
    window.currentUser = null;
    window.userData = null;
    
    // If we're on an invigilator page, redirect to login
    if (window.location.pathname.includes('/invigilator/')) {
      console.log('Redirecting to login from invigilator page');
      setTimeout(() => {
        if (!auth.currentUser) {
          window.location.href = '../index.html';
        }
      }, 1000);
    }
  } else {
    // User signed in - verify and load data
    try {
      console.log('User signed in, verifying...');
      await verifyUserAuthentication();
    } catch (error) {
      console.error('Failed to verify signed in user:', error);
    }
  }
});

// Get current exam from session
function getCurrentExam() {
  try {
    const examData = sessionStorage.getItem('currentExam');
    if (!examData) {
      console.log('No current exam in session');
      return null;
    }
    
    const exam = JSON.parse(examData);
    console.log('Current exam retrieved:', exam.courseCode);
    return exam;
    
  } catch (error) {
    console.error('Error getting current exam:', error);
    sessionStorage.removeItem('currentExam');
    return null;
  }
}

// Check if user is assigned to an exam today
async function checkTodaysAssignment() {
  try {
    const user = await verifyUserAuthentication();
    if (!user) return { hasExam: false, exams: [] };
    
    const today = new Date().toISOString().split('T')[0];
    console.log('Checking exams for date:', today);
    
    const examsRef = db.ref("exams");
    const snapshot = await examsRef.get();
    
    const assignedExams = [];
    
    if (snapshot.exists()) {
      snapshot.forEach(child => {
        const exam = child.val();
        exam.id = child.key;
        
        if (exam.date === today && exam.invigilators && Array.isArray(exam.invigilators)) {
          // Convert all IDs to strings for comparison
          const stringInvigilators = exam.invigilators.map(id => String(id));
          const stringUid = String(user.uid);
          
          if (stringInvigilators.includes(stringUid)) {
            console.log('Found assigned exam:', exam.courseCode);
            assignedExams.push(exam);
          }
        }
      });
    }
    
    return {
      hasExam: assignedExams.length > 0,
      exams: assignedExams,
      user: user
    };
    
  } catch (error) {
    console.error('Error checking today\'s assignment:', error);
    return { hasExam: false, exams: [], error: error.message };
  }
}

// Auto-login check on page load
document.addEventListener('DOMContentLoaded', async function() {
  console.log('Page loaded, checking authentication...');
  
  // Add CSS for toast if not present
  if (!document.querySelector('#toastStyles')) {
    const style = document.createElement('style');
    style.id = 'toastStyles';
    style.textContent = `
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
        display: flex;
        align-items: center;
        box-shadow: 0 8px 25px rgba(0,0,0,0.15);
        max-width: 400px;
      }
      
      .toast-error {
        background: linear-gradient(135deg, #ef4444, #dc2626);
      }
      
      .toast-success {
        background: linear-gradient(135deg, #10b981, #059669);
      }
      
      .toast-info {
        background: linear-gradient(135deg, #3b82f6, #1d4ed8);
      }
      
      .toast-warning {
        background: linear-gradient(135deg, #f59e0b, #d97706);
      }
    `;
    document.head.appendChild(style);
  }
  
  // If on invigilator page, check auth immediately
  if (window.location.pathname.includes('/invigilator/')) {
    try {
      console.log('On invigilator page, verifying access...');
      
      // Check if we have a current user
      if (!auth.currentUser) {
        console.log('No current user, checking session storage...');
        const storedUID = sessionStorage.getItem('userUID');
        
        if (!storedUID) {
          console.log('No stored UID, redirecting to login');
          showToast('Please log in to continue', 'error');
          setTimeout(() => {
            window.location.href = '../index.html';
          }, 1500);
          return;
        }
        
        // Try to wait for auth state
        await new Promise(resolve => {
          const unsubscribe = auth.onAuthStateChanged((user) => {
            unsubscribe();
            resolve();
          });
          
          // Timeout after 3 seconds
          setTimeout(() => {
            unsubscribe();
            resolve();
          }, 3000);
        });
      }
      
      // Now check access
      const accessCheck = await checkInvigilatorAccess();
      
      if (!accessCheck.success) {
        showToast(accessCheck.error || 'Access denied', 'error');
        
        if (accessCheck.redirect) {
          setTimeout(() => {
            window.location.href = '../index.html';
          }, 2000);
        }
        return;
      }
      
      console.log('Authentication successful, user:', accessCheck.user.fullname);
      
    } catch (error) {
      console.error('Auto-login check failed:', error);
      showToast('Authentication failed: ' + error.message, 'error');
      
      setTimeout(() => {
        window.location.href = '../index.html';
      }, 2000);
    }
  }
});
// Add this function to auth.js
async function getCurrentExamForUser(userUID) {
  try {
    const today = new Date().toISOString().split('T')[0];
    console.log('Checking exams for date:', today, 'UID:', userUID);
    
    const examsRef = db.ref("exams");
    const snapshot = await examsRef.get();
    
    const assignedExams = [];
    
    if (snapshot.exists()) {
      snapshot.forEach(child => {
        const exam = child.val();
        exam.id = child.key;
        
        if (exam.date === today && exam.invigilators && Array.isArray(exam.invigilators)) {
          // Convert all IDs to strings for comparison
          const stringInvigilators = exam.invigilators.map(id => String(id));
          const stringUid = String(userUID);
          
          if (stringInvigilators.includes(stringUid)) {
            console.log('Found assigned exam:', exam.courseCode);
            assignedExams.push(exam);
          }
        }
      });
    }
    
    // Store in sessionStorage
    if (assignedExams.length > 0) {
      sessionStorage.setItem('assignedExams', JSON.stringify(assignedExams));
      sessionStorage.setItem('todayDate', today);
      sessionStorage.setItem('currentExam', JSON.stringify(assignedExams[0]));
      
      console.log('Stored exams in session:', assignedExams.length);
    }
    
    return {
      hasExam: assignedExams.length > 0,
      exams: assignedExams
    };
    
  } catch (error) {
    console.error('Error getting current exam:', error);
    return { hasExam: false, exams: [], error: error.message };
  }
}

// Add this temporary debug function
async function debugExamDetection() {
  const today = new Date().toISOString().split('T')[0];
  console.log('=== DEBUG EXAM DETECTION ===');
  console.log('Today:', today);
  console.log('Current user UID:', currentUserUID);
  
  // Check Firebase directly
  const examsRef = firebase.database().ref('exams');
  const snapshot = await examsRef.get();
  
  if (snapshot.exists()) {
    console.log('Total exams in DB:', snapshot.numChildren());
    
    snapshot.forEach(child => {
      const exam = child.val();
      console.log('Exam found:', {
        id: child.key,
        courseCode: exam.courseCode,
        date: exam.date,
        invigilators: exam.invigilators,
        hasCurrentUser: exam.invigilators?.includes(currentUserUID) || false
      });
    });
  }
}

// Call it from console when debugging
// debugExamDetection()

// Make functions globally available
window.verifyUserAuthentication = verifyUserAuthentication;
window.checkSession = checkSession;
window.showToast = showToast;
window.logoutUser = logoutUser;
window.waitForAuth = waitForAuth;
window.checkInvigilatorAccess = checkInvigilatorAccess;
window.getCurrentExam = getCurrentExam;
window.checkTodaysAssignment = checkTodaysAssignment;