// sw.js - Enhanced Service Worker for Student Scanning System
const CACHE_NAME = 'exam-system-offline-v2';
const OFFLINE_URL = 'offline.html';
const CACHE_PATTERNS = {
  STATIC: 'static-',
  API: 'api-',
  ASSETS: 'assets-'
};

// Critical assets to cache immediately
const CRITICAL_ASSETS = [
  '/',
  'index.html',
  'offline.html',
  'invigilator/profile.html',
  'invigilator/pair.html',
  'invigilator/scan.html',
  'invigilator/end-exam.html',
  'manifest.json'
];

// External resources to cache
const EXTERNAL_RESOURCES = [
  'https://cdn.tailwindcss.com',
  'https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css',
  'https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap'
];

// Install
self.addEventListener('install', (event) => {
  console.log('[Service Worker] Installing...');
  
  event.waitUntil(
    Promise.all([
      // Cache critical assets
      caches.open(CACHE_NAME + CACHE_PATTERNS.STATIC).then((cache) => {
        console.log('[Service Worker] Caching critical assets');
        return cache.addAll(CRITICAL_ASSETS);
      }),
      
      // Cache external resources
      caches.open(CACHE_NAME + CACHE_PATTERNS.ASSETS).then((cache) => {
        console.log('[Service Worker] Caching external resources');
        return cache.addAll(EXTERNAL_RESOURCES);
      }),
      
      // Skip waiting to activate immediately
      self.skipWaiting()
    ]).catch((error) => {
      console.error('[Service Worker] Install failed:', error);
    })
  );
});

// Activate
self.addEventListener('activate', (event) => {
  console.log('[Service Worker] Activating...');
  
  event.waitUntil(
    Promise.all([
      // Clean up old caches
      caches.keys().then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            // Delete caches that aren't current
            if (cacheName.startsWith('exam-system-offline-') && 
                cacheName !== CACHE_NAME + CACHE_PATTERNS.STATIC &&
                cacheName !== CACHE_NAME + CACHE_PATTERNS.API &&
                cacheName !== CACHE_NAME + CACHE_PATTERNS.ASSETS) {
              console.log('[Service Worker] Deleting old cache:', cacheName);
              return caches.delete(cacheName);
            }
          })
        );
      }),
      
      // Claim clients immediately
      self.clients.claim()
    ])
  );
});

// Fetch with enhanced strategies
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // Skip Firebase realtime database and auth requests
  if (url.hostname.includes('firebaseio.com') || 
      url.hostname.includes('firestore.googleapis.com') ||
      url.hostname.includes('identitytoolkit.googleapis.com')) {
    return;
  }
  
  // Skip API calls to our server (we'll handle them differently)
  if (url.pathname.includes('/api/')) {
    handleApiRequest(event);
    return;
  }
  
  // Handle different types of requests
  if (event.request.method === 'GET') {
    // For HTML pages, use network-first strategy
    if (event.request.headers.get('accept').includes('text/html')) {
      handleHtmlRequest(event);
    }
    // For CSS and JS, use cache-first strategy
    else if (url.pathname.endsWith('.css') || 
             url.pathname.endsWith('.js') ||
             url.pathname.endsWith('.json')) {
      handleAssetRequest(event);
    }
    // For images, use cache-first with network fallback
    else if (url.pathname.match(/\.(jpg|jpeg|png|gif|svg|webp)$/i)) {
      handleImageRequest(event);
    }
    // For everything else, try cache first
    else {
      handleDefaultRequest(event);
    }
  }
});

// Handle HTML requests (Network first, fallback to cache)
async function handleHtmlRequest(event) {
  try {
    // Try network first
    const networkResponse = await fetch(event.request);
    
    // Cache the updated page
    const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.STATIC);
    cache.put(event.request, networkResponse.clone());
    
    return networkResponse;
  } catch (error) {
    console.log('[Service Worker] Network failed, serving from cache:', event.request.url);
    
    // Try to serve from cache
    const cachedResponse = await caches.match(event.request);
    if (cachedResponse) {
      return cachedResponse;
    }
    
    // If not in cache, serve offline page
    return caches.match(OFFLINE_URL);
  }
}

// Handle asset requests (Cache first, fallback to network)
async function handleAssetRequest(event) {
  const cachedResponse = await caches.match(event.request);
  
  if (cachedResponse) {
    // Update cache in background
    event.waitUntil(
      updateCache(event.request).catch(() => {
        // Silently fail - we already have cached version
      })
    );
    return cachedResponse;
  }
  
  // If not in cache, fetch from network
  return fetch(event.request).then((response) => {
    // Cache the response
    const cacheCopy = response.clone();
    caches.open(CACHE_NAME + CACHE_PATTERNS.ASSETS)
      .then((cache) => cache.put(event.request, cacheCopy));
    
    return response;
  }).catch(() => {
    // If fetch fails and we're requesting a script/style, return empty response
    if (event.request.url.endsWith('.css')) {
      return new Response('/* Offline */', {
        headers: { 'Content-Type': 'text/css' }
      });
    }
    if (event.request.url.endsWith('.js')) {
      return new Response('// Offline', {
        headers: { 'Content-Type': 'application/javascript' }
      });
    }
  });
}

// Handle image requests (Cache first, with expiration)
async function handleImageRequest(event) {
  const cachedResponse = await caches.match(event.request);
  
  if (cachedResponse) {
    // Check if cache is fresh (1 week)
    const cachedDate = new Date(cachedResponse.headers.get('date'));
    const now = new Date();
    const oneWeekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    
    if (cachedDate > oneWeekAgo) {
      return cachedResponse;
    }
  }
  
  // Fetch fresh image
  return fetch(event.request).then((response) => {
    // Don't cache if not successful
    if (!response.ok) {
      return response;
    }
    
    // Cache with timestamp
    const cacheCopy = response.clone();
    caches.open(CACHE_NAME + CACHE_PATTERNS.ASSETS)
      .then((cache) => cache.put(event.request, cacheCopy));
    
    return response;
  }).catch(() => {
    // Return cached version even if stale
    return cachedResponse || new Response('', { status: 404 });
  });
}

// Handle API requests (Network only, cache for offline)
async function handleApiRequest(event) {
  // For API requests, we'll try to fetch from network
  // and cache successful responses for offline reading
  
  try {
    const response = await fetch(event.request);
    
    // Cache successful GET requests
    if (response.ok && event.request.method === 'GET') {
      const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.API);
      cache.put(event.request, response.clone());
    }
    
    return response;
  } catch (error) {
    console.log('[Service Worker] API request failed, trying cache:', error);
    
    // For GET requests, try to return cached data
    if (event.request.method === 'GET') {
      const cachedResponse = await caches.match(event.request);
      if (cachedResponse) {
        // Add header to indicate this is cached data
        const headers = new Headers(cachedResponse.headers);
        headers.set('X-Offline-Cache', 'true');
        
        return new Response(cachedResponse.body, {
          status: cachedResponse.status,
          statusText: cachedResponse.statusText,
          headers: headers
        });
      }
    }
    
    // If no cache, return error
    return new Response(
      JSON.stringify({ 
        error: 'Network error', 
        offline: true,
        message: 'Cannot reach server. Please check your connection.' 
      }),
      {
        status: 503,
        headers: { 'Content-Type': 'application/json' }
      }
    );
  }
}

// Handle default requests
async function handleDefaultRequest(event) {
  const cachedResponse = await caches.match(event.request);
  
  if (cachedResponse) {
    return cachedResponse;
  }
  
  return fetch(event.request).catch(() => {
    return new Response('', { status: 404 });
  });
}

// Background sync for student data
self.addEventListener('sync', (event) => {
  console.log('[Service Worker] Background sync:', event.tag);
  
  if (event.tag === 'sync-student-data') {
    event.waitUntil(syncStudentData());
  } else if (event.tag === 'sync-attendance') {
    event.waitUntil(syncAttendance());
  } else if (event.tag === 'sync-photos') {
    event.waitUntil(syncPhotos());
  }
});

// Background sync for student data
async function syncStudentData() {
  try {
    // Get offline student data from IndexedDB/localStorage
    const offlineData = await getOfflineData();
    
    if (offlineData && offlineData.length > 0) {
      console.log('[Service Worker] Syncing', offlineData.length, 'student records');
      
      // Send to server
      const response = await fetch('/api/sync/students', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(offlineData)
      });
      
      if (response.ok) {
        console.log('[Service Worker] Student data synced successfully');
        // Clear offline data after successful sync
        await clearOfflineData();
        
        // Notify clients
        const clients = await self.clients.matchAll();
        clients.forEach(client => {
          client.postMessage({
            type: 'SYNC_COMPLETE',
            data: 'Student data synced'
          });
        });
      }
    }
  } catch (error) {
    console.error('[Service Worker] Sync failed:', error);
  }
}

// Background sync for attendance
async function syncAttendance() {
  try {
    const pendingAttendance = await getPendingAttendance();
    
    if (pendingAttendance && pendingAttendance.length > 0) {
      console.log('[Service Worker] Syncing', pendingAttendance.length, 'attendance records');
      
      const response = await fetch('/api/sync/attendance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(pendingAttendance)
      });
      
      if (response.ok) {
        console.log('[Service Worker] Attendance synced successfully');
        await clearPendingAttendance();
      }
    }
  } catch (error) {
    console.error('[Service Worker] Attendance sync failed:', error);
  }
}

// Background sync for photos
async function syncPhotos() {
  try {
    const pendingPhotos = await getPendingPhotos();
    
    if (pendingPhotos && pendingPhotos.length > 0) {
      console.log('[Service Worker] Syncing', pendingPhotos.length, 'photos');
      
      // Sync photos one by one
      for (const photo of pendingPhotos) {
        const formData = new FormData();
        formData.append('studentId', photo.studentId);
        formData.append('photo', photo.photo);
        formData.append('timestamp', photo.timestamp);
        
        const response = await fetch('/api/sync/photos', {
          method: 'POST',
          body: formData
        });
        
        if (response.ok) {
          await markPhotoAsSynced(photo.id);
        }
      }
      
      console.log('[Service Worker] Photos synced successfully');
    }
  } catch (error) {
    console.error('[Service Worker] Photo sync failed:', error);
  }
}

// Periodic cache cleanup
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'cleanup-cache') {
    event.waitUntil(cleanupOldCache());
  }
});

// Clean up old cache entries
async function cleanupOldCache() {
  const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.API);
  const requests = await cache.keys();
  
  const now = Date.now();
  const oneDayAgo = now - (24 * 60 * 60 * 1000);
  
  for (const request of requests) {
    const response = await cache.match(request);
    if (response) {
      const dateHeader = response.headers.get('date');
      if (dateHeader) {
        const responseDate = new Date(dateHeader).getTime();
        if (responseDate < oneDayAgo) {
          await cache.delete(request);
        }
      }
    }
  }
}

// Helper functions for offline data management
async function getOfflineData() {
  // This would interact with IndexedDB or localStorage
  // For now, return empty array
  return [];
}

async function clearOfflineData() {
  // Clear offline data
}

async function getPendingAttendance() {
  // Get pending attendance from storage
  return [];
}

async function clearPendingAttendance() {
  // Clear pending attendance
}

async function getPendingPhotos() {
  // Get pending photos from storage
  return [];
}

async function markPhotoAsSynced(photoId) {
  // Mark photo as synced
}

// Update cache in background
async function updateCache(request) {
  const response = await fetch(request);
  if (response.ok) {
    const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.ASSETS);
    await cache.put(request, response.clone());
  }
  return response;
}

// Push notifications
self.addEventListener('push', (event) => {
  if (event.data) {
    const data = event.data.json();
    
    const options = {
      body: data.body || 'New notification',
      icon: data.icon || '/icon-192.png',
      badge: '/badge-72.png',
      tag: data.tag || 'exam-notification',
      data: data.data || {},
      actions: data.actions || []
    };
    
    event.waitUntil(
      self.registration.showNotification(data.title || 'Exam System', options)
    );
  }
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  
  const urlToOpen = event.notification.data.url || '/';
  
  event.waitUntil(
    self.clients.matchAll({
      type: 'window',
      includeUncontrolled: true
    }).then((clientList) => {
      // Check if there's already a window/tab open
      for (const client of clientList) {
        if (client.url === urlToOpen && 'focus' in client) {
          return client.focus();
        }
      }
      
      // If no window/tab is open, open a new one
      if (self.clients.openWindow) {
        return self.clients.openWindow(urlToOpen);
      }
    })
  );
});

// Message handler for communication with pages
self.addEventListener('message', (event) => {
  console.log('[Service Worker] Message received:', event.data);
  
  if (event.data.type === 'CACHE_STUDENT_DATA') {
    // Store student data for offline use
    cacheStudentData(event.data.payload);
  } else if (event.data.type === 'TRIGGER_SYNC') {
    // Trigger background sync
    self.registration.sync.register(event.data.tag || 'sync-student-data');
  } else if (event.data.type === 'UPDATE_CACHE') {
    // Update specific cache
    updateSpecificCache(event.data.url);
  }
});

async function cacheStudentData(data) {
  const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.API);
  const url = `/api/students/${data.studentId}`;
  const response = new Response(JSON.stringify(data), {
    headers: {
      'Content-Type': 'application/json',
      'Date': new Date().toUTCString()
    }
  });
  
  await cache.put(new Request(url), response);
}

async function updateSpecificCache(url) {
  try {
    const response = await fetch(url);
    if (response.ok) {
      const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.ASSETS);
      await cache.put(url, response.clone());
    }
  } catch (error) {
    console.error('[Service Worker] Failed to update cache:', error);
  }
}

// Cache warming for frequently accessed pages
async function warmCache() {
  const urlsToWarm = [
    '/invigilator/scan.html',
    '/invigilator/profile.html',
    'https://cdn.tailwindcss.com'
  ];
  
  const cache = await caches.open(CACHE_NAME + CACHE_PATTERNS.STATIC);
  
  for (const url of urlsToWarm) {
    try {
      await cache.add(url);
    } catch (error) {
      console.log('[Service Worker] Failed to warm cache for:', url);
    }
  }
}

// Initialize on load
self.addEventListener('load', () => {
  // Warm cache after installation
  warmCache().catch(console.error);
});