import React, { useState, useRef, useEffect, useCallback } from 'react'
import { Camera, RefreshCw, SwitchCamera, X, Check, AlertCircle } from 'lucide-react'

export default function CameraCaptureModal({ isOpen, onClose, onPhotoCaptured }) {
  const videoRef = useRef(null)
  const canvasRef = useRef(null)
  const streamRef = useRef(null)

  const [cameraActive, setCameraActive] = useState(false)
  const [capturedBlob, setCapturedBlob] = useState(null)
  const [capturedPreview, setCapturedPreview] = useState(null)
  const [error, setError] = useState(null)
  const [facingMode, setFacingMode] = useState('environment') // 'environment' (back) or 'user' (front)
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false)

  // Check if multiple camera devices exist
  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) return
    navigator.mediaDevices.enumerateDevices().then((devices) => {
      const videoDevices = devices.filter((d) => d.kind === 'videoinput')
      setHasMultipleCameras(videoDevices.length > 1)
    }).catch(() => {})
  }, [])

  // Start Camera Stream
  const startCamera = useCallback(async (facing = facingMode) => {
    setError(null)
    setCapturedBlob(null)
    if (capturedPreview) {
      URL.revokeObjectURL(capturedPreview)
      setCapturedPreview(null)
    }

    // Stop existing tracks if any
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }

    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Camera access is not supported by your current browser. Please try Chrome, Edge, or Firefox.')
      return
    }

    try {
      let stream = null
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facing },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
          audio: false,
        })
      } catch (err) {
        // Fallback to any default video device
        stream = await navigator.mediaDevices.getUserMedia({
          video: true,
          audio: false,
        })
      }

      streamRef.current = stream
      if (videoRef.current) {
        videoRef.current.srcObject = stream
        await videoRef.current.play()
      }
      setCameraActive(true)
    } catch (err) {
      console.error('Camera stream error:', err)
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setError('Camera permission was denied. Please allow camera permissions in your browser address bar and try again.')
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera device was detected on your computer or phone.')
      } else {
        setError(`Unable to start camera: ${err.message || 'Unknown error'}`)
      }
      setCameraActive(false)
    }
  }, [facingMode, capturedPreview])

  // Stop Camera Stream
  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop())
      streamRef.current = null
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null
    }
    setCameraActive(false)
  }, [])

  // Handle open / close lifecycle
  useEffect(() => {
    if (isOpen) {
      startCamera(facingMode)
    } else {
      stopCamera()
      if (capturedPreview) {
        URL.revokeObjectURL(capturedPreview)
        setCapturedPreview(null)
      }
      setCapturedBlob(null)
      setError(null)
    }
    return () => {
      stopCamera()
    }
  }, [isOpen])

  // Flip front / rear camera
  const toggleFacingMode = () => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment'
    setFacingMode(nextMode)
    startCamera(nextMode)
  }

  // Snap photo from the live video
  const capturePhoto = () => {
    const video = videoRef.current
    const canvas = canvasRef.current
    if (!video || !canvas) return

    const videoWidth = video.videoWidth || 1280
    const videoHeight = video.videoHeight || 720

    canvas.width = videoWidth
    canvas.height = videoHeight

    const ctx = canvas.getContext('2d')
    ctx.drawImage(video, 0, 0, videoWidth, videoHeight)

    canvas.toBlob((blob) => {
      if (!blob) return
      setCapturedBlob(blob)
      const previewUrl = URL.createObjectURL(blob)
      setCapturedPreview(previewUrl)
      if (videoRef.current) {
        videoRef.current.pause()
      }
    }, 'image/jpeg', 0.95)
  }

  // Retake photo
  const retakePhoto = () => {
    if (capturedPreview) {
      URL.revokeObjectURL(capturedPreview)
    }
    setCapturedBlob(null)
    setCapturedPreview(null)
    if (videoRef.current) {
      videoRef.current.play().catch(() => {})
    }
  }

  // Confirm and deliver photo
  const confirmPhoto = () => {
    if (!capturedBlob) return
    const filename = `label_capture_${Date.now()}.jpg`
    const file = new File([capturedBlob], filename, { type: 'image/jpeg' })
    stopCamera()
    onPhotoCaptured(file)
    onClose()
  }

  const handleClose = () => {
    stopCamera()
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
      {/* Hidden canvas for drawing snapshot */}
      <canvas ref={canvasRef} className="hidden" />

      <div className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 bg-slate-50">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-100 text-[#16a34a] flex items-center justify-center">
              <Camera size={18} strokeWidth={2.2} />
            </div>
            <div>
              <h3 className="font-bold text-slate-800 text-sm md:text-base leading-tight">
                Capture Label On-Spot
              </h3>
              <p className="text-xs text-gray-500">
                Align the food packaging label clearly within the viewfinder
              </p>
            </div>
          </div>
          
          <button
            type="button"
            onClick={handleClose}
            className="text-gray-400 hover:text-gray-600 hover:bg-gray-200/60 p-1.5 rounded-full transition-colors"
          >
            <X size={20} />
          </button>
        </div>

        {/* Viewfinder / Capture Content */}
        <div className="relative flex-1 bg-black flex items-center justify-center min-h-[340px] max-h-[520px] overflow-hidden">
          {error ? (
            <div className="p-6 text-center text-white max-w-md flex flex-col items-center">
              <div className="w-12 h-12 rounded-full bg-red-900/60 text-red-400 flex items-center justify-center mb-3">
                <AlertCircle size={26} />
              </div>
              <p className="text-sm font-medium mb-4 text-red-200 leading-relaxed">{error}</p>
              <button
                type="button"
                onClick={() => startCamera(facingMode)}
                className="bg-white hover:bg-gray-100 text-slate-800 font-semibold text-xs px-4 py-2 rounded-lg flex items-center gap-2 shadow"
              >
                <RefreshCw size={14} />
                <span>Retry Camera</span>
              </button>
            </div>
          ) : capturedPreview ? (
            /* Snapshot Review Screen */
            <div className="relative w-full h-full flex items-center justify-center bg-black">
              <img
                src={capturedPreview}
                alt="Captured food label"
                className="max-h-[500px] w-full object-contain"
              />
              <div className="absolute top-3 left-3 bg-black/60 backdrop-blur-md px-3 py-1 rounded-full text-xs text-white font-medium">
                Photo Captured — Review & Confirm
              </div>
            </div>
          ) : (
            /* Live Camera Stream with Frame Overlay */
            <div className="relative w-full h-full flex items-center justify-center">
              <video
                ref={videoRef}
                playsInline
                muted
                autoPlay
                className="w-full h-full max-h-[500px] object-contain"
              />

              {/* Viewfinder Target Guidelines */}
              <div className="absolute inset-8 md:inset-12 border-2 border-white/40 rounded-xl pointer-events-none flex flex-col justify-between p-3">
                {/* Top Corner Accents */}
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl -mt-1 -ml-1"></div>
                  <div className="w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr -mt-1 -mr-1"></div>
                </div>

                {/* Center Guideline Text */}
                <div className="text-center">
                  <span className="bg-black/60 backdrop-blur-sm text-emerald-300 text-xs px-3 py-1 rounded-full font-medium shadow">
                    Fit nutritional facts & label text in this frame
                  </span>
                </div>

                {/* Bottom Corner Accents */}
                <div className="flex justify-between">
                  <div className="w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl -mb-1 -ml-1"></div>
                  <div className="w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br -mb-1 -mr-1"></div>
                </div>
              </div>

              {/* Flip camera button if multiple cameras available */}
              {hasMultipleCameras && (
                <button
                  type="button"
                  onClick={toggleFacingMode}
                  title="Switch Camera (Front/Rear)"
                  className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2.5 rounded-full backdrop-blur-md transition-colors"
                >
                  <SwitchCamera size={18} />
                </button>
              )}
            </div>
          )}
        </div>

        {/* Footer Action Buttons */}
        <div className="px-5 py-4 bg-white border-t border-gray-100 flex items-center justify-between gap-4">
          {capturedPreview ? (
            /* Actions when photo is taken */
            <>
              <button
                type="button"
                onClick={retakePhoto}
                className="px-4 py-2.5 text-xs md:text-sm font-semibold text-slate-700 bg-gray-100 hover:bg-gray-200 rounded-lg flex items-center gap-2 transition-colors cursor-pointer"
              >
                <RefreshCw size={15} />
                <span>Retake Photo</span>
              </button>

              <button
                type="button"
                onClick={confirmPhoto}
                className="px-6 py-2.5 text-xs md:text-sm font-semibold text-white bg-[#186438] hover:bg-[#14532d] rounded-lg shadow-sm flex items-center gap-2 transition-colors cursor-pointer"
              >
                <Check size={16} strokeWidth={2.4} />
                <span>Use This Photo</span>
              </button>
            </>
          ) : (
            /* Actions when streaming live */
            <>
              <button
                type="button"
                onClick={handleClose}
                className="text-xs md:text-sm text-gray-500 hover:text-gray-700 font-medium px-3 py-2"
              >
                Cancel
              </button>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={capturePhoto}
                  disabled={!cameraActive || !!error}
                  className={`
                    flex items-center gap-2 px-6 py-2.5 rounded-full font-semibold text-xs md:text-sm text-white shadow-md
                    ${!cameraActive || error
                      ? 'bg-gray-300 cursor-not-allowed text-gray-500'
                      : 'bg-[#186438] hover:bg-[#14532d] active:scale-95 transition-all cursor-pointer'}
                  `}
                >
                  <span className="w-3.5 h-3.5 rounded-full bg-white animate-pulse"></span>
                  <span>Capture Photo</span>
                </button>
              </div>

              {hasMultipleCameras ? (
                <button
                  type="button"
                  onClick={toggleFacingMode}
                  className="text-xs text-slate-600 hover:text-emerald-700 font-medium flex items-center gap-1.5"
                >
                  <SwitchCamera size={14} />
                  <span>Switch</span>
                </button>
              ) : (
                <div className="w-12"></div>
              )}
            </>
          )}
        </div>

      </div>
    </div>
  )
}
