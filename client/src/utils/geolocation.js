// wraps the callback-based geolocation API in a promise so components
// can just await it instead of nesting callbacks
export function getCurrentLocation() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
      },
      (err) => {
        // most common case during testing - permission denied
        reject(new Error(err.message || 'Could not get your location'));
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  });
}