// DOM Elements
const loginContainer = document.getElementById('login-container');
const mainContainer = document.getElementById('main-container');
const passwordInput = document.getElementById('password');
const openCameraBtn = document.getElementById('openCameraBtn');
const cameraVideo = document.getElementById('camera');
const canvas = document.getElementById('canvas');
const resultDiv = document.getElementById('result');
const dialog = document.getElementById('custom-dialog');
const dialogTitle = document.getElementById('dialog-title');
const dialogMessage = document.getElementById('dialog-message');

// Constants
const PASSWORD = '2025';

// Initialize the application
function init() {
    // Check if user is already logged in
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        loginContainer.classList.add('hidden');
        mainContainer.classList.remove('hidden');
    }
    
    // Add event listeners
    passwordInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter') {
            checkPassword();
        }
    });
    
    openCameraBtn.addEventListener('click', startCamera);
}

// Check password and login
function checkPassword() {
    if (passwordInput.value === PASSWORD) {
        sessionStorage.setItem('isLoggedIn', 'true');
        loginContainer.classList.add('hidden');
        mainContainer.classList.remove('hidden');
        showDialog('مرحباً بك', 'تم تسجيل الدخول بنجاح!');
    } else {
        showDialog('خطأ', 'كلمة المرور غير صحيحة');
        passwordInput.value = '';
    }
}

// Start camera
async function startCamera() {
    try {
        // First, check camera permissions
        const permissionResult = await navigator.permissions.query({ name: 'camera' });
        
        if (permissionResult.state === 'denied') {
            showDialog('خطأ في الإذن', 'تم رفض إذن الكاميرا. يرجى السماح باستخدام الكاميرا من إعدادات المتصفح.');
            return;
        }
        
        // Request camera access
        const constraints = {
            video: { 
                facingMode: 'environment',
                width: { ideal: 1280 },
                height: { ideal: 720 }
            }
        };
        
        const stream = await navigator.mediaDevices.getUserMedia(constraints);
        
        // Check if we got video tracks
        const videoTracks = stream.getVideoTracks();
        if (videoTracks.length === 0) {
            throw new Error('لا توجد كاميرا متاحة');
        }
        
        // Set up video element
        cameraVideo.srcObject = stream;
        cameraVideo.onloadedmetadata = () => {
            cameraVideo.play();
            cameraVideo.classList.remove('hidden');
            
            // Update UI
            openCameraBtn.textContent = 'تحليل الصورة';
            openCameraBtn.removeEventListener('click', startCamera);
            openCameraBtn.addEventListener('click', captureAndAnalyze);
            
            // Show success message
            showDialog('تم بنجاح', 'تم تشغيل الكاميرا بنجاح. ضع صورة اللعبة أمام الكاميرا واضغط على زر "تحليل الصورة"');
        };
        
    } catch (err) {
        console.error('Error accessing camera:', err);
        let errorMessage = 'تعذر الوصول إلى الكاميرا. ';
        
        // More specific error messages
        if (err.name === 'NotAllowedError') {
            errorMessage += 'تم رفض الإذن. يرجى السماح باستخدام الكاميرا.';
        } else if (err.name === 'NotFoundError') {
            errorMessage += 'لم يتم العثور على كاميرا متصلة.';
        } else if (err.name === 'NotReadableError') {
            errorMessage += 'تعذر قراءة بيانات الكاميرا. قد تكون قيد الاستخدام من قبل تطبيق آخر.';
        } else {
            errorMessage += err.message;
        }
        
        showDialog('خطأ', errorMessage);
    }
}

// Capture and analyze the image
function captureAndAnalyze() {
    // Set canvas dimensions to match video
    canvas.width = cameraVideo.videoWidth;
    canvas.height = cameraVideo.videoHeight;
    
    // Draw video frame to canvas
    const context = canvas.getContext('2d');
    context.drawImage(cameraVideo, 0, 0, canvas.width, canvas.height);
    
    // Show the captured image
    canvas.classList.remove('hidden');
    
    // Simulate analysis (in a real app, you would send the image to a backend for processing)
    setTimeout(() => {
        analyzeImage(canvas);
    }, 1000);
}

// Analyze the captured image
function analyzeImage(canvas) {
    // In a real application, you would send the image to a backend for analysis
    // For this example, we'll simulate an analysis result
    
    // Get image data
    const context = canvas.getContext('2d');
    const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
    
    // Simulate analysis (this is just a placeholder)
    const isMinesGame = Math.random() > 0.5;
    
    if (isMinesGame) {
        const safeSpots = Math.floor(Math.random() * 5) + 1; // Random number between 1-5
        const mines = 3; // Assuming 3 mines in the game
        
        resultDiv.innerHTML = `
            <h3>نتيجة التحليل:</h3>
            <p>تم التعرف على صورة لعبة MINES</p>
            <p>المواقع الآمنة: ${safeSpots}</p>
            <p>عدد الألغام: ${mines}</p>
            <p>نصيحة: ${getRandomAdvice()}</p>
        `;
        
        showDialog('تم التحليل', 'تم تحليل الصورة بنجاح! راجع النتائج أدناه.');
    } else {
        resultDiv.innerHTML = `
            <h3>تحذير</h3>
            <p>لا يمكن التعرف على صورة لعبة MINES. يرجى التأكد من أن الصورة واضحة وتحتوي على لوحة اللعبة.</p>
        `;
        
        showDialog('تحذير', 'لم يتم التعرف على صورة اللعبة. يرجى المحاولة مرة أخرى.');
    }
    
    // Stop the camera after analysis
    stopCamera();
}

// Stop the camera
function stopCamera() {
    const stream = cameraVideo.srcObject;
    if (stream) {
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        cameraVideo.srcObject = null;
    }
    
    cameraVideo.classList.add('hidden');
    openCameraBtn.textContent = 'فتح الكاميرا مرة أخرى';
    openCameraBtn.removeEventListener('click', captureAndAnalyze);
    openCameraBtn.addEventListener('click', startCamera);
}

// Show custom dialog
function showDialog(title, message) {
    dialogTitle.textContent = title;
    dialogMessage.textContent = message;
    dialog.classList.remove('hidden');
}

// Close dialog
function closeDialog() {
    dialog.classList.add('hidden');
}

// Helper function to get random advice
function getRandomAdvice() {
    const advices = [
        'حاول اختيار المربعات في الزوايا أولاً',
        'استخدم العلم لوضع علامة على الألغام المشتبه بها',
        'انتبه للأرقام فهي تشير إلى عدد الألغام المجاورة',
        'ابدأ من المناطق المفتوحة للعثور على مساحة آمنة',
        'استخدم المنطق بدلاً من التخمين العشوائي'
    ];
    return advices[Math.floor(Math.random() * advices.length)];
}

// Initialize the app when the page loads
window.addEventListener('DOMContentLoaded', init);
