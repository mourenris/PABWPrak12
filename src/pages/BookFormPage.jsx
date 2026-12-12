import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { API_URL, apiRequest } from "../api/client";

const ACCEPTED_COVERS = ".jpg,.jpeg,.png";
const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2 MB

export default function BookFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    judul: "",
    penulis: "",
    penerbit: "",
    tahun_terbit: "",
    stok: "1",
    deskripsi: "",
  });
  const [coverFile, setCoverFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [existingCoverUrl, setExistingCoverUrl] = useState("");
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isEdit) return;

    async function loadBook() {
      try {
        const res = await apiRequest(`/books/${id}`);
        const data = res?.data || res;
        setForm({
          judul: data.judul || "",
          penulis: data.penulis || "",
          penerbit: data.penerbit || "",
          tahun_terbit: data.tahun_terbit ? String(data.tahun_terbit) : "",
          stok: data.stok !== undefined ? String(data.stok) : "1",
          deskripsi: data.deskripsi || "",
        });
        if (data.cover || data.cover_path || data.cover_url || data.cover_name || data.sampul) {
          setExistingCoverUrl(data.cover_url || `${API_URL}/books/${id}/cover`);
        }
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadBook();
  }, [id, isEdit]);

  useEffect(() => {
    return () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  function handleChange(event) {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  }

  function handleCoverChange(event) {
    const selected = event.target.files[0] || null;
    if (!selected) {
      setCoverFile(null);
      setPreviewUrl("");
      return;
    }

    if (!/\.(jpe?g|png)$/i.test(selected.name)) {
      setError("Format sampul harus JPG, JPEG, atau PNG.");
      event.target.value = "";
      setCoverFile(null);
      setPreviewUrl("");
      return;
    }

    if (selected.size > MAX_COVER_SIZE) {
      setError("Ukuran file sampul maksimal 2 MB.");
      event.target.value = "";
      setCoverFile(null);
      setPreviewUrl("");
      return;
    }

    setError("");
    setCoverFile(selected);
    setPreviewUrl(URL.createObjectURL(selected));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const formData = new FormData();
    formData.append("judul", form.judul);
    formData.append("penulis", form.penulis);
    formData.append("penerbit", form.penerbit);
    formData.append("tahun_terbit", form.tahun_terbit);
    formData.append("stok", form.stok);
    if (form.deskripsi) formData.append("deskripsi", form.deskripsi);
    if (coverFile) formData.append("cover", coverFile);
    if (isEdit) formData.append("_method", "PATCH");

    try {
      const res = await apiRequest(isEdit ? `/books/${id}` : "/books", {
        method: "POST",
        body: formData,
      });
      const saved = res?.data || res;
      navigate(`/books/${saved.id ?? id}`);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return (
      <div className="py-16 text-center">
        <div className="inline-block w-8 h-8 border-4 border-primary-600 border-t-transparent rounded-full animate-spin" />
        <p className="mt-4 text-gray-500 dark:text-gray-400">Memuat form buku...</p>
      </div>
    );
  }

  const activePreview = previewUrl || existingCoverUrl;

  return (
    <section className="max-w-2xl mx-auto my-6 p-6 sm:p-8 bg-white border border-gray-200 rounded-xl shadow-xs dark:bg-gray-800 dark:border-gray-700">
      <div className="mb-6">
        <Link
          to={isEdit ? `/books/${id}` : "/"}
          className="inline-flex items-center text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-primary-600"
        >
          ← Batal & Kembali
        </Link>
        <h1 className="mt-3 text-2xl font-bold tracking-tight text-gray-900 dark:text-white">
          {isEdit ? "Edit Data Buku" : "Tambah Buku Baru"}
        </h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          {isEdit
            ? "Perbarui informasi buku atau unggah sampul baru."
            : "Tambahkan koleksi buku baru ke dalam katalog SiPustaka."}
        </p>
      </div>

      {error && (
        <div className="p-4 mb-6 text-sm text-red-800 rounded-lg bg-red-50 dark:bg-gray-900 dark:text-red-400 border border-red-200">
          <span className="font-medium">Error:</span> {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="judul" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
            Judul Buku
          </label>
          <input
            id="judul"
            name="judul"
            value={form.judul}
            onChange={handleChange}
            placeholder="Misal: One Piece"
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
            required
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="penulis" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Penulis
            </label>
            <input
              id="penulis"
              name="penulis"
              value={form.penulis}
              onChange={handleChange}
              placeholder="Nama penulis"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>

          <div>
            <label htmlFor="penerbit" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Penerbit
            </label>
            <input
              id="penerbit"
              name="penerbit"
              value={form.penerbit}
              onChange={handleChange}
              placeholder="Nama penerbit"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="tahun_terbit" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Tahun Terbit
            </label>
            <input
              id="tahun_terbit"
              name="tahun_terbit"
              type="number"
              value={form.tahun_terbit}
              onChange={handleChange}
              placeholder="1999"
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>

          <div>
            <label htmlFor="stok" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
              Stok Buku
            </label>
            <input
              id="stok"
              name="stok"
              type="number"
              min="0"
              value={form.stok}
              onChange={handleChange}
              className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              required
            />
          </div>
        </div>

        <div>
          <label htmlFor="deskripsi" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
            Deskripsi
          </label>
          <textarea
            id="deskripsi"
            name="deskripsi"
            rows="4"
            value={form.deskripsi}
            onChange={handleChange}
            placeholder="Ringkasan singkat isi buku..."
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-primary-500 focus:border-primary-500 block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />
        </div>

        <div>
          <label htmlFor="cover" className="block mb-1.5 text-sm font-medium text-gray-900 dark:text-white">
            Sampul Buku (JPG/JPEG/PNG, maks. 2 MB)
          </label>
          <input
            id="cover"
            name="cover"
            type="file"
            accept={ACCEPTED_COVERS}
            onChange={handleCoverChange}
            className="bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg block w-full p-2.5 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
          />

          {activePreview && (
            <div className="mt-3">
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-1.5">
                Pratinjau Sampul:
              </p>
              <img
                src={activePreview}
                alt="Pratinjau sampul buku"
                className="max-h-56 rounded-lg border border-gray-200 dark:border-gray-700 object-cover"
              />
            </div>
          )}
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={submitting}
            className="w-full text-white bg-primary-700 hover:bg-primary-800 focus:ring-4 focus:ring-primary-300 font-medium rounded-lg text-sm px-5 py-3 text-center transition-colors disabled:opacity-50 cursor-pointer"
          >
            {submitting ? "Menyimpan..." : isEdit ? "Simpan Perubahan" : "Simpan Buku"}
          </button>
        </div>
      </form>
    </section>
  );
}