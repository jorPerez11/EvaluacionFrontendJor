// ConfirmModal.jsx muestra un modal de confirmación para acciones como eliminar un producto.
import { useRef, useEffect } from 'react' // useRef se usa para referencia al overlay, useEffect para escuchar teclas.

const ConfirmModal = ({ title, message, onConfirm, onCancel, isOpen = false, isDangerous = false }) => {
  // overlayRef apunta al fondo del modal para detectar clicks fuera del contenido.
  const overlayRef = useRef(null)

  useEffect(() => {
    const onKey = (e) => {
      // Cierra el modal si el usuario presiona Escape.
      if (e.key === 'Escape') onCancel && onCancel()
    }

    if (isOpen) {
      window.addEventListener('keydown', onKey) //Si el modal esta abierto, se escucha el input del usuario cuando presiona escape (const onKey)
    }

    return () => window.removeEventListener('keydown', onKey) //Elimina el eventListener para no usar memoria cuando se cierra el modal
  }, [isOpen, onCancel])

  // Si el usuario hace clic en el fondo y no en el contenido, cierra el modal.
  const handleOverlayClick = (e) => { //onMouseDown esta definido en el div del modal (onMouseDown={handleOverlayClick})
    
    if (e.target === overlayRef.current) { //overlayRef esta definido en el div del modal (ref={overlayRef})
      onCancel && onCancel()
    }
  }

  if (!isOpen) return null // No renderiza nada si el modal no está abierto.

  return (
    <div
      ref={overlayRef}
      onMouseDown={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
        <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
        <p className="mt-2 text-sm text-slate-600">{message}</p>

        <div className="mt-6 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={() => onCancel && onCancel()}
            className="cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancelar
          </button>

          <button
            type="button"
            onClick={() => onConfirm && onConfirm()}
            className={`cursor-pointer rounded-2xl px-4 py-2 text-sm font-semibold text-white transition ${
              isDangerous
                ? 'bg-red-600 hover:bg-red-700'
                : 'bg-orange-600 hover:bg-orange-500'
            }`}
          >
            Confirmar
          </button>
        </div>
      </div>
    </div>
  )
}

export default ConfirmModal
