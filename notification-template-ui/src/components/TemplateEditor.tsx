import { useEffect, useRef, useState } from "react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import "bootstrap/dist/css/bootstrap.min.css";

import {
  getTemplates,
  createTemplate,
  updateTemplate,
  deleteTemplate,
  searchTemplates
} from "../axois/AxoisInstance"

type Mode = "SMS" | "EMAIL" | "PUSH";

const EMAIL_MODULES = {
  toolbar: [
    [{ font: [] }, { size: [] }],
    ["bold", "italic", "underline"],
    [{ color: [] }, { background: [] }],
    [{ align: [] }],
    [{ list: "ordered" }, { list: "bullet" }],
    ["image"],
    ["clean"]
  ]
};

const PUSH_MODULES = {
  toolbar: [
    ["bold", "italic"],
    [{ color: [] }],
    ["image"]
  ]
};

export default function TemplateEditor() {
  const quillRef = useRef<any>(null);

  const [title, setTitle] = useState("");
  const [mode, setMode] = useState<Mode>("EMAIL");
  const [content, setContent] = useState("");
  const [templates, setTemplates] = useState<any[]>([]);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [searchTitle, setSearchTitle] = useState("");
  const [searchMode, setSearchMode] = useState("");


  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    const res = await getTemplates();
    setTemplates(res.data);
  };

  const resetEditor = () => {
    setTitle("");
    setContent("");
    setMode("EMAIL");
    setEditingId(null);
  };

  const handleSearch = async () => {
    const res = await searchTemplates(searchTitle, searchMode);
    setTemplates(res.data);
  };

  const handleResetSearch = async () => {
    setSearchTitle("");
    setSearchMode("");
    await loadTemplates();
  };


  const handleSave = async () => {
    if (!title.trim()) {
      alert("Template title is required");
      return;
    }

    if (mode === "SMS" && content.length > 160) {
      alert("SMS exceeds 160 characters");
      return;
    }

    const payload = { title, mode, content };

    if (editingId) {
      await updateTemplate(editingId, payload);
    } else {
      await createTemplate(payload);
    }

    await loadTemplates();
    resetEditor();
  };

  const handleEdit = (tpl: any) => {
    setEditingId(tpl.id);
    setTitle(tpl.title);
    setMode(tpl.mode);
    setContent(tpl.content);
  };

  const handleDelete = async (id: number) => {
    if (confirm("Delete this template?")) {
      await deleteTemplate(id);
      await loadTemplates();
    }
  };

  const insertPlaceholder = (key: string) => {
    const placeholder = `{{${key}}}`;

    if (mode === "SMS") {
      setContent((prev) => prev + " " + placeholder);
      return;
    }

    const editor = quillRef.current?.getEditor();
    const range = editor?.getSelection();

    if (range) {
      editor?.insertText(range.index, placeholder);
    }
  };

  return (
    <div className="container-fluid px-4 py-3">
      <h3 className="mb-4">Notification Template Editor</h3>

      <div className="row">
        {/* LEFT SIDE — EDITOR */}
        <div className="col-md-8">
          <div className="card mb-3">
            <div className="card-body">
              <input
                className="form-control mb-3"
                placeholder="Template title"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />

              <select
                className="form-select mb-3"
                value={mode}
                onChange={(e) => setMode(e.target.value as Mode)}
              >
                <option value="SMS">SMS</option>
                <option value="EMAIL">EMAIL</option>
                <option value="PUSH">PUSH</option>
              </select>

              <div className="mb-3 d-flex flex-wrap gap-2">
                {["name", "amount", "date", "orderId"].map((p) => (
                  <button
                    key={p}
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => insertPlaceholder(p)}
                  >
                    {`{{${p}}}`}
                  </button>
                ))}
              </div>

              {mode === "SMS" ? (
                <textarea
                  className="form-control"
                  rows={6}
                  placeholder="Enter SMS text"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              ) : (
                <ReactQuill
                  ref={quillRef}
                  theme="snow"
                  value={content}
                  modules={mode === "EMAIL" ? EMAIL_MODULES : PUSH_MODULES}
                  onChange={(html: string) => setContent(html)}
                  style={{ height: 220, marginBottom: 50 }}
                />
              )}

              <div className="mt-3">
                <button
                  className="btn btn-primary me-2"
                  onClick={handleSave}
                >
                  {editingId ? "Update Template" : "Save Template"}
                </button>
                <button
                  className="btn btn-secondary"
                  onClick={resetEditor}
                >
                  New / Clear
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT SIDE — PREVIEW + SAVED */}
        <div className="col-md-4">
          <div className="card mb-3">
            <div className="card-header">Preview</div>
            <div className="card-body">
              {mode === "SMS" ? (
                <pre className="mb-0">{content}</pre>
              ) : (
                <div
                  dangerouslySetInnerHTML={{ __html: content }}
                />
              )}
            </div>
          </div>

        </div>
      </div>
      <div className="row">
        {/* search */}
        <div className="card col-md-8">
          <div className="card-header">Saved Templates</div>

          <div className="card-body fixed-panel">

            {/* SEARCH SECTION */}
            <input
              className="form-control mb-2"
              placeholder="Search by title"
              value={searchTitle}
              onChange={(e) => setSearchTitle(e.target.value)}
            />

            <select
              className="form-select mb-2"
              value={searchMode}
              onChange={(e) => setSearchMode(e.target.value)}
            >
              <option value="">All Modes</option>
              <option value="SMS">SMS</option>
              <option value="EMAIL">EMAIL</option>
              <option value="PUSH">PUSH</option>
            </select>

            <div className="d-flex mb-3">
              <button
                className="btn btn-sm btn-primary me-2"
                onClick={handleSearch}
              >
                Search
              </button>
              <button
                className="btn btn-sm btn-secondary"
                onClick={handleResetSearch}
              >
                Reset
              </button>
            </div>

            {/* TEMPLATE LIST */}
            <ul className="list-group list-group-flush">
              {templates.length === 0 && (
                <li className="list-group-item text-muted">
                  No templates found
                </li>
              )}

              {templates.map((t) => (
                <li key={t.id} className="list-group-item">
                  <div className="fw-bold">{t.title}</div>
                  <div className="small text-muted mb-2">{t.mode}</div>
                  <div className="d-flex gap-2">
                    <button
                      className="btn btn-sm btn-outline-primary"
                      onClick={() => handleEdit(t)}
                    >
                      Edit
                    </button>
                    <button
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => handleDelete(t.id)}
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
