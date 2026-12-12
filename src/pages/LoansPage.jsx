import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest } from "../api/client";

function formatDate(dateString) {
  if (!dateString) return "-";
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function LoansPage() {
  const [loans, setLoans] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyId, setBusyId] = useState(null);

  async function loadLoans() {
    try {
      const res = await apiRequest("/loans");
      setLoans(Array.isArray(res) ? res : res?.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadLoans();
  }, []);

  async function handleReturn(loanId) {
    setError("");
    setBusyId(loanId);
    try {
      await apiRequest(`/loans/${loanId}`, {
        method: "PATCH",
        body: JSON.stringify({ status: "Dikembalikan" }),
      });
      await loadLoans();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  async function handleDelete(loanId) {
    const confirmed = window.confirm("Hapus riwayat peminjaman ini?");
    if (!confirmed) return;

    setError("");
    setBusyId(loanId);
    try {
      await apiRequest(`/loans/${loanId}`, { method: "DELETE" });
      setLoans((prev) => prev.filter((item) => item.id !== loanId));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section className="bg-white dark:bg-gray-900 rounded-2xl shadow-xs border border-gray-100 dark:border-gray-800 p-6 lg:p-8">
      <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
            Daftar Peminjaman Saya
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Kelola status pengembalian dan riwayat peminjaman buku Anda.
          </p>
        </div>
        <Link
          to="/"
          className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400"
        >
          ← Pinjam Buku Lain
        </Link>
      </div>

      {error && (
        <div
          className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-800 dark:text-red-400 border border-red-200"
          role="alert"
        >
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      {loading ? (
        <p className="text-gray-500 dark:text-gray-400 py-8 text-center">
          Memuat data peminjaman...
        </p>
      ) : loans.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
          <p className="text-gray-700 dark:text-gray-300 font-medium">
            Belum ada data peminjaman.
          </p>
          <Link
            to="/"
            className="inline-block mt-3 text-sm text-primary-600 hover:underline"
          >
            Pilih buku dari katalog →
          </Link>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left text-gray-700 dark:text-gray-300">
            <thead className="text-xs uppercase bg-gray-50 dark:bg-gray-800 text-gray-600 dark:text-gray-400">
              <tr>
                <th className="px-4 py-3">Buku</th>
                <th className="px-4 py-3">Tanggal Pinjam</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
              {loans.map((loan) => {
                const isReturned =
                  String(loan.status).toLowerCase() === "dikembalikan";
                const bookTitle =
                  loan.book?.judul ||
                  loan.book?.title ||
                  `Buku #${loan.book_id}`;

                return (
                  <tr key={loan.id}>
                    <td className="px-4 py-3 font-medium text-gray-900 dark:text-white">
                      <Link
                        to={`/books/${loan.book_id}`}
                        className="hover:text-primary-600 hover:underline"
                      >
                        {bookTitle}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      {formatDate(
                        loan.tanggal_pinjam ||
                          loan.borrow_date ||
                          loan.created_at
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          isReturned
                            ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300"
                            : "bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300"
                        }`}
                      >
                        {loan.status || "Dipinjam"}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right space-x-2">
                      {!isReturned && (
                        <button
                          onClick={() => handleReturn(loan.id)}
                          disabled={busyId === loan.id}
                          className="text-white bg-primary-700 hover:bg-primary-800 font-medium rounded-lg text-xs px-3 py-1.5 cursor-pointer disabled:opacity-50"
                        >
                          Kembalikan
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(loan.id)}
                        disabled={busyId === loan.id}
                        className="text-white bg-red-600 hover:bg-red-700 font-medium rounded-lg text-xs px-3 py-1.5 cursor-pointer disabled:opacity-50"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}