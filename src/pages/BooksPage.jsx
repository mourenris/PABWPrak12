import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { API_URL, apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BooksPage() {
  const { token } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadBooks() {
      try {
        const res = await apiRequest("/books");
        setBooks(Array.isArray(res) ? res : res?.data || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBooks();
  }, []);

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 overflow-hidden">
      <div className="py-8 px-4 mx-auto max-w-screen-xl lg:py-12 lg:px-6">
        <div className="mx-auto max-w-screen-sm text-center lg:mb-12 mb-8">
          <h1 className="mb-3 text-3xl lg:text-4xl tracking-tight font-extrabold text-gray-900 dark:text-white">
            Katalog Buku SiPustaka
          </h1>
          <p className="font-light text-gray-500 sm:text-lg dark:text-gray-400">
            Jelajahi koleksi buku perpustakaan secara publik atau login untuk menambah buku dan melakukan peminjaman.
          </p>

          {token && (
            <div className="mt-6 flex justify-center gap-3">
              <Link
                to="/books/new"
                className="inline-flex items-center gap-2 text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-sm px-5 py-2.5 transition-colors shadow-xs"
              >
                + Tambah Buku Baru
              </Link>
              <Link
                to="/loans"
                className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 font-medium rounded-lg text-sm px-5 py-2.5 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
              >
                Lihat Peminjaman Saya
              </Link>
            </div>
          )}
        </div>

        {error && (
          <div
            className="p-4 mb-8 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200 dark:border-red-900"
            role="alert"
          >
            <span className="font-medium">Error:</span> {error}
          </div>
        )}

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="p-6 bg-white rounded-lg border border-gray-200 dark:bg-gray-800 dark:border-gray-700 animate-pulse"
              >
                <div className="h-44 bg-gray-200 dark:bg-gray-700 rounded-lg mb-4" />
                <div className="h-6 w-3/4 bg-gray-200 dark:bg-gray-700 rounded-sm mb-3" />
                <div className="h-4 w-1/2 bg-gray-200 dark:bg-gray-700 rounded-sm" />
              </div>
            ))}
          </div>
        ) : books.length === 0 ? (
          <div className="text-center py-16 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
            <h3 className="text-lg font-medium text-gray-900 dark:text-white">
              Belum ada data buku
            </h3>
            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
              Tambahkan buku pertama ke dalam katalog SiPustaka.
            </p>
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {books.map((book) => {
              const title = book.judul || book.title || "Tanpa Judul";
              const author = book.penulis || book.author || "-";
              const year = book.tahun_terbit || book.year;
              const stock = book.stok ?? book.stock ?? 0;
              const description = book.deskripsi || book.description;
              const coverSrc =
                book.cover_url || `${API_URL}/books/${book.id}/cover`;
              const hasCover = Boolean(
                book.cover ||
                  book.cover_path ||
                  book.cover_url ||
                  book.cover_name ||
                  book.sampul
              );

              return (
                <article
                  key={book.id}
                  className="bg-white rounded-xl border border-gray-200 shadow-xs hover:shadow-md transition-shadow dark:bg-gray-800 dark:border-gray-700 flex flex-col justify-between overflow-hidden"
                >
                  <div>
                    <div className="h-48 bg-gray-100 dark:bg-gray-700 flex items-center justify-center overflow-hidden">
                      {hasCover ? (
                        <img
                          src={coverSrc}
                          alt={title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <span className="text-sm text-gray-400">
                          Tanpa Sampul
                        </span>
                      )}
                    </div>

                    <div className="p-5">
                      <div className="flex justify-between items-center mb-2 text-xs text-gray-500 dark:text-gray-400">
                        <span className="bg-primary-100 text-primary-800 font-medium px-2.5 py-0.5 rounded-sm dark:bg-primary-900/60 dark:text-primary-300">
                          Stok: {stock}
                        </span>
                        {year && <span>Tahun {year}</span>}
                      </div>

                      <h2 className="mb-1 text-xl font-bold tracking-tight text-gray-900 dark:text-white">
                        <Link
                          to={`/books/${book.id}`}
                          className="hover:text-primary-600 transition-colors"
                        >
                          {title}
                        </Link>
                      </h2>
                      <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                        Penulis: {author}
                      </p>
                      {description && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2">
                          {description}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="px-5 py-3 border-t border-gray-100 dark:border-gray-700 flex justify-between items-center">
                    <Link
                      to={`/books/${book.id}`}
                      className="inline-flex items-center font-medium text-primary-600 dark:text-primary-400 hover:underline text-sm"
                    >
                      Lihat Detail →
                    </Link>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}