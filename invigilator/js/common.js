// common.js - FIXED VERSION

console.log('common.js loaded');

// Load user profile data
async function loadUserProfile(uid) {
  try {
    console.log('Loading user profile for:', uid);
    
    const userRef = firebase.database().ref(`users/${uid}`);
    const snapshot = await userRef.get();
    
    if (!snapshot.exists()) {
      throw new Error('User not found in database');
    }
    
    const user = snapshot.val();
    console.log('User data loaded:', user);
    
    // Helper function to safely update elements
    function updateElement(id, text) {
      const element = document.getElementById(id);
      if (element) {
        element.textContent = text || 'Not set';
      } else {
        console.warn(`Element ${id} not found`);
      }
    }
    
    // Update profile elements
    const fullName = user.fullname || user.name || user.displayName || 'Not set';
    const email = user.email || 'Not set';
    const phone = user.phone || user.phoneNumber || 'Not set';
    const staffId = user.id || user.staffId || user.employeeId || 'Not set';
    const faculty = user.faculty || 'Not set';
    const department = user.department || 'Not set';
    const role = user.role || 'Staff';
    
    updateElement('profileFullName', fullName);
    updateElement('profileName', fullName);
    updateElement('profileEmail', email);
    updateElement('profilePhone', phone);
    updateElement('profileStaffId', staffId);
    updateElement('profileId', staffId);
    updateElement('profileFaculty', faculty);
    updateElement('profileDepartment', department);
    
    // Role display
    const roleDisplay = role === 'lecturer' ? 'Lecturer' : 
                       role === 'invigilator' ? 'Invigilator' : 'Staff';
    updateElement('profileRole', roleDisplay);
    updateElement('profileRoleDetail', roleDisplay);
    
    // Update header name
    updateElement('headerName', fullName);
    
    // Update profile picture
    const profilePicElement = document.getElementById('profilePic');
    const profilePicIcon = document.getElementById('profilePicIcon');
    const headerProfileImage = document.getElementById('headerProfileImage');
    const headerProfileIcon = document.getElementById('headerProfileIcon');
    
    const profilePic = user.profilePic || user.photoURL;
    if (profilePic) {
      if (profilePicElement) {
        profilePicElement.src = profilePic;
        profilePicElement.classList.remove('hidden');
      }
      if (profilePicIcon) profilePicIcon.classList.add('hidden');
      if (headerProfileImage) {
        headerProfileImage.src = profilePic;
        headerProfileImage.classList.remove('hidden');
      }
      if (headerProfileIcon) headerProfileIcon.classList.add('hidden');
    }
    
    // Format dates
    if (user.createdAt) {
      try {
        const createdDate = new Date(user.createdAt);
        if (!isNaN(createdDate.getTime())) {
          updateElement('profileCreatedAt', createdDate.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric'
          }));
        }
      } catch (e) {
        console.warn('Error parsing created date:', e);
      }
    }
    
    if (user.lastLogin) {
      try {
        const lastLoginDate = new Date(user.lastLogin);
        if (!isNaN(lastLoginDate.getTime())) {
          updateElement('profileLastLogin', lastLoginDate.toLocaleString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          }));
        }
      } catch (e) {
        console.warn('Error parsing last login date:', e);
      }
    }
    
    // Update last login time
    try {
      await firebase.database().ref(`users/${uid}`).update({
        lastLogin: Date.now()
      });
    } catch (updateError) {
      console.warn('Could not update last login:', updateError);
    }
    
    return user;
    
  } catch (error) {
    console.error('Error loading user profile:', error);
    throw error;
  }
}

// Format date and time
function formatDateTime(timestamp) {
  try {
    const date = new Date(timestamp);
    if (isNaN(date.getTime())) {
      return 'Invalid date';
    }
    return date.toLocaleString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Date format error';
  }
}

// Get student by card_number (refId)
async function getStudentByCardNumber(cardNumber) {
  try {
    console.log('Searching for student with card number:', cardNumber);
    
    if (!cardNumber || cardNumber.trim() === '') {
      throw new Error('Card number is required');
    }
    
    const usersRef = firebase.database().ref("users");
    const snapshot = await usersRef.get();
    
    let student = null;
    snapshot.forEach(child => {
      const user = child.val();
      if (user.role === "student" && user.refId === cardNumber) {
        console.log('Found student:', user.fullname);
        student = { ...user, uid: child.key };
      }
    });
    
    if (!student) {
      console.log('No student found with card number:', cardNumber);
    }
    
    return student;
    
  } catch (error) {
    console.error('Error getting student by card number:', error);
    return null;
  }
}

// Get student by ID
async function getStudentById(studentId) {
  try {
    console.log('Getting student by ID:', studentId);
    
    if (!studentId) {
      throw new Error('Student ID is required');
    }
    
    const studentRef = firebase.database().ref(`users/${studentId}`);
    const snapshot = await studentRef.get();
    
    if (snapshot.exists()) {
      const student = { ...snapshot.val(), uid: studentId };
      console.log('Student found:', student.fullname);
      return student;
    }
    
    console.log('No student found with ID:', studentId);
    return null;
    
  } catch (error) {
    console.error('Error getting student by ID:', error);
    return null;
  }
}

// Get student's registered courses
async function getStudentCourses(studentId) {
  try {
    console.log('Getting courses for student:', studentId);
    
    const coursesRef = firebase.database().ref(`student_courses/${studentId}`);
    const snapshot = await coursesRef.get();
    
    const courses = [];
    if (snapshot.exists()) {
      snapshot.forEach(child => {
        const courseData = child.val();
        courses.push({
          courseCode: courseData.courseCode || courseData.code,
          courseTitle: courseData.courseTitle || courseData.title,
          academicYear: courseData.academicYear || courseData.year,
          semester: courseData.semester,
          status: courseData.status || 'registered',
          ...courseData
        });
      });
    }
    
    console.log(`Found ${courses.length} courses for student ${studentId}`);
    return courses;
    
  } catch (error) {
    console.error('Error getting student courses:', error);
    return [];
  }
}

// Check if student is registered for today's exam
function checkExamRegistration(studentCourses, currentExam) {
  if (!currentExam) {
    console.log('No current exam provided');
    return false;
  }
  
  console.log('Checking exam registration:', {
    currentExam: {
      code: currentExam.courseCode,
      year: currentExam.academicYear,
      semester: currentExam.semester
    },
    studentCoursesCount: studentCourses.length
  });
  
  // Check if any of the student's courses match the current exam
  const isRegistered = studentCourses.some(course => {
    // Check course code match
    const courseCodeMatch = course.courseCode === currentExam.courseCode;
    
    // Check academic year (if available in exam data)
    const yearMatch = !currentExam.academicYear || 
                     !course.academicYear || 
                     course.academicYear === currentExam.academicYear;
    
    // Check semester (if available in exam data)
    const semesterMatch = !currentExam.semester || 
                         !course.semester || 
                         course.semester.toLowerCase() === currentExam.semester.toLowerCase();
    
    const isRegistered = courseCodeMatch && yearMatch && semesterMatch;
    
    if (isRegistered) {
      console.log(`Student registered for course: ${course.courseCode}`);
    }
    
    return isRegistered;
  });
  
  console.log('Registration check result:', isRegistered);
  return isRegistered;
}

// Create attendance record - SIMPLIFIED VERSION
async function createAttendanceRecord(student, attendanceType = 'timein', invigilator) {
  try {
    console.log('Creating attendance record...', {
      student: student?.fullname,
      type: attendanceType,
      invigilator: invigilator?.fullname
    });
    
    // Get current exam
    const currentExam = getCurrentExam();
    if (!currentExam) {
      throw new Error('No exam selected. Please select an exam first.');
    }
    
    // Generate timestamp and ID
    const timestamp = Date.now();
    const attendanceId = `ATT_${timestamp}_${student.uid}`;
    
    // Create attendance node name
    const courseCodeClean = (currentExam.courseCode || 'unknown')
      .replace(/\s+/g, '_')
      .toLowerCase();
    const attendanceNode = `${courseCodeClean}_attendances`;
    
    // Build attendance data
    const attendanceData = {
      id: attendanceId,
      studentId: student.uid,
      studentName: student.fullname || '',
      studentRegNumber: student.registrationNumber || '',
      studentLevel: student.level || '',
      cardNumber: student.refId || '',
      
      courseCode: currentExam.courseCode || '',
      courseTitle: currentExam.courseTitle || '',
      examId: currentExam.id || '',
      
      attendanceType: attendanceType,
      timestamp: timestamp,
      formattedTime: formatDateTime(timestamp),
      
      invigilatorId: invigilator.uid,
      invigilatorName: invigilator.fullname || invigilator.name || '',
      
      faculty: currentExam.faculty || student.faculty || '',
      department: currentExam.department || student.department || '',
      venue: currentExam.venue || '',
      
      academicYear: currentExam.academicYear || '2024-2025',
      semester: currentExam.semester || 'first',
      
      status: 'recorded',
      created_at: timestamp,
      updated_at: timestamp
    };
    
    console.log('Saving attendance record:', attendanceData);
    
    // Save to Firebase
    await firebase.database().ref(`${attendanceNode}/${attendanceId}`).set(attendanceData);
    
    // Also save under student_attendances
    await firebase.database().ref(`student_attendances/${student.uid}/${attendanceId}`).set({
      courseCode: attendanceData.courseCode,
      attendanceType: attendanceType,
      timestamp: timestamp,
      examId: currentExam.id || '',
      invigilatorName: attendanceData.invigilatorName,
      academicYear: attendanceData.academicYear,
      semester: attendanceData.semester
    });
    
    console.log('Attendance record created successfully');
    return attendanceData;
    
  } catch (error) {
    console.error('Error creating attendance record:', error);
    throw error;
  }
}

// Make functions globally available
window.loadUserProfile = loadUserProfile;
window.formatDateTime = formatDateTime;
window.getStudentByCardNumber = getStudentByCardNumber;
window.getStudentById = getStudentById;
window.getStudentCourses = getStudentCourses;
window.checkExamRegistration = checkExamRegistration;
window.createAttendanceRecord = createAttendanceRecord;