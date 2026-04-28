'use client';
import { useEffect, useState } from 'react';
import axios from 'axios';

export default function Home() {
  const [books, setBooks] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedBook, setSelectedBook] = useState<any>(null);
  
  const [comment, setComment] = useState("");
  const [rating, setRating] = useState(5);

  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editComment, setEditComment] = useState("");
  const [editRating, setEditRating] = useState(5);

  const [user, setUser] = useState<string | null>(null);
  const [isRegistering, setIsRegistering] = useState(false); 
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authData, setAuthData] = useState({ username: '', password: '' });

  const fetchBooks = () => {
    axios.get('http://localhost:5154/api/books')
      .then(res => setBooks(res.data))
      .catch(err => console.error("Error:", err));
  };

  useEffect(() => { fetchBooks(); }, []);

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    const endpoint = isRegistering ? 'register' : 'login';
    try {
      const res = await axios.post(`http://localhost:5154/api/auth/${endpoint}`, {
        username: authData.username,
        passwordHash: authData.password 
      });
      if(isRegistering) {
        alert("Cuenta creada.");
        setIsRegistering(false);
      } else {
        setUser(res.data.username);
        setShowAuthModal(false);
      }
    } catch (err) {
      alert("Error en la autenticación.");
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return setShowAuthModal(true);
    try {
      await axios.post('http://localhost:5154/api/reviews', {
        comment, 
        rating,
        bookId: selectedBook.id,
        userName: user 
      });
      setComment(""); setRating(5);
      fetchBooks();
      setSelectedBook(null); 
    } catch (err) {
      alert("Error al publicar.");
    }
  };

  const handleDeleteReview = async (reviewId: number) => {
    if (!confirm("¿Borrar reseña?")) return;
    try {
      await axios.delete(`http://localhost:5154/api/reviews/${reviewId}`);
      fetchBooks();
      setSelectedBook(null);
    } catch (err) {
      alert("Error al eliminar.");
    }
  };

  const handleEditReview = async (reviewId: number) => {
    try {
      await axios.put(`http://localhost:5154/api/reviews/${reviewId}`, {
        id: reviewId,
        comment: editComment,
        rating: editRating,
        userName: user,
        bookId: selectedBook.id
      });
      setEditingReviewId(null);
      fetchBooks();
      setSelectedBook(null);
    } catch (err) {
      alert("Error al actualizar.");
    }
  };

  return (
    <main className="min-h-screen bg-[#0f0f0f] p-6 text-gray-200">
      <nav className="max-w-6xl mx-auto flex flex-col md:flex-row justify-between items-center mb-10 bg-[#1a1a1a] p-5 rounded-2xl border border-white/5 shadow-2xl gap-4">
        <h1 className="text-2xl font-black text-[#800020] tracking-tighter">RESEÑAS VIRTUALES</h1>
        
        <div className="flex flex-1 max-w-md w-full gap-2">
          <input 
            type="text" placeholder="Buscar libro o autor..." 
            className="w-full bg-[#252525] border-none rounded-xl px-5 py-2 text-sm text-white outline-none focus:ring-2 ring-[#800020]/50 transition-all placeholder:text-gray-500"
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-gray-400 uppercase bg-white/5 px-3 py-1 rounded-lg">👤 {user}</span>
              <button onClick={() => setUser(null)} className="text-xs font-bold text-red-400 hover:text-red-300 transition-colors">SALIR</button>
            </div>
          ) : (
            <button 
              onClick={() => setShowAuthModal(true)} 
              className="bg-[#800020] hover:bg-[#a00028] text-white px-6 py-2 rounded-xl text-sm font-bold transition-all shadow-lg shadow-[#800020]/10"
            >
              Entrar
            </button>
          )}
        </div>
      </nav>

      {/* Libros */}
      <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {books.filter(b => 
          b.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
          b.author.toLowerCase().includes(searchTerm.toLowerCase())
        ).map(book => (
          <div key={book.id} className="group bg-[#1a1a1a] p-8 rounded-[2rem] border border-white/5 hover:border-[#800020]/40 transition-all flex flex-col">
            <div className="mb-4">
              <span className="text-[10px] font-bold text-[#800020] uppercase tracking-widest">{book.category || 'General'}</span>
              <h2 className="text-xl font-bold mt-2 text-white group-hover:text-[#ff3d68] transition-colors">{book.title}</h2>
              <p className="text-gray-500 text-sm italic mb-4">de {book.author}</p>
              <p className="text-slate-400 text-xs italic mb-4 line-clamp-3 p-1">
                {book.summary || "Sin descripción disponible."}
              </p>
            </div>
            <button 
              onClick={() => setSelectedBook(book)}
              className="mt-auto w-full py-3 text-white text-[10px] font-black uppercase tracking-widest bg-[#252525] rounded-xl hover:bg-[#800020] transition-all"
            >
              Reseñas ({book.reviews?.length || 0})
            </button>
          </div>
        ))}
      </div>

      {/* MODAL DETALLE */}
      {selectedBook && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md flex items-center justify-center z-50 p-4">
          <div className="bg-[#1a1a1a] border border-white/10 rounded-[2.5rem] p-10 max-w-2xl w-full max-h-[85vh] overflow-y-auto shadow-2xl relative text-gray-200">
            <button onClick={() => setSelectedBook(null)} className="absolute top-8 right-8 text-gray-500 hover:text-white transition-colors text-2xl">✕</button>
            
            <header className="mb-8">
              <h2 className="text-3xl font-black text-white mb-2">{selectedBook.title}</h2>
              <p className="text-lg text-[#800020] font-bold italic">{selectedBook.author}</p>
            </header>

            <div className="bg-[#252525] p-5 rounded-2xl mb-8 border-l-4 border-[#800020]">
              <p className="text-sm text-gray-300 italic">"{selectedBook.summary}"</p>
            </div>

            {/* FORMULARIO RESEÑAS */}
            <form onSubmit={handleAddReview} className="mb-10 bg-[#252525] p-6 rounded-3xl">
              <textarea 
                className="w-full bg-[#1a1a1a] p-4 rounded-xl border-none outline-none mb-4 text-sm text-white placeholder:text-gray-600 shadow-inner"
                placeholder={user ? "Comparte tu opinión..." : "Inicia sesión para opinar"}
                value={comment} onChange={e => setComment(e.target.value)} required disabled={!user}
              />
              <div className="flex justify-between items-center">
                <select value={rating} onChange={e => setRating(Number(e.target.value))} className="bg-[#1a1a1a] text-white border-none rounded-lg text-sm p-1 font-bold" disabled={!user}>
                  {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} ★</option>)}
                </select>
                <button className="bg-[#800020] text-white px-8 py-2 rounded-xl text-xs font-black uppercase tracking-widest hover:bg-[#a00028] disabled:opacity-20 transition-all" disabled={!user}>
                  Enviar
                </button>
              </div>
            </form>

            <div className="space-y-6">
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-500">Opiniones recientes</h3>
              
              {/* ORDENADO: De más reciente a más antiguo */}
              {selectedBook.reviews?.slice().reverse().map((r: any) => (
                <div key={r.id} className="group bg-white/5 p-5 rounded-2xl">
                  {editingReviewId === r.id ? (
                    <div className="space-y-3">
                      <textarea className="w-full bg-[#1a1a1a] p-2 text-sm rounded-xl text-white outline-none" value={editComment} onChange={e => setEditComment(e.target.value)} />
                      <div className="flex justify-end gap-3">
                        <button onClick={() => setEditingReviewId(null)} className="text-[10px] text-gray-500">CANCELAR</button>
                        <button onClick={() => handleEditReview(r.id)} className="bg-green-700 text-white px-4 py-1 rounded-lg text-[10px]">GUARDAR</button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <span className="text-[10px] font-black text-[#800020] uppercase tracking-wider">Usuario Anónimo</span>
                          <div className="flex text-amber-500 text-[10px] mt-1">
                            {"★".repeat(r.rating || r.Rating)}{"☆".repeat(5-(r.rating || r.Rating))}
                          </div>
                        </div>
                        
                      </div>
                      <p className="text-gray-400 text-sm italic">"{r.comment || r.Comment}"</p>
                    </>
                  )}
                </div>
              ))}

              {(!selectedBook.reviews || selectedBook.reviews.length === 0) && (
                <p className="text-center text-gray-600 text-xs italic py-10">No hay reseñas todavía. ¡Sé el primero en opinar!</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL INGRESO USUARIO */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4 z-[60]">
          <form onSubmit={handleAuth} className="bg-[#1a1a1a] p-10 rounded-[2.5rem] border border-white/10 w-full max-w-sm text-center shadow-2xl">
            <h2 className="font-black text-2xl mb-2 text-white">{isRegistering ? "Unirse" : "Entrar"}</h2>
            <p className="text-gray-500 text-xs mb-8">Accede a tu biblioteca personal</p>
            
            <div className="space-y-3 mb-8 text-left">
              <input className="w-full bg-[#252525] border-none p-4 rounded-2xl text-sm text-white outline-none focus:ring-2 ring-[#800020]/30" placeholder="Nombre de usuario" onChange={e => setAuthData({...authData, username: e.target.value})} required />
              <input type="password" title="password" className="w-full bg-[#252525] border-none p-4 rounded-2xl text-sm text-white outline-none focus:ring-2 ring-[#800020]/30" placeholder="Contraseña" onChange={e => setAuthData({...authData, password: e.target.value})} required />
            </div>

            <button className="w-full bg-[#800020] text-white py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-[#a00028] shadow-lg shadow-[#800020]/20 transition-all">
              {isRegistering ? "Crear Cuenta" : "Iniciar Sesión"}
            </button>
            
            <p className="mt-6 text-[11px] text-gray-500">
              {isRegistering ? "¿Ya tienes cuenta?" : "¿Nuevo aquí?"} {" "}
              <button type="button" onClick={() => setIsRegistering(!isRegistering)} className="text-[#800020] font-bold hover:underline">
                {isRegistering ? "Logueate" : "Regístrate"}
              </button>
            </p>
            <button type="button" onClick={() => setShowAuthModal(false)} className="mt-8 text-[9px] font-black text-gray-600 hover:text-gray-400 uppercase tracking-widest">Cerrar</button>
          </form>
        </div>
      )}
    </main>
  );
}