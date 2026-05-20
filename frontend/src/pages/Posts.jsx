// Products.jsx muestra la lista de productos y permite crear, editar y eliminar productos.
import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router'
import Nav from '../components/Nav' //Navbar
import PostForm from '../components/PostForm' //Form de CRUD productos
import ConfirmModal from '../components/ConfirmModal' //Modal de confirmación

const Posts = () => {
  // Estados que controla la lista de productos y su carga.
  const [posts, setPosts] = useState([]) //Productos definido como array, se cargan desde API
  const [loading, setLoading] = useState(true) //Loading inicial, estado true por default
  const [error, setError] = useState('') //Constante de error para definir errores en los procesos
  const [searchTerm, setSearchTerm] = useState('') //Motor de búsqueda 
  const [currentPage, setCurrentPage] = useState(1) //Constante de paginación, página 1 por default
  const itemsPerPage = 5 //Items por página, cada página tendrá 5 items
  const navigate = useNavigate() //Navegación por react-router
  const token = localStorage.getItem('fakestore_token') || sessionStorage.getItem('fakestore_token') //Constante que almacena el valor del token local / de sesión

  // Filtra productos según el texto de búsqueda en título, descripción o categoría.
  const filteredPosts = posts.filter((post) => {
    const query = searchTerm.trim().toLowerCase() //Acorta y convierte en minusculas lo que busca el usuario (query)
    if (!query) return true //Si no hay busqueda, muestra todos los productos (true para todos)
    return [post.title, post.body]
      .join(' ') //Une todos los filtros de busqueda (titulo, descripcion)
      .toLowerCase() //Convierte todo a minúsculas (Opcional)
      .includes(query) //Incluye lo que se escribe
  })

  // Cálculos de paginación.
  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / itemsPerPage)) //Total de paginas. Divide la cantidad de productos y la divide entre 5, retorna el valor mas alto de la operacion, ya sea el resultado de la division o 1
  const startIndex = (currentPage - 1) * itemsPerPage //Posicion de la lista de productos en la que se empieza a contar
  const currentPosts = filteredPosts.slice(startIndex, startIndex + itemsPerPage) //Extraccion de la cantidad de productos a mostrar. Retorna una seccion de la lista de productos, formateado como array [x, y]

  //USE EFFECT. SE EJECUTA AL:
  //1. CARGAR LA PAGINA (RENDER)
  //2. SI EL VALOR DE LAS VARIABLES token Ó navigate CAMBIA EN ALGUN MOMENTO
  useEffect(() => {
    // Si no hay token válido, redirige al login.
    if (!token) {
      navigate('/')
      return
    } //Si no hay token, se devuelve a la pagina de login ("/")

    //OPERACION CRUD GET a PRODUCTOS
    const fetchPosts = async () => { //Metodo asincrono por ser HTTP (desde la API)
      try {
        const response = await fetch('https://jsonplaceholder.typicode.com/posts') //Intenta hacer get a los productos (desde URL API)
        if (!response.ok) {
          throw new Error('Error al cargar los posts') 
        } //En caso de error en la respuesta, disparar error ("reporte") 

        const data = await response.json() //Almacena la respuesta (datos obtenidos) en la constante data
        setPosts(data.map((post) => ({ ...post, source: 'api' }))) //Crea una copia con los mismos datos usando "...". Al final, le agrega el campo "source: api" para distinguir productos API de los locales
      } catch (err) {
        setError(err.message || 'No se pudieron cargar los posts') //En caso de error en la operacion, se dispara el catch, almacenando el log en la const setError
      } finally {
        setLoading(false) //Incondicionalmente, termina la ejecucion de la funcion seteando la const setloading en falso. Significa que, el proceso del fetch ejecutar termino.
      }
    }

    fetchPosts()
  }, [navigate, token]) //Fin del useEffect. Da la instruccion de que, las funciones de fetch para productos/categorias se ejecuten solamente al cargar la pagina o cuando cambien de valor las variables navigate o token

  //Constante para settear el núm. de página de la paginación
  const handlePageChange = (page) => {
    setCurrentPage(page)
  }

  //Constante para settear el núm. de página y settear el término de búsqeda con el input del usuario
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value) //Es el input del motor de búsqueda
    setCurrentPage(1) //El núm de página es 1 al buscar por default 
  }

  //OPERACION CRUD UPDATE. SOLO OBTIENE LOS DATOS Y PREPARA LA EDICIÓN
  //Se ejecuta al abrir el formulario de edición
  const handleEditPost = async (postId) => {
    setPostError('')
    setLoadingPostDetail(true)

    
    const localPost = posts.find((post) => post.id === postId) //Busca el producto local a partir del ID dentro de la lista de productos. Busca en la lista de productos aquel cuyo ID sea igual al del producto seleccionado (productId)

    // Si el producto ya está en el estado local, no vuelve a pedirlo a la API.
    if (localPost) {
      setEditingPost(localPost) //Se define el parametro (referencia) de la constante como el producto encontrado
      setShowPostForm(true) //Constante bool para mostrar el formulario de edición
      setLoadingPostDetail(false) //En caso de haber encontrado el producto, se pasa la constante de carga a falso
      return
    }

    //Operación GET a la API, para obtener el producto con la ID definida
    //Si el producto no se encontro de manera local, lo busca en linea (GET a API)
    try {
      const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postId}`)
      if (!response.ok) {
        throw new Error('Error al cargar el post')
      }

      const data = await response.json() //Almacena los datos obtenidos en la constante data
      setEditingPost({ ...data, source: 'api' }) //Espera y almacena la respuesta de la API en la constante setEditingPost, generando una copia y agregandole "source: api"
      setShowPostForm(true) //Muestra el formulario del producto
    } catch (err) {
      setPostError(err.message || 'No se pudo cargar el post')
    } finally {
      setLoadingPostDetail(false) //Al finalizar el proceso, define la const loading en falso.
    }
  }

  //OPERACION CRUD UPDATE. SE ENCARGA DE GUARDAR LOS DATOS INGRESADOS
  //Se ejecuta al darle clic a los botones de guardar/cancelar
  const handleUpdatePost = async (formData) => {
    setPostError('') //Define el mensaje de error como vacio ('')
    setPostSuccess('') //Define el mensaje de ejecutado como vacio ('')
    setPostSubmitting(true) //Activa el estado de carga

    const isLocalPost = editingPost?.source !== 'api' //Constante booleana. Se encarga de verificar si la fuente (source) del producto es diferente a "api"

    try {
      if (isLocalPost) { //En caso de el source del producto sea diferente a "api", ejecuta el if
        // Actualiza directamente el producto local sin llamar a la API.
        setPosts((prev) => //Entra a la lista de productos anteriormente obtenida (contenido del setPosts), mandandole de parametro la data (prev)
          prev.map((p) => //Dentro de la data, mapea cada uno de los productos almacenados en ella
            p.id === editingPost.id ? { ...p, ...formData, source: p.source || 'local' } : p
            //Compara (?) que el ID del producto (editingPost.id) sea igual al ID de la identidad de la vuelta del mapeo (p.id). Si coinciden, la data del producto se reemplaza por el objeto nuevo ({ ...p, ...formData, source: p.source || 'local' }), sino, solo lo deja como estaba (: p)
          )
        )
        setPostSuccess('Publicacion actualizado correctamente.') //Se actualiza el mensaje de ejecucion
        setShowPostForm(false) //Se finaliza el proceso, loading pasa a falso
        setEditingPost(null) // Borra el producto del form de edicion
        return
      }

      //Metodo HTTP para actualizazr via API
      const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${editingPost.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData) //De parametros, convierte la informacion a mandar en formato json 
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error actualizando publicacion')
      }

      const data = await response.json() //Almacenamiento de respuesta en const data
      setPosts((prev) =>
        prev.map((p) => (p.id === editingPost.id ? { ...data, source: 'api' } : p))
      ) //Mismo proceso de actualizacion que de manera local, simplemente se cambia el source a "api"
      setPostSuccess('Publicacion actualizado correctamente.')
      setShowPostForm(false)
      setEditingPost(null)
      console.log('jsonplaceholder updated post:', data) //Mensaje de confirmacion de la consola
    } catch (err) {
      setPostError(err.message || 'No se pudo actualizar la publicacion')
    } finally {
      setPostSubmitting(false) //Finalmente, al terminar el intento de actualizacion, se cambia el estado del loading a falso
    }
  }

  //Preparacion a funcion DELETE
  const handleDeletePost = async (postId) => { //Creacion de const para manejo del delete. Obtiene como parametro el id del producto
    setPostToDelete(postId) //setea el producto a eliminar a partir del producto ID
    setShowDeleteConfirm(true) //setea la advertencia de eliminacion a verdadero
  }

  //FUNCION DE CONFIRMACION
  const confirmDeletePost = async () => {
    if (!postToDelete) return //Si no existe un producto a eliminar, se retorna

    setPostError('') //setea el texto del error a vacio
    setPostSuccess('') //setea el texto de ejecucion a vacio
    setShowDeleteConfirm(false) //setea la confirmacion de eliminacion a falso

    try {
      const post = posts.find((p) => p.id === postToDelete) //Define la const product. Verifica que el id del producto a eliminar sea igual al id del producto de la lista
      if (post?.source !== 'api') { //Si el producto proviene localmente, se ejecuta el if
        setPosts((prev) => prev.filter((p) => p.id !== postToDelete)) //Selecciona TODOS los productos de la lista de products, para luego filtrar cada producto uno por uno. Luego, verifica que, el id del producto de la vuelta NO sea igual al id del producto a eliminar, dejando "vivir" a los demas productos que no sea el que se desea eliminar
        setPostSuccess('Publicacion eliminado correctamente.') //Se cambia el texto del mensaje de ejecucion
        setPostToDelete(null) //Se elimina el producto de la const que guarda el id a modo de reinicio
        return
      }

      //Metodo HTTP para eliminar via API
      const response = await fetch(`https://jsonplaceholder.typicode.com/posts/${postToDelete}`, {
        method: 'DELETE'
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error eliminando publicacion')
      }

      //Misma logica ocupada que la de arriba!! (eliminacion local)
      setPosts((prev) => prev.filter((p) => p.id !== postToDelete))
      setPostSuccess('Publicacion eliminado correctamente.')
      setPostToDelete(null)
    } catch (err) {
      setPostError(err.message || 'No se pudo eliminar el producto')
      setPostToDelete(null)
    }
  }

  //Const para cancelar el proceso de eliminacion
  const cancelDeletePost = () => {
    setShowDeleteConfirm(false) //Se cambia el estado de confirmacion a falso
    setPostToDelete(null) //Se elimina el producto de la const que guarda el id a modo de reinicio
  }

  //Cachimbo de constantes getter/setter lol
  const [showPostForm, setShowPostForm] = useState(false)
  const [postSubmitting, setPostSubmitting] = useState(false)
  const [postError, setPostError] = useState('')
  const [postSuccess, setPostSuccess] = useState('')
  const [editingPost, setEditingPost] = useState(null)
  const [loadingPostDetail, setLoadingPostDetail] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [postToDelete, setPostToDelete] = useState(null)

  //Const handle para insertar datos
  const handleCreatePost = async (formData) => {
    setPostError('') //Setea el texto del mensaje de error a vacio
    setPostSuccess('') //Setea el texto del mensaje de ejecucion a vacio
    setPostSubmitting(true) //Cambia el estado de la operacion a verdadero

    try {
      const response = await fetch('https://jsonplaceholder.typicode.com/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData) //De parametros, convierte la informacion a mandar en formato json 
      })

      if (!response.ok) {
        const text = await response.text()
        throw new Error(text || 'Error creando publicacion')
      }

      const data = await response.json() //Almacenamiento de informacion en const data
      const newPost = { ...data, source: 'local' }
      setPosts((prev) => [newPost, ...(prev || [])])
      setPostSuccess('Publicacion creado correctamente. ID: ' + (newPost.id || '—'))
      setShowPostForm(false)
      setEditingPost(null)
      setCurrentPage(1)
    } catch (err) {
      setPostError(err.message || 'No se pudo crear la publicacion')
    } finally {
      setPostSubmitting(false)
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      {token && <Nav />}

      <main className="container mx-auto px-4 py-8">
        <div className="mb-6 space-y-4">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div>
              <h1 className="text-3xl font-semibold text-slate-900">Publicaciones</h1>
            </div>
            <div className="flex items-center gap-4">
              <div className="rounded-2xl bg-white px-4 py-3 shadow-sm ring-1 ring-slate-200">
                <p className="text-sm text-slate-500">Total publicaciones</p>
                <p className="mt-1 text-xl font-semibold text-slate-900">{filteredPosts.length}</p>
              </div>

              <div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingPost(null)
                    setShowPostForm((s) => !s)
                  }}
                  className="cursor-pointer rounded-2xl bg-orange-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-500"
                >
                  + Nueva publicacion
                </button>
              </div>
            </div>
          </div>

          <div className="max-w-xl">
            <label htmlFor="post-search" className="sr-only">Buscar publicacion</label>
            <input
              id="post-search"
              type="text"
              value={searchTerm}
              onChange={handleSearchChange}
              placeholder="Buscar por título o descripción"
              className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-slate-900 outline-none shadow-sm focus:border-red-500 focus:ring-2 focus:ring-red-100"
            />
          </div>
        </div>
        {postError && <div className="mb-4 rounded-2xl bg-rose-50 px-4 py-3 text-rose-700">{postError}</div>}
        {postSuccess && <div className="mb-4 rounded-2xl bg-emerald-50 px-4 py-3 text-emerald-700">{postSuccess}</div>}

        {showPostForm && (
          <PostForm
            initialData={editingPost ? editingPost : {}}
            onSubmit={editingPost ? handleUpdatePost : handleCreatePost}
            submitting={postSubmitting || loadingPostDetail}
            onClose={() => {
              setShowPostForm(false)
              setEditingPost(null)
            }}
          />
        )}

        <ConfirmModal
          title="Confirmar eliminación"
          message="¿Estás seguro de que deseas eliminar esta publicacion? Esta acción no se puede deshacer."
          isOpen={showDeleteConfirm}
          isDangerous={true}
          onConfirm={confirmDeletePost}
          onCancel={cancelDeletePost}
        />

        <div className="overflow-hidden rounded-3xl bg-white shadow-lg ring-1 ring-slate-200">
          <div className="border-b border-slate-200 px-6 py-4 bg-slate-100">
            <h2 className="text-lg font-medium text-slate-900">Publicaciones</h2>
          </div>

          <div className="p-4">
            {loading ? (
              <div className="flex items-center justify-center py-20 text-slate-500">Cargando publicaciones...</div>
            ) : error ? (
              <div className="rounded-2xl bg-rose-50 px-4 py-6 text-rose-700">{error}</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-left">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Título</th>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Descripción</th>
                      <th className="px-6 py-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Acciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {currentPosts.map((post) => (
                      <tr key={post.id} className="hover:bg-slate-50">
                        <td className="px-6 py-4 align-top text-sm text-slate-700 max-w-xl wrap-break-word">{post.title}</td>
                        <td className="px-6 py-4 align-top text-sm text-slate-600 max-w-2xl wrap-break-word">{post.body}</td>
                        <td className="px-6 py-4 align-top text-sm text-slate-700">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEditPost(post.id)}
                              disabled={loadingPostDetail}
                              className="cursor-pointer rounded-full w-full bg-[#872e1c] px-5 py-2 text-white transition hover:bg-[#5b2014] disabled:cursor-not-allowed disabled:bg-slate-400"
                            >
                              Editar
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDeletePost(post.id)}
                              className="cursor-pointer rounded-full w-full bg-red-600 px-3 py-1 text-white transition hover:bg-red-700"
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="mt-6 flex flex-col gap-3 rounded-3xl bg-slate-50 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-sm text-slate-600">
                    Página {currentPage} de {totalPages}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      Anterior
                    </button>

                    {[...Array(totalPages)].map((_, index) => {
                      const page = index + 1
                      return (
                        <button
                          key={page}
                          type="button"
                          onClick={() => handlePageChange(page)}
                          className={`cursor-pointerrounded-2xl px-4 py-2 text-sm font-medium transition ${
                            currentPage === page
                              ? 'bg-orange-600 text-white shadow-sm'
                              : 'bg-white text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          {page}
                        </button>
                      )
                    })}

                    <button
                      type="button"
                      onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="cursor-pointer rounded-2xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-100 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-400"
                    >
                      Siguiente
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default Posts
