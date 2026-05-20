import {useRef, useState, useEffect} from 'react';

const PostForm = ({initialData = {}, onSubmit, submitting = false, onClose}) => {
    const [form, setForm] = useState(() => ({
        userId: 1,
        title: '',
        body: '',
        ...initialData
    })) //Obtiene los valores del formulario

    const isEditing = !!initialData?.id; //constante bool de edicion. Si se obtiene la data, se extrae su ID para la edicion

    const handleChange = (e) => {
    const { name, value } = e.target //Obtiene el valor del input de la barra de busqueda
    setForm((prev) => ({ ...prev, [name]: value })) 
  }

    const handleSubmit = (e) => {
    e.preventDefault() //Previene recargar la página al enviar
    const payload = { ...form } //Obtiene los valores de los inputs dentro del form
    onSubmit && onSubmit(payload) // Llama al manejador pasado desde Posts.jsx
  }

  const overlayRef = useRef(null) //Declara la const para referenciar al formulario

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose && onClose() //La función onKey detecta el tecleo del usuario. En caso de que se presione Escape, se cerarrá el form
    }
    window.addEventListener('keydown', onKey) //LLama a la función onKey
    return () => window.removeEventListener('keydown', onKey) //Al finalizar, elimina el eventlistener para no consumir memoria
  }, [onClose]) //Al ser useEffect, el proceso se reinicia cuando se recargue la página o se cierre el form 

  const handleOverlayClick = (e) => {
    if (e.target === overlayRef.current) {
        e.stopPropagation()
      onClose && onClose()
    }
  }

  return(
    <div
      ref={overlayRef}
      onMouseDown={handleOverlayClick}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4 py-6"
      aria-modal="true"
      role="dialog"
    >
      <div className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-lg ring-1 ring-slate-200">
        <div className="flex items-start justify-between">
          <h3 className="text-lg font-medium text-slate-900">
            {isEditing ? 'Editar post' : 'Nuevo post'}
          </h3>
          <button
            type="button"
            onClick={() => onClose && onClose()}
            className="-mr-2 cursor-pointer inline-flex items-center justify-center rounded-full p-2 text-slate-500 hover:bg-slate-100"
            aria-label="Cerrar"
          >
            ✕
          </button>
        </div>

        <form className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2" onSubmit={handleSubmit}>
          {/* Campo de título del producto. */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Título</label>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              placeholder="Nombre del post"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-red-500 focus:bg-white"
              required
            />
          </div>

          {/* Campo de descripción. */}
          <div className="sm:col-span-2">
            <label className="block text-sm font-medium text-slate-700">Descripción</label>
            <textarea
              name="body"
              value={form.body}
              onChange={handleChange}
              placeholder="Descripción corta del post"
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none focus:border-red-500 focus:bg-white"
              rows={3}
            />
          </div>

          <div className="sm:col-span-2">
            <div className="mt-2 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => onClose && onClose()}
                className="cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="cursor-pointer rounded-2xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-orange-500 disabled:cursor-not-allowed disabled:bg-slate-400"
              >
                {submitting ? 'Guardando...' : isEditing ? 'Actualizar post' : 'Guardar post'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
};


export default PostForm



