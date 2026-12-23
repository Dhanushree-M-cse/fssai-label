import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { UploadCloud, X, Image as ImageIcon, Sparkles, Camera } from 'lucide-react'
import { getSampleImageUrl } from '../services/api'
import CameraCaptureModal from './CameraCaptureModal'

export default function ImageUpload({ onImageSelected, disabled }) {
  const [preview, setPreview] = useState(null)
  const [fileName, setFileName] = useState('')
  const [fileSize, setFileSize] = useState('')
  const [loadingSample, setLoadingSample] = useState(false)
  const [isCameraOpen, setIsCameraOpen] = useState(false)

  const onDrop = useCallback((accepted) => {
    if (!accepted.length) return
    const f = accepted[0]
    setFileName(f.name)
    setFileSize((f.size / (1024 * 1024)).toFixed(2) + ' MB')
    const url = URL.createObjectURL(f)
    setPreview(url)
    onImageSelected(f)
  }, [onImageSelected])

  const { getRootProps, getInputProps, isDragActive, open } = useDropzone({
    onDrop,
    accept: {
      'image/png': ['.png'],
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/webp': ['.webp'],
    },
    maxSize: 16 * 1024 * 1024,
    multiple: false,
    noClick: !!preview, // If preview is showing, click doesn't re-trigger browse unless clicked on Browse button
    disabled,
  })

  const handleRemove = (e) => {
    e.stopPropagation()
    setPreview(null)
    setFileName('')
    setFileSize('')
    onImageSelected(null)
  }

  const handlePhotoCaptured = (file) => {
    setFileName(file.name)
    setFileSize((file.size / (1024 * 1024)).toFixed(2) + ' MB')
    const url = URL.createObjectURL(file)
    setPreview(url)
    onImageSelected(file)
  }

  const handleLoadSample = async (e) => {
    e.stopPropagation()
    setLoadingSample(true)
    try {
      const resp = await fetch(getSampleImageUrl())
      if (!resp.ok) {
        const errText = resp.status === 404 || resp.status === 405
          ? 'Backend API is not connected. Deploy the Flask backend and set VITE_API_URL in your Vercel project settings, then redeploy.'
          : `Failed to load sample image (HTTP ${resp.status}).`
        throw new Error(errText)
      }
      const contentType = resp.headers.get('content-type') || ''
      if (!contentType.startsWith('image/')) {
        throw new Error('Backend API did not return an image. Check VITE_API_URL in your Vercel project settings.')
      }
      const blob = await resp.blob()
      const sampleFile = new File([blob], 'potato_chips_goodbite.png', { type: contentType || 'image/png' })
      setFileName('potato_chips_goodbite.png')
      setFileSize((sampleFile.size / (1024 * 1024)).toFixed(2) + ' MB')
      const url = URL.createObjectURL(sampleFile)
      setPreview(url)
      onImageSelected(sampleFile)
    } catch (err) {
      console.error('Failed to load sample label:', err)
      alert(err.message || 'Failed to load sample label.')
    } finally {
      setLoadingSample(false)
    }
  }

  return (
    <div className="w-full max-w-4xl mx-auto">
      {/* Outer Card Container matching Screenshot 1 */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 md:p-8">
        
        {/* Inner Light Green Upload Area with Dashed Green Border */}
        <div
          {...getRootProps()}
          className={`
            relative bg-[#f2faf5] border-2 border-dashed border-[#22c55e] rounded-xl
            transition-all duration-200 cursor-pointer text-center
            ${preview ? 'p-4' : 'py-12 md:py-16 px-6'}
            ${isDragActive ? 'bg-emerald-100/70 border-emerald-600 scale-[0.99]' : 'hover:bg-[#ebf8f0]'}
            ${disabled ? 'opacity-60 cursor-not-allowed' : ''}
          `}
        >
          <input {...getInputProps()} />

          {!preview ? (
            <div className="flex flex-col items-center justify-center">
              {/* Green Cloud Upload Icon matching Screenshot 1 */}
              <div className="w-14 h-14 md:w-16 md:h-16 rounded-full flex items-center justify-center text-[#16a34a] mb-3">
                <UploadCloud size={52} strokeWidth={1.8} />
              </div>

              {/* Headings matching Screenshot 1 */}
              <h3 className="text-slate-800 font-bold text-base md:text-lg tracking-tight mb-1">
                {isDragActive ? 'Drop the food label image here...' : 'Drag and drop your food label image here'}
              </h3>

              <p className="text-gray-500 text-xs md:text-sm mb-5 font-normal">
                Supported formats: PNG, JPG, JPEG, WEBP (Max 16 MB)
              </p>

              {/* Action Buttons: Browse Files & Open Camera */}
              <div className="flex items-center gap-3 flex-wrap justify-center">
                <button
                  type="button"
                  onClick={open}
                  disabled={disabled}
                  className="bg-white hover:bg-emerald-50 text-[#16a34a] border border-[#16a34a] font-medium text-xs md:text-sm px-5 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer flex items-center gap-2"
                >
                  <UploadCloud size={16} />
                  <span>Browse Files</span>
                </button>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsCameraOpen(true)
                  }}
                  disabled={disabled}
                  className="bg-[#186438] hover:bg-[#14532d] text-white font-medium text-xs md:text-sm px-5 py-2.5 rounded-lg transition-colors shadow-sm cursor-pointer flex items-center gap-2"
                >
                  <Camera size={16} />
                  <span>Open Camera (Capture On-Spot)</span>
                </button>
              </div>

              {/* Sample Label Quick Loader */}
              <div className="mt-4 pt-3 border-t border-emerald-200/60 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleLoadSample}
                  disabled={disabled || loadingSample}
                  className="text-xs text-[#16a34a] hover:text-[#14532d] hover:underline font-semibold flex items-center gap-1.5 transition-colors"
                >
                  <Sparkles size={13} />
                  {loadingSample ? 'Loading Potato Chips sample...' : 'Load Sample: Potato Chips (GoodBite Classic)'}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center">
              <div className="relative max-h-80 rounded-lg overflow-hidden border border-emerald-300 bg-white shadow-sm">
                <img
                  src={preview}
                  alt="Food label preview"
                  className="max-h-80 w-auto object-contain"
                />
                <button
                  type="button"
                  onClick={handleRemove}
                  className="absolute top-2 right-2 bg-red-600/90 hover:bg-red-700 text-white p-1.5 rounded-full shadow transition-colors cursor-pointer"
                  title="Remove image"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-3">
                <div className="flex items-center gap-1.5 bg-white border border-emerald-300 px-3 py-1 rounded-full text-xs text-slate-700 font-medium">
                  <ImageIcon size={13} className="text-[#16a34a]" />
                  <span>{fileName}</span>
                  <span className="text-gray-400">({fileSize})</span>
                </div>

                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsCameraOpen(true)
                  }}
                  className="text-xs text-[#16a34a] hover:text-[#14532d] font-semibold flex items-center gap-1 transition-colors"
                >
                  <Camera size={13} />
                  <span>Retake with Camera</span>
                </button>

                <button
                  type="button"
                  onClick={handleRemove}
                  className="text-xs text-red-600 hover:text-red-700 font-medium underline"
                >
                  Change Image
                </button>
              </div>
            </div>
          )}
        </div>

      </div>

      {/* Camera Capture Modal */}
      <CameraCaptureModal
        isOpen={isCameraOpen}
        onClose={() => setIsCameraOpen(false)}
        onPhotoCaptured={handlePhotoCaptured}
      />
    </div>
  )
}
