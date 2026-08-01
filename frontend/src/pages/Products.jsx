import { useState, useEffect } from "react";
import api from "../api/axiosInstance";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState({ name: "", price: "", description: "" });
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);

  // Load data pertama kali halaman dibuka
  useEffect(() => {
    fetchProducts();
  }, []);

  // [READ] Mengambil data dari backend
  const fetchProducts = async () => {
    try {
      const response = await api.get("/api/v1/products");
      setProducts(response.data);
    } catch (err) {
      console.error("Gagal mengambil data produk:", err);
    }
  };

  // [CREATE & UPDATE] Submit form
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      // Pastikan harga dikirim sebagai angka
      const payload = { ...form, price: Number(form.price) };

      if (editId) {
        // Update data (PUT)
        await api.put(`/api/v1/products/${editId}`, payload);
      } else {
        // Buat data baru (POST)
        await api.post("/api/v1/products", payload);
      }

      setForm({ name: "", price: "", description: "" }); // Reset form
      setEditId(null);
      fetchProducts(); // Refresh tabel
    } catch (err) {
      alert("Gagal menyimpan data");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Persiapan Edit: Masukkan data ke dalam form
  const handleEdit = (product) => {
    setForm({
      name: product.name,
      price: product.price,
      description: product.description || "",
    });
    setEditId(product.id);
  };

  // [DELETE] Menghapus data
  const handleDelete = async (id) => {
    if (window.confirm("Yakin ingin menghapus produk ini?")) {
      try {
        await api.delete(`/api/v1/products/${id}`);
        fetchProducts(); // Refresh tabel
      } catch (err) {
        alert("Gagal menghapus data");
        console.error(err);
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("accessToken");
    window.location.href = "/login";
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h2>Manajemen Produk </h2>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>

      <div style={styles.content}>
        {/* Form CRUD */}
        <div style={styles.card}>
          <h3>{editId ? "Edit Produk" : "Tambah Produk Baru"}</h3>
          <form onSubmit={handleSubmit} style={styles.form}>
            <input
              type="text"
              placeholder="Nama Produk"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              style={styles.input}
            />
            <input
              type="number"
              placeholder="Harga"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              required
              style={styles.input}
            />
            <textarea
              placeholder="Deskripsi"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              style={{ ...styles.input, minHeight: "80px" }}
            />
            <div style={styles.buttonGroup}>
              <button type="submit" disabled={loading} style={styles.submitBtn}>
                {loading
                  ? "Menyimpan..."
                  : editId
                    ? "Update Data"
                    : "Simpan Data"}
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditId(null);
                    setForm({ name: "", price: "", description: "" });
                  }}
                  style={styles.cancelBtn}
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Tabel Data */}
        <div style={styles.card}>
          <h3>Daftar Produk</h3>
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>ID</th>
                <th style={styles.th}>Nama</th>
                <th style={styles.th}>Harga</th>
                <th style={styles.th}>Deskripsi</th>
                <th style={styles.th}>Aksi</th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan="5"
                    style={{ textAlign: "center", padding: "20px" }}
                  >
                    Belum ada data produk.
                  </td>
                </tr>
              ) : (
                products.map((p) => (
                  <tr key={p.id}>
                    <td style={styles.td}>{p.id}</td>
                    <td style={styles.td}>{p.name}</td>
                    <td style={styles.td}>
                      Rp {Number(p.price).toLocaleString("id-ID")}
                    </td>
                    <td style={styles.td}>{p.description}</td>
                    <td style={styles.td}>
                      <button
                        onClick={() => handleEdit(p)}
                        style={styles.actionBtnEdit}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        style={styles.actionBtnDelete}
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

// --- Styling Sederhana biar Keren ---
const styles = {
  container: {
    fontFamily: "sans-serif",
    padding: "20px",
    backgroundColor: "#f0f2f5",
    minHeight: "100vh",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "20px",
    backgroundColor: "white",
    padding: "15px 20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  logoutBtn: {
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "8px 16px",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  content: { display: "flex", gap: "20px", flexDirection: "column" },
  card: {
    backgroundColor: "white",
    padding: "20px",
    borderRadius: "8px",
    boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "10px",
    marginTop: "15px",
  },
  input: {
    padding: "10px",
    border: "1px solid #ccc",
    borderRadius: "4px",
    fontSize: "14px",
  },
  buttonGroup: { display: "flex", gap: "10px" },
  submitBtn: {
    flex: 1,
    backgroundColor: "#28a745",
    color: "white",
    border: "none",
    padding: "10px",
    borderRadius: "4px",
    cursor: "pointer",
    fontWeight: "bold",
  },
  cancelBtn: {
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    padding: "10px 20px",
    borderRadius: "4px",
    cursor: "pointer",
  },
  table: { width: "100%", borderCollapse: "collapse", marginTop: "15px" },
  th: {
    borderBottom: "2px solid #ddd",
    padding: "12px",
    textAlign: "left",
    backgroundColor: "#f8f9fa",
  },
  td: { borderBottom: "1px solid #ddd", padding: "12px" },
  actionBtnEdit: {
    backgroundColor: "#ffc107",
    color: "#000",
    border: "none",
    padding: "6px 12px",
    borderRadius: "4px",
    cursor: "pointer",
    marginRight: "5px",
  },
  actionBtnDelete: {
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    padding: "6px 12px",
    borderRadius: "4px",
    cursor: "pointer",
  },
};

export default Products;
