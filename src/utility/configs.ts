export  const video_config = {
      frameRate: 10,          // Keep this as minimum frame rate you want (10fps)
      width: {
          min: 320,             // Minimum width lowered from 480 to 320 (QVGA)
          ideal: 320,           // Also set ideal to minimum for strict low res
          max: 320              // Fix max to minimum to avoid higher res fallback
      },
      height: {
          min: 240,             // Minimum height lowered from 240 to 240 (QVGA)
          ideal: 240,
          max: 240
      },
      aspectRatio: 1.33333    // Keep aspect ratio same (4:3)
    };