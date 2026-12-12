import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URL, apiRequest } from "../api/client";
import { useAuth } from "../auth/AuthContext";

export default function BookDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { token } = useAuth();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [borrowing, setBorrowing] = useState(false);
  const [error, setError] = useState("");
  const [borrowSuccess, setBorrowSuccess] = useState("");

  useEffect(() => {
    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        setBook(res?.data || res);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }
    loadBook();
  }, [id]);

  async function handleDelete() {
    const confirmed = window.confirm(
      "Hapus buku ini beserta sampulnya? Tindakan ini tidak dapat dibatalkan."
    );
    if (!confirmed) return;

    setError("");
    setDeleting(true);
    try {
      await apiRequest(`/books/${id}`, { method: "DELETE" });
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  async function handleBorrow() {
    setError("");
    setBorrowSuccess("");
    setBorrowing(true);

    const today = new Date().toISOString().split("T")[0];

    try {
      await apiRequest("/loans", {
        method: "POST",
        body: JSON.stringify({
          book_id: Number(id),
          tanggal_pinjam: today,
        }),
      });
      setBorrowSuccess(
        "Buku berhasil dipinjam! Cek daftar di menu Peminjaman Saya."
      );
      const updated = await apiRequest(`/books/${id}`);
      setBook(updated?.data || updated);
    } catch (err) {
      setError(err.message);
    } finally {
      setBorrowing(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-500 dark:text-gray-400">
          Memuat detail buku...
        </p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="max-w-2xl mx-auto my-12 p-8 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm text-center">
        <div className="p-4 mb-4 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400">
          {error || "Buku tidak ditemukan"}
        </div>
        <Link
          to="/"
          className="inline-flex items-center text-primary-600 dark:text-primary-400 hover:underline font-medium"
        >
          ← Kembali ke katalog buku
        </Link>
      </div>
    );
  }

  const title = book.judul || book.title || "Tanpa Judul";
  const author = book.penulis || book.author || "-";
  const publisher = book.penerbit || book.publisher;
  const year = book.tahun_terbit || book.year;
  const stock = book.stok ?? book.stock ?? 0;
  const description = book.deskripsi || book.description;

  const coverSrc = book.cover_url || `${API_URL}/books/${book.id}/cover`;
  const hasCover = Boolean(
    book.cover ||
      book.cover_path ||
      book.cover_url ||
      book.cover_name ||
      book.sampul
  );

  return (
    <main className="p-6 lg:p-10 bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link
          to="/"
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
        >
          ← Kembali ke Katalog Buku
        </Link>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {borrowSuccess && (
        <div className="p-4 mb-6 text-sm text-emerald-800 rounded-lg bg-emerald-50 dark:bg-gray-800 dark:text-emerald-400 border border-emerald-200">
          {borrowSuccess}{" "}
          <Link to="/loans" className="underline font-semibold ml-1">
            Lihat Peminjaman →
          </Link>
        </div>
      )}

      <div className="grid gap-8 md:grid-cols-3">
        <div className="bg-gray-100 dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden flex items-center justify-center min-h-64">
          {hasCover ? (
            <img
              src={coverSrc}
              alt={title}
              className="w-full h-full object-cover max-h-96"
            />
          ) : (
            <span className="text-sm text-gray-400">Tidak ada sampul</span>
          )}
        </div>

        <div className="md:col-span-2 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap gap-2 mb-3">
              <span className="bg-primary-100 text-primary-800 text-xs font-medium px-2.5 py-1 rounded-sm dark:bg-primary-900/60 dark:text-primary-300">
                Stok: {stock}
              </span>
              {year && (
                <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-sm dark:bg-gray-800 dark:text-gray-300">
                  Tahun: {year}
                </span>
              )}
              {book.isbn && (
                <span className="bg-gray-100 text-gray-700 text-xs font-medium px-2.5 py-1 rounded-sm dark:bg-gray-800 dark:text-gray-300">
                  ISBN: {book.isbn}
                </span>
              )}
            </div>

            <h1 className="text-3xl font-extrabold text-gray-900 dark:text-white mb-2">
              {title}
            </h1>
            <p className="text-base text-gray-600 dark:text-gray-300 mb-4">
              Penulis: <span className="font-semibold">{author}</span>
              {publisher ? ` • Penerbit: ${publisher}` : ""}
            </p>

            <div className="text-gray-700 dark:text-gray-300 text-base leading-relaxed whitespace-pre-line mb-6">
              {description || "Tidak ada deskripsi buku."}
            </div>
          </div>

          {token && (
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-gray-100 dark:border-gray-800">
              <button
                onClick={handleBorrow}
                disabled={borrowing}
                className="inline-flex items-center text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                {borrowing ? "Memproses..." : "Pinjam Buku Ini"}
              </button>

              <Link
                to={`/books/${id}/edit`}
                className="inline-flex items-center text-gray-900 bg-white border border-gray-300 hover:bg-gray-100 font-medium rounded-lg text-sm px-4 py-2 dark:bg-gray-800 dark:text-white dark:border-gray-600 dark:hover:bg-gray-700 transition-colors"
              >
                Edit Buku
              </Link>

              <button
                onClick={handleDelete}
                disabled={deleting}
                className="inline-flex items-center text-white bg-red-600 hover:bg-red-700 focus:ring-4 focus:ring-red-300 font-medium rounded-lg text-sm px-4 py-2 transition-colors cursor-pointer disabled:opacity-50"
              >
                {deleting ? "Menghapus..." : "Hapus Buku"}
              </button>
            </div>
          )}
        </div>
      </div>
    </main>
  );
}