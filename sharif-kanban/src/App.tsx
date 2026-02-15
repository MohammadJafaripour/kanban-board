import React, { useEffect, useState } from "react";

// Simple Kanban App (React + TypeScript, single-file)

// -------------------- Types --------------------
type ID = string;

export const PRIORITY = {
  Low: "low",
  Medium: "medium",
  High: "high",
} as const;
export type Priority = typeof PRIORITY[keyof typeof PRIORITY];

type Label = { id: ID; name: string };

type Task = {
  id: ID;
  title: string;
  description?: string;
  labels: Label[];
  priority: Priority;
  createdAt: number;
};

type Column = { id: ID; title: string; taskIds: ID[] };

type BoardState = {
  columns: Column[];
  tasks: Record<ID, Task>;
  darkMode: boolean;
};

// -------------------- Helpers --------------------
const uid = (prefix = "id") => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 10000)}`;

const LS_KEY = "kanban_v1_exercise";

const defaultBoard = (): BoardState => {
  const t1: Task = {
    id: uid("t"),
    title: "Welcome — example task",
    description: "Edit me or create new tasks. This board is saved in localStorage.",
    labels: [{ id: uid("l"), name: "example" }],
    priority: PRIORITY.Medium,
    createdAt: Date.now(),
  };
  const t2: Task = {
    id: uid("t"),
    title: "Design wireframe",
    description: "Sketch the UI based on requirements.",
    labels: [{ id: uid("l"), name: "ui" }],
    priority: PRIORITY.High,
    createdAt: Date.now() - 1000 * 60 * 60,
  };
  const col1: Column = { id: uid("c"), title: "To Do", taskIds: [t1.id, t2.id] };
  const col2: Column = { id: uid("c"), title: "Doing", taskIds: [] };
  const col3: Column = { id: uid("c"), title: "Done", taskIds: [] };
  return {
    columns: [col1, col2, col3],
    tasks: { [t1.id]: t1, [t2.id]: t2 },
    darkMode: false,
  };
};

// -------------------- Small UI components --------------------
function Modal({
  children,
  open,
  title,
  onClose,
}: {
  children: React.ReactNode;
  open: boolean;
  title?: string;
  onClose: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-2xl rounded-lg bg-white dark:bg-slate-800 p-4 shadow-lg">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-100">{title}</h3>
          <button onClick={onClose} className="text-slate-600 dark:text-slate-300">
            ✕
          </button>
        </div>
        <div>{children}</div>
      </div>
    </div>
  );
}

function LabelBadge({ name }: { name: string }) {
  return <span className="px-2 py-0.5 rounded-md text-xs bg-slate-100 dark:bg-slate-700 mr-1">{name}</span>;
}

// -------------------- Main App --------------------
export default function App() {
  const [board, setBoard] = useState<BoardState>(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) return JSON.parse(raw) as BoardState;
    } catch (e) {
      // ignore
    }
    return defaultBoard();
  });

  // UI states
  const [search, setSearch] = useState("");
  const [filterLabel, setFilterLabel] = useState<string | null>(null);
  const [filterPriority, setFilterPriority] = useState<Priority | "all">("all");
  const [sortBy, setSortBy] = useState<"none" | "created" | "priority">("none");

  // Modal state
  const [taskModalOpen, setTaskModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<ID | null>(null);

  const [columnModalOpen, setColumnModalOpen] = useState(false);
  const [editingColumnId, setEditingColumnId] = useState<ID | null>(null);
  const [newColumnTitle, setNewColumnTitle] = useState("");

  // ephemeral form state for task modal
  const [formTitle, setFormTitle] = useState("");
  const [formDesc, setFormDesc] = useState("");
  const [formLabels, setFormLabels] = useState("");
  const [formPriority, setFormPriority] = useState<Priority>(PRIORITY.Medium);
  const [formColumnId, setFormColumnId] = useState<ID | null>(null);

  // Sync to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(board));
    } catch (e) {
      console.error("Failed to save board", e);
    }
  }, [board]);

  // Dark mode body class
  useEffect(() => {
    if (board.darkMode) document.documentElement.classList.add("dark");
    else document.documentElement.classList.remove("dark");
  }, [board.darkMode]);

  // Derived labels list
  const allLabels = React.useMemo(() => {
    const map = new Map<string, string>();
    Object.values(board.tasks).forEach((t) => t.labels.forEach((l) => map.set(l.id, l.name)));
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [board.tasks]);

  // Open create task modal
  const openCreateTask = (columnId: ID | null = null) => {
    setEditingTaskId(null);
    setFormTitle("");
    setFormDesc("");
    setFormLabels("");
    setFormPriority(PRIORITY.Medium);
    setFormColumnId(columnId ?? (board.columns[0] ? board.columns[0].id : null));
    setTaskModalOpen(true);
  };

  // Open edit task modal
  const openEditTask = (taskId: ID, columnId?: ID) => {
    const t = board.tasks[taskId];
    if (!t) return;
    setEditingTaskId(taskId);
    setFormTitle(t.title);
    setFormDesc(t.description ?? "");
    setFormLabels(t.labels.map((l) => l.name).join(", "));
    setFormPriority(t.priority);
    setFormColumnId(columnId ?? findTaskColumn(taskId));
    setTaskModalOpen(true);
  };

  const findTaskColumn = (taskId: ID) => board.columns.find((c) => c.taskIds.includes(taskId))?.id ?? null;

  const saveTaskFromForm = () => {
    if (!formTitle.trim() || !formColumnId) return alert("عنوان وظیفه لازم است");
    const labelNames = formLabels
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const labels: Label[] = labelNames.map((n) => ({ id: uid("l"), name: n }));

    if (editingTaskId) {
      // edit existing
      setBoard((b) => {
        const t = b.tasks[editingTaskId];
        if (!t) return b;
        const newTask: Task = { ...t, title: formTitle, description: formDesc, labels, priority: formPriority };
        const tasks = { ...b.tasks, [editingTaskId]: newTask };
        // move column if changed
        let columns = b.columns.map((c) => ({ ...c }));
        const from = columns.find((c) => c.taskIds.includes(editingTaskId));
        if (from && from.id !== formColumnId) {
          from.taskIds = from.taskIds.filter((id) => id !== editingTaskId);
          const to = columns.find((c) => c.id === formColumnId);
          to?.taskIds.unshift(editingTaskId);
        }
        return { ...b, tasks, columns };
      });
    } else {
      // create new
      const id = uid("t");
      const newTask: Task = { id, title: formTitle, description: formDesc, labels, priority: formPriority, createdAt: Date.now() };
      setBoard((b) => {
        const tasks = { ...b.tasks, [id]: newTask };
        const columns = b.columns.map((c) => ({ ...c }));
        const col = columns.find((c) => c.id === formColumnId);
        if (col) col.taskIds.unshift(id);
        else columns[0].taskIds.unshift(id);
        return { ...b, tasks, columns };
      });
    }
    setTaskModalOpen(false);
  };

  const deleteTask = (taskId: ID) => {
    if (!confirm("آیا از حذف این وظیفه مطمئن هستید؟")) return;
    setBoard((b) => {
      const tasks = { ...b.tasks };
      delete tasks[taskId];
      const columns = b.columns.map((c) => ({ ...c, taskIds: c.taskIds.filter((id) => id !== taskId) }));
      return { ...b, tasks, columns };
    });
  };

  // Columns CRUD
  const createColumn = (title: string) => {
    const id = uid("c");
    setBoard((b) => ({ ...b, columns: [...b.columns, { id, title, taskIds: [] }] }));
  };

  const saveColumn = () => {
    if (!newColumnTitle.trim()) return alert("عنوان ستون کامل نیست");
    if (editingColumnId) {
      setBoard((b) => ({ ...b, columns: b.columns.map((c) => (c.id === editingColumnId ? { ...c, title: newColumnTitle } : c)) }));
    } else createColumn(newColumnTitle);
    setNewColumnTitle("");
    setEditingColumnId(null);
    setColumnModalOpen(false);
  };

  const deleteColumn = (columnId: ID) => {
    if (!confirm("با حذف ستون، وظایف داخل آن حذف خواهند شد. ادامه می‌دهید؟")) return;
    setBoard((b) => {
      const columns = b.columns.filter((c) => c.id !== columnId);
      const removing = b.columns.find((c) => c.id === columnId);
      const tasks = { ...b.tasks };
      if (removing) removing.taskIds.forEach((tid) => delete tasks[tid]);
      return { ...b, columns, tasks };
    });
  };

  // Drag & Drop handlers
  const onDragStartTask = (e: React.DragEvent, taskId: ID, fromColumnId: ID) => {
    e.dataTransfer.setData("text/plain", JSON.stringify({ taskId, fromColumnId }));
    e.dataTransfer.effectAllowed = "move";
  };

  const onDropToColumn = (e: React.DragEvent, toColumnId: ID) => {
    e.preventDefault();
    try {
      const raw = e.dataTransfer.getData("text/plain");
      const { taskId, fromColumnId } = JSON.parse(raw);
      if (!taskId) return;
      setBoard((b) => {
        if (!(taskId in b.tasks)) return b;
        const columns = b.columns.map((c) => ({ ...c, taskIds: [...c.taskIds] }));
        const from = columns.find((c) => c.id === fromColumnId);
        const to = columns.find((c) => c.id === toColumnId);
        if (!from || !to) return b;
        // remove from origin
        from.taskIds = from.taskIds.filter((id) => id !== taskId);
        // insert to beginning of destination
        to.taskIds = [taskId, ...to.taskIds];
        return { ...b, columns };
      });
    } catch (err) {
      // ignore
    }
  };

  const onDragOverColumn = (e: React.DragEvent) => e.preventDefault();

  // Search/filter/sort helpers
  function matchesFilters(t: Task) {
    if (search) {
      const s = search.toLowerCase();
      if (!(`${t.title} ${t.description ?? ""}`.toLowerCase().includes(s))) return false;
    }
    if (filterLabel) if (!t.labels.some((l) => l.name === filterLabel)) return false;
    if (filterPriority !== "all") if (t.priority !== filterPriority) return false;
    return true;
  }

  function sortTasks(arr: Task[]) {
    if (sortBy === "none") return arr;
    if (sortBy === "created") return arr.slice().sort((a, b) => b.createdAt - a.createdAt);
    if (sortBy === "priority") {
      const weight = (p: Priority) => (p === PRIORITY.High ? 2 : p === PRIORITY.Medium ? 1 : 0);
      return arr.slice().sort((a, b) => weight(b.priority) - weight(a.priority));
    }
    return arr;
  }

  // UI rendering functions
  const renderTask = (taskId: ID) => {
    const t = board.tasks[taskId];
    if (!t) return null;
    if (!matchesFilters(t)) return null;
    return (
      <div
        key={t.id}
        draggable
        onDragStart={(e) => onDragStartTask(e, t.id, findTaskColumn(t.id) ?? "")}
        className="bg-white dark:bg-slate-700 p-3 rounded-md shadow-sm mb-3 cursor-grab"
      >
        <div className="flex items-start justify-between">
          <div>
            <h4 className="font-semibold text-slate-800 dark:text-slate-100">{t.title}</h4>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">{t.description}</p>
            <div className="mt-2 flex items-center flex-wrap">
              {t.labels.map((l) => (
                <LabelBadge key={l.id} name={l.name} />
              ))}
            </div>
          </div>
          <div className="text-right ml-2">
            <div className="text-xs text-slate-500 dark:text-slate-300">{new Date(t.createdAt).toLocaleString()}</div>
            <div className="mt-2">
              <span
                className={`px-2 py-1 rounded text-xs ${t.priority === PRIORITY.High ? "bg-red-200 text-red-800" : t.priority === PRIORITY.Medium ? "bg-yellow-200 text-yellow-800" : "bg-green-200 text-green-800"
                  }`}
              >
                {t.priority}
              </span>
            </div>
            <div className="mt-2 flex gap-1 justify-end">
              <button onClick={() => openEditTask(t.id)} className="text-sm px-2 py-1 rounded border">
                ویرایش
              </button>
              <button onClick={() => deleteTask(t.id)} className="text-sm px-2 py-1 rounded border text-red-600">
                حذف
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-12 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
      <div className="max-w-7xl mx-auto p-4">
        <header className="flex items-center justify-between mb-4">
          <div>
            <h1 className="text-2xl font-bold">تمرین کانبان — وب‌برنامه‌سازی</h1>
            <p className="text-sm text-slate-600 dark:text-slate-300">اپلیکیشن نمونه برای تحویل تمرین. تغییرات در localStorage ذخیره می‌شود.</p>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={() => setBoard((b) => ({ ...b, darkMode: !b.darkMode }))} className="px-3 py-1 rounded border">
              {board.darkMode ? "حالت روشن" : "حالت تاریک"}
            </button>
            <button onClick={() => openCreateTask(null)} className="px-3 py-1 rounded bg-indigo-600 text-white">
              وظیفه جدید
            </button>
            <button
              onClick={() => {
                setColumnModalOpen(true);
                setEditingColumnId(null);
                setNewColumnTitle("");
              }}
              className="px-3 py-1 rounded border"
            >
              ستون جدید
            </button>
            <button
              onClick={() => {
                if (confirm("آیا می‌خواهید بُرد بازنشانی شود؟ همه داده‌ها پاک می‌شوند.")) {
                  localStorage.removeItem(LS_KEY);
                  setBoard(defaultBoard());
                }
              }}
              className="px-3 py-1 rounded border text-red-600"
            >
              بازنشانی
            </button>
          </div>
        </header>

        {/* Controls: Search / Filter / Sort */}
        <div className="mb-4 flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex items-center gap-2 w-full md:w-1/2">
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="جستجو بر اساس عنوان یا توضیحات" className="w-full p-2 rounded border bg-white dark:bg-slate-800" />
          </div>
          <div className="flex items-center gap-2">
            <select value={filterLabel ?? ""} onChange={(e) => setFilterLabel(e.target.value || null)} className="p-2 rounded border bg-white dark:bg-slate-800">
              <option value="">فیلتر برچسب — همه</option>
              {allLabels.map((l) => (
                <option key={l.id} value={l.name}>
                  {l.name}
                </option>
              ))}
            </select>
            <select value={filterPriority} onChange={(e) => setFilterPriority(e.target.value as any)} className="p-2 rounded border bg-white dark:bg-slate-800">
              <option value="all">اولویت — همه</option>
              <option value={PRIORITY.High}>high</option>
              <option value={PRIORITY.Medium}>medium</option>
              <option value={PRIORITY.Low}>low</option>
            </select>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} className="p-2 rounded border bg-white dark:bg-slate-800">
              <option value="none">مرتب‌سازی — پیش‌فرض</option>
              <option value="created">تاریخ (جدیدترین)</option>
              <option value="priority">اولویت (high → low)</option>
            </select>
          </div>
        </div>

        {/* Board columns */}
        <div className="overflow-x-auto">
          <div className="flex gap-4 pb-8">
            {board.columns.map((col) => (
              <div key={col.id} className="min-w-[280px] max-w-xs flex-shrink-0">
                <div className="bg-transparent">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">
                      {col.title} <span className="text-sm text-slate-500">({col.taskIds.length})</span>
                    </h3>
                    <div className="flex gap-1">
                      <button
                        onClick={() => {
                          setEditingColumnId(col.id);
                          setNewColumnTitle(col.title);
                          setColumnModalOpen(true);
                        }}
                        className="px-2 py-1 text-sm border rounded"
                      >
                        ویرایش
                      </button>
                      <button onClick={() => deleteColumn(col.id)} className="px-2 py-1 text-sm border text-red-600 rounded">
                        حذف
                      </button>
                    </div>
                  </div>
                  <div onDragOver={onDragOverColumn} onDrop={(e) => onDropToColumn(e, col.id)} className="p-2 rounded min-h-[120px] bg-slate-100 dark:bg-slate-800">
                    <div className="mb-2 flex justify-between">
                      <button onClick={() => openCreateTask(col.id)} className="text-sm px-2 py-1 rounded border">
                        وظیفه جدید
                      </button>
                    </div>
                    <div>
                      {sortTasks(col.taskIds.map((id) => board.tasks[id]).filter(Boolean) as Task[]).map((t) => (
                        <div key={t.id}>{renderTask(t.id)}</div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Footnote */}
        <footer className="mt-6 text-sm text-slate-600 dark:text-slate-300">این فایل بر اساس تمرین ارسال‌شده طراحی شده است.</footer>
      </div>

      {/* Task Modal */}
      <Modal open={taskModalOpen} title={editingTaskId ? "ویرایش وظیفه" : "وظیفه جدید"} onClose={() => setTaskModalOpen(false)}>
        <div className="space-y-2">
          <div>
            <label className="block text-sm">عنوان</label>
            <input value={formTitle} onChange={(e) => setFormTitle(e.target.value)} className="w-full p-2 rounded border bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-sm">توضیحات</label>
            <textarea value={formDesc} onChange={(e) => setFormDesc(e.target.value)} className="w-full p-2 rounded border bg-white dark:bg-slate-800" />
          </div>
          <div>
            <label className="block text-sm">برچسب‌ها (با کاما جدا کنید)</label>
            <input value={formLabels} onChange={(e) => setFormLabels(e.target.value)} className="w-full p-2 rounded border bg-white dark:bg-slate-800" />
          </div>
          <div className="flex gap-2 items-center">
            <div>
              <label className="block text-sm">اولویت</label>
              <select value={formPriority} onChange={(e) => setFormPriority(e.target.value as Priority)} className="p-2 rounded border bg-white dark:bg-slate-800">
                <option value={PRIORITY.Low}>low</option>
                <option value={PRIORITY.Medium}>medium</option>
                <option value={PRIORITY.High}>high</option>
              </select>
            </div>
            <div>
              <label className="block text-sm">ستون</label>
              <select value={formColumnId ?? ""} onChange={(e) => setFormColumnId(e.target.value)} className="p-2 rounded border bg-white dark:bg-slate-800">
                {board.columns.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>
          <div className="flex justify-end gap-2 mt-2">
            <button onClick={() => setTaskModalOpen(false)} className="px-3 py-1 rounded border">
              لغو
            </button>
            <button onClick={saveTaskFromForm} className="px-3 py-1 rounded bg-indigo-600 text-white">
              ذخیره
            </button>
          </div>
        </div>
      </Modal>

      {/* Column Modal */}
      <Modal open={columnModalOpen} title={editingColumnId ? "ویرایش ستون" : "ستون جدید"} onClose={() => setColumnModalOpen(false)}>
        <div className="space-y-2">
          <div>
            <label className="block text-sm">عنوان ستون</label>
            <input value={newColumnTitle} onChange={(e) => setNewColumnTitle(e.target.value)} className="w-full p-2 rounded border bg-white dark:bg-slate-800" />
          </div>
          <div className="flex justify-end gap-2">
            <button onClick={() => setColumnModalOpen(false)} className="px-3 py-1 rounded border">
              لغو
            </button>
            <button onClick={saveColumn} className="px-3 py-1 rounded bg-indigo-600 text-white">
              ذخیره
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
