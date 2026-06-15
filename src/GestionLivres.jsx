import { useState, useMemo } from "react";
import { Search, Plus, Pencil, Trash2, BookOpen, X, Library } from "lucide-react";

const COLORS = {
  canvas: "#EFE6D5",
  panel: "#FBF7EE",
  ink: "#2E2A25",
  inkSoft: "#867A69",
  green: "#2F4A3E",
  greenDark: "#21352C",
  brass: "#BD8F3D",
  brassLight: "#EEDDB8",
  rust: "#A2483A",
  rustDark: "#7E372C",
  border: "#DCD0B8",
};

const CATEGORIES = [
  "Roman",
  "Science-fiction",
  "Poésie",
  "Histoire",
  "Biographie",
  "Essai",
  "Jeunesse",
  "Autre",
];

const CATEGORY_CODES = {
  Roman: "840",
  "Science-fiction": "813",
  Poésie: "811",
  Histoire: "944",
  Biographie: "920",
  Essai: "100",
  Jeunesse: "028",
  Autre: "000",
};

const SEED_BOOKS = [
  { id: 1, title: "Les Misérables", author: "Victor Hugo", category: "Roman", year: 1862 },
  { id: 2, title: "Le Petit Prince", author: "Antoine de Saint-Exupéry", category: "Jeunesse", year: 1943 },
  { id: 3, title: "Les Fleurs du Mal", author: "Charles Baudelaire", category: "Poésie", year: 1857 },
  { id: 4, title: "1984", author: "George Orwell", category: "Science-fiction", year: 1949 },
  { id: 5, title: "Le Tour du Monde en 80 Jours", author: "Jules Verne", category: "Roman", year: 1873 },
  { id: 6, title: "Une brève histoire du temps", author: "Stephen Hawking", category: "Essai", year: 1988 },
];

function callNumber(book) {
  const prefix = CATEGORY_CODES[book.category] || "000";
  return `${prefix}.${String(book.id).padStart(3, "0")}`;
}

const emptyForm = { title: "", author: "", category: CATEGORIES[0], year: "" };

export default function GestionLivres() {
  const [books, setBooks] = useState(SEED_BOOKS);
  const [nextId, setNextId] = useState(SEED_BOOKS.length + 1);
  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Toutes");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm);
  const [formError, setFormError] = useState("");

  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredBooks = useMemo(() => {
    const q = query.trim().toLowerCase();
    return books.filter((b) => {
      const matchesQuery =
        !q ||
        b.title.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q);
      const matchesCategory =
        categoryFilter === "Toutes" || b.category === categoryFilter;
      return matchesQuery && matchesCategory;
    });
  }, [books, query, categoryFilter]);

  function openAddModal() {
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
    setModalOpen(true);
  }

  function openEditModal(book) {
    setEditingId(book.id);
    setFormData({
      title: book.title,
      author: book.author,
      category: book.category,
      year: String(book.year),
    });
    setFormError("");
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setEditingId(null);
    setFormData(emptyForm);
    setFormError("");
  }

  function handleChange(field, value) {
    setFormData((prev) => ({ ...prev, [field]: value }));
  }

  function handleSubmit(e) {
    e.preventDefault();
    const title = formData.title.trim();
    const author = formData.author.trim();
    const yearNum = Number(formData.year);

    if (!title || !author) {
      setFormError("Le titre et l'auteur sont obligatoires.");
      return;
    }
    if (!formData.year || !Number.isInteger(yearNum) || yearNum < 0 || yearNum > 2100) {
      setFormError("Indiquez une année valide (entre 0 et 2100).");
      return;
    }

    if (editingId !== null) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === editingId
            ? { ...b, title, author, category: formData.category, year: yearNum }
            : b
        )
      );
    } else {
      setBooks((prev) => [
        ...prev,
        { id: nextId, title, author, category: formData.category, year: yearNum },
      ]);
      setNextId((n) => n + 1);
    }
    closeModal();
  }

  function confirmDelete() {
    if (deleteTarget) {
      setBooks((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      setDeleteTarget(null);
    }
  }

  return (
    <div className="min-h-screen w-full" style={{ background: COLORS.canvas }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,500;0,9..144,600;0,9..144,700;1,9..144,500&family=Inter:wght@400;500;600&family=IBM+Plex+Mono:wght@500;600&display=swap');

        .gl-root { font-family: 'Inter', sans-serif; }
        .gl-display { font-family: 'Fraunces', serif; }
        .gl-mono { font-family: 'IBM Plex Mono', monospace; }

        .gl-card {
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .gl-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 10px 25px -10px rgba(46, 42, 37, 0.35);
        }

        .gl-hole {
          position: absolute;
          top: 10px;
          left: 50%;
          transform: translateX(-50%);
          width: 14px;
          height: 14px;
          border-radius: 50%;
          background: ${COLORS.canvas};
          border: 1px solid ${COLORS.border};
          box-shadow: inset 0 1px 2px rgba(46,42,37,0.15);
        }

        .gl-tab {
          position: absolute;
          top: -10px;
          right: 16px;
          transform: rotate(3deg);
          box-shadow: 0 2px 6px rgba(46,42,37,0.25);
        }

        .gl-icon-btn {
          transition: background 0.15s ease, color 0.15s ease;
        }
      `}</style>

      <div className="gl-root max-w-6xl mx-auto px-4 sm:px-8 py-10">
        {/* Header */}
        <header className="mb-10">
          <div
            className="inline-flex items-center gap-2 px-3 py-1.5 rounded-sm mb-4"
            style={{ background: COLORS.green }}
          >
            <Library size={14} color={COLORS.brassLight} />
            <span
              className="gl-mono text-xs font-semibold uppercase tracking-widest"
              style={{ color: COLORS.brassLight, letterSpacing: "0.15em" }}
            >
              Fichier des ouvrages
            </span>
          </div>
          <h1
            className="gl-display text-4xl sm:text-5xl font-bold"
            style={{ color: COLORS.ink }}
          >
            Catalogue de la bibliothèque
          </h1>
          <p className="mt-2 text-sm" style={{ color: COLORS.inkSoft }}>
            {books.length} ouvrage{books.length !== 1 ? "s" : ""} répertorié
            {books.length !== 1 ? "s" : ""} au tiroir
          </p>
        </header>

        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2"
              style={{ color: COLORS.inkSoft }}
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Rechercher par titre ou auteur..."
              className="w-full pl-10 pr-4 py-2.5 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
              style={{ background: COLORS.panel, borderColor: COLORS.border, color: COLORS.ink }}
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2.5 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
            style={{ background: COLORS.panel, borderColor: COLORS.border, color: COLORS.ink }}
          >
            <option value="Toutes">Toutes les catégories</option>
            {CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <button
            onClick={openAddModal}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-md text-sm font-semibold shadow-sm transition-opacity hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-amber-600"
            style={{ background: COLORS.green, color: COLORS.brassLight }}
          >
            <Plus size={16} />
            Nouveau livre
          </button>
        </div>

        {/* Grid or empty state */}
        {filteredBooks.length === 0 ? (
          <div
            className="text-center py-16 rounded-md border-2 border-dashed"
            style={{ borderColor: COLORS.border }}
          >
            <BookOpen size={32} className="mx-auto mb-3" style={{ color: COLORS.inkSoft }} />
            <p className="gl-display text-lg font-semibold" style={{ color: COLORS.ink }}>
              Le tiroir est vide
            </p>
            <p className="text-sm mt-1" style={{ color: COLORS.inkSoft }}>
              {books.length === 0
                ? "Ajoutez votre premier ouvrage au catalogue."
                : "Aucun ouvrage ne correspond à votre recherche."}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBooks.map((book) => (
              <div
                key={book.id}
                className="gl-card relative rounded-md border shadow-sm p-5 pt-9"
                style={{ background: COLORS.panel, borderColor: COLORS.border }}
              >
                <div className="gl-hole" />
                <div
                  className="gl-tab gl-mono text-xs font-semibold px-2 py-1 rounded-sm"
                  style={{ background: COLORS.brass, color: "#fff" }}
                >
                  {callNumber(book)}
                </div>

                <h3
                  className="gl-display text-xl font-semibold mb-1 leading-snug"
                  style={{ color: COLORS.ink }}
                >
                  {book.title}
                </h3>
                <p className="text-sm italic mb-4" style={{ color: COLORS.inkSoft }}>
                  {book.author}
                </p>

                <div className="flex items-center gap-2 mb-4 flex-wrap">
                  <span
                    className="text-xs font-semibold px-2.5 py-1 rounded-full"
                    style={{ background: COLORS.brassLight, color: COLORS.greenDark }}
                  >
                    {book.category}
                  </span>
                  <span
                    className="gl-mono text-xs px-2 py-1 rounded-full border"
                    style={{ color: COLORS.inkSoft, borderColor: COLORS.border }}
                  >
                    {book.year}
                  </span>
                </div>

                <div
                  className="flex justify-end gap-2 pt-3"
                  style={{ borderTop: `1px dashed ${COLORS.border}` }}
                >
                  <button
                    onClick={() => openEditModal(book)}
                    aria-label={`Modifier ${book.title}`}
                    className="gl-icon-btn p-2 rounded-md hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    style={{ color: COLORS.green }}
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    onClick={() => setDeleteTarget(book)}
                    aria-label={`Supprimer ${book.title}`}
                    className="gl-icon-btn p-2 rounded-md hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-amber-600"
                    style={{ color: COLORS.rust }}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Add / Edit modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(46, 42, 37, 0.5)" }}
        >
          <div
            className="gl-root relative w-full max-w-md rounded-md p-6 pt-9 shadow-xl"
            style={{ background: COLORS.panel }}
          >
            <div className="gl-hole" />
            <button
              onClick={closeModal}
              aria-label="Fermer"
              className="absolute top-4 right-4 p-1 rounded-md hover:bg-amber-100 focus:outline-none focus:ring-2 focus:ring-amber-600"
              style={{ color: COLORS.inkSoft }}
            >
              <X size={18} />
            </button>

            <h2 className="gl-display text-2xl font-semibold mb-1" style={{ color: COLORS.ink }}>
              {editingId !== null ? "Modifier la fiche" : "Nouvelle fiche"}
            </h2>
            <p className="text-sm mb-5" style={{ color: COLORS.inkSoft }}>
              {editingId !== null
                ? "Mettez à jour les informations de cet ouvrage."
                : "Renseignez les informations de l'ouvrage à ajouter."}
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: COLORS.inkSoft }}>
                  Titre
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => handleChange("title", e.target.value)}
                  className="w-full px-3 py-2 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  style={{ background: "#fff", borderColor: COLORS.border, color: COLORS.ink }}
                  placeholder="Ex. Les Misérables"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: COLORS.inkSoft }}>
                  Auteur
                </label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => handleChange("author", e.target.value)}
                  className="w-full px-3 py-2 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                  style={{ background: "#fff", borderColor: COLORS.border, color: COLORS.ink }}
                  placeholder="Ex. Victor Hugo"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: COLORS.inkSoft }}>
                    Catégorie
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => handleChange("category", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-amber-600"
                    style={{ background: "#fff", borderColor: COLORS.border, color: COLORS.ink }}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wide mb-1.5" style={{ color: COLORS.inkSoft }}>
                    Année
                  </label>
                  <input
                    type="number"
                    value={formData.year}
                    onChange={(e) => handleChange("year", e.target.value)}
                    className="w-full px-3 py-2 rounded-md border text-sm focus:outline-none focus:ring-2 focus:ring-amber-600 gl-mono"
                    style={{ background: "#fff", borderColor: COLORS.border, color: COLORS.ink }}
                    placeholder="Ex. 1862"
                  />
                </div>
              </div>

              {formError && (
                <p className="text-sm font-medium" style={{ color: COLORS.rust }}>
                  {formError}
                </p>
              )}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="px-4 py-2 rounded-md text-sm font-semibold border focus:outline-none focus:ring-2 focus:ring-amber-600"
                  style={{ borderColor: COLORS.border, color: COLORS.ink, background: "#fff" }}
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-md text-sm font-semibold shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-amber-600"
                  style={{ background: COLORS.green, color: COLORS.brassLight }}
                >
                  {editingId !== null ? "Enregistrer" : "Ajouter au catalogue"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(46, 42, 37, 0.5)" }}
        >
          <div
            className="gl-root w-full max-w-sm rounded-md p-6 shadow-xl"
            style={{ background: COLORS.panel }}
          >
            <h2 className="gl-display text-xl font-semibold mb-2" style={{ color: COLORS.ink }}>
              Retirer cette fiche ?
            </h2>
            <p className="text-sm mb-6" style={{ color: COLORS.inkSoft }}>
              « {deleteTarget.title} » sera définitivement retiré du catalogue.
              Cette action est irréversible.
            </p>
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-md text-sm font-semibold border focus:outline-none focus:ring-2 focus:ring-amber-600"
                style={{ borderColor: COLORS.border, color: COLORS.ink, background: "#fff" }}
              >
                Annuler
              </button>
              <button
                onClick={confirmDelete}
                className="px-4 py-2 rounded-md text-sm font-semibold shadow-sm hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-amber-600"
                style={{ background: COLORS.rustDark, color: "#fff" }}
              >
                Supprimer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}