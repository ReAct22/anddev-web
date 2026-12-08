import { useEffect, useMemo, useState } from "react"
import { Calendar, Edit3, FolderKanban, GripVertical, Plus, Search, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Skeleton } from "@/components/ui/skeleton"
import { Textarea } from "@/components/ui/textarea"
import { FormField, PageHeader } from "@/components/admin/kit"
import { plannerService } from "@/services"
import { cn } from "@/lib/utils"

const COLUMNS = [
  { id: "backlog", label: "Backlog", accent: "border-t-slate-400" },
  { id: "todo", label: "To Do", accent: "border-t-blue-500" },
  { id: "in_progress", label: "In Progress", accent: "border-t-amber-500" },
  { id: "review", label: "Playtest / Review", accent: "border-t-purple-500" },
  { id: "done", label: "Done", accent: "border-t-emerald-500" },
]

const PRIORITIES = {
  low: { label: "Rendah", cls: "bg-muted text-muted-foreground" },
  medium: { label: "Sedang", cls: "bg-blue-500/15 text-blue-600 dark:text-blue-400" },
  high: { label: "Tinggi", cls: "bg-amber-500/15 text-amber-600 dark:text-amber-400" },
  urgent: { label: "Urgent", cls: "bg-destructive/15 text-destructive" },
}

const CATEGORIES = ["Gameplay", "Art", "Audio", "UI", "Bug", "Level", "Polish", "Rilis"]

const EMPTY_BOARD = { name: "", description: "", status: "active" }
const EMPTY_TASK = { title: "", description: "", status: "todo", priority: "medium", category: "", due_date: "" }

export default function Planner() {
  const [boards, setBoards] = useState([])
  const [activeId, setActiveId] = useState(null)
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [boardLoading, setBoardLoading] = useState(false)

  const [search, setSearch] = useState("")
  const [priorityFilter, setPriorityFilter] = useState("all")
  const [dragTaskId, setDragTaskId] = useState(null)
  const [dragOverCol, setDragOverCol] = useState(null)

  const [boardDialog, setBoardDialog] = useState({ open: false, editing: null, form: EMPTY_BOARD, saving: false })
  const [taskDialog, setTaskDialog] = useState({ open: false, editing: null, form: EMPTY_TASK, saving: false })

  const activeBoard = useMemo(() => boards.find((b) => b.id === activeId) || null, [boards, activeId])

  async function loadBoards(selectId) {
    try {
      const res = await plannerService.boards()
      const list = res?.data || []
      setBoards(list)
      const nextId = selectId ?? (list.some((b) => b.id === activeId) ? activeId : list[0]?.id ?? null)
      setActiveId(nextId)
      if (!nextId) setTasks([])
    } catch (e) {
      toast.error(e.message)
    } finally {
      setLoading(false)
    }
  }

  async function loadBoardTasks(id) {
    if (!id) {
      setTasks([])
      return
    }
    setBoardLoading(true)
    try {
      const res = await plannerService.getBoard(id)
      setTasks(res?.data?.tasks || [])
    } catch (e) {
      toast.error(e.message)
    } finally {
      setBoardLoading(false)
    }
  }

  useEffect(() => {
    loadBoards()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    loadBoardTasks(activeId)
  }, [activeId])

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase()
    return tasks.filter((t) => {
      if (priorityFilter !== "all" && t.priority !== priorityFilter) return false
      if (!q) return true
      return (
        t.title.toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q) ||
        (t.category || "").toLowerCase().includes(q)
      )
    })
  }, [tasks, search, priorityFilter])

  const grouped = useMemo(() => {
    const map = Object.fromEntries(COLUMNS.map((c) => [c.id, []]))
    for (const t of filteredTasks) {
      if (map[t.status]) map[t.status].push(t)
    }
    return map
  }, [filteredTasks])

  async function saveBoard(e) {
    e.preventDefault()
    if (!boardDialog.form.name.trim()) return toast.error("Nama board wajib diisi.")
    setBoardDialog((s) => ({ ...s, saving: true }))
    try {
      if (boardDialog.editing) {
        await plannerService.updateBoard(boardDialog.editing.id, boardDialog.form)
        toast.success("Board diperbarui.")
        await loadBoards(boardDialog.editing.id)
      } else {
        const res = await plannerService.createBoard(boardDialog.form)
        toast.success("Board game baru dibuat.")
        await loadBoards(res?.data?.id)
      }
      setBoardDialog({ open: false, editing: null, form: EMPTY_BOARD, saving: false })
    } catch (err) {
      toast.error(err.message)
      setBoardDialog((s) => ({ ...s, saving: false }))
    }
  }

  async function removeBoard(board) {
    if (!window.confirm(`Hapus board "${board.name}" beserta semua tugas di dalamnya?`)) return
    try {
      await plannerService.deleteBoard(board.id)
      toast.success("Board dihapus.")
      await loadBoards(board.id === activeId ? null : activeId)
    } catch (err) {
      toast.error(err.message)
    }
  }

  async function saveTask(e) {
    e.preventDefault()
    if (!taskDialog.form.title.trim()) return toast.error("Judul tugas wajib diisi.")
    setTaskDialog((s) => ({ ...s, saving: true }))
    try {
      const payload = {
        ...taskDialog.form,
        board_id: activeId,
        due_date: taskDialog.form.due_date || null,
      }
      if (taskDialog.editing) {
        const res = await plannerService.updateTask(taskDialog.editing.id, payload)
        setTasks((prev) => prev.map((t) => (t.id === taskDialog.editing.id ? res.data : t)))
        toast.success("Tugas diperbarui.")
      } else {
        const res = await plannerService.createTask(payload)
        setTasks((prev) => [...prev, res.data])
        toast.success("Tugas ditambahkan.")
      }
      setTaskDialog({ open: false, editing: null, form: EMPTY_TASK, saving: false })
      loadBoards(activeId)
    } catch (err) {
      toast.error(err.message)
      setTaskDialog((s) => ({ ...s, saving: false }))
    }
  }

  async function moveTask(task, nextStatus) {
    if (!task || task.status === nextStatus) return
    const prevTasks = tasks
    setTasks((prev) => prev.map((t) => (t.id === task.id ? { ...t, status: nextStatus } : t)))
    try {
      const res = await plannerService.moveTask(task.id, { status: nextStatus })
      setTasks((prev) => prev.map((t) => (t.id === task.id ? res.data : t)))
      loadBoards(activeId)
    } catch (err) {
      setTasks(prevTasks)
      toast.error(err.message)
    }
  }

  async function removeTask(task) {
    if (!window.confirm(`Hapus tugas "${task.title}"?`)) return
    try {
      await plannerService.deleteTask(task.id)
      setTasks((prev) => prev.filter((t) => t.id !== task.id))
      toast.success("Tugas dihapus.")
      loadBoards(activeId)
    } catch (err) {
      toast.error(err.message)
    }
  }

  if (loading) return <Skeleton className="h-96 rounded-xl" />

  return (
    <div className="space-y-6">
      <PageHeader
        title="Planner Game"
        description="Kelola backlog, progres, dan bug tiap judul game dalam board Kanban."
        actions={
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => setBoardDialog({ open: true, editing: null, form: EMPTY_BOARD, saving: false })}>
              <Plus /> Board Game Baru
            </Button>
            {activeBoard && (
              <Button onClick={() => setTaskDialog({ open: true, editing: null, form: { ...EMPTY_TASK, status: "todo" }, saving: false })}>
                <Plus /> Tambah Tugas
              </Button>
            )}
          </div>
        }
      />

      {/* Daftar Multi-Board */}
      {boards.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 py-12 text-center">
            <FolderKanban className="size-10 text-muted-foreground" />
            <div>
              <p className="font-medium">Belum ada board game</p>
              <p className="text-sm text-muted-foreground">Buat board pertama untuk mulai merencanakan pengembangan game Anda.</p>
            </div>
            <Button onClick={() => setBoardDialog({ open: true, editing: null, form: EMPTY_BOARD, saving: false })}>
              <Plus /> Buat Board Game
            </Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            {boards.map((b) => {
              const selected = b.id === activeId
              return (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setActiveId(b.id)}
                  className={cn(
                    "flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors",
                    selected ? "border-brand bg-brand/10 text-foreground" : "bg-card text-muted-foreground hover:text-foreground",
                  )}
                >
                  <span>{b.name}</span>
                  <Badge variant="secondary" className="text-xs">
                    {b.done_count ?? 0}/{b.tasks_count ?? 0}
                  </Badge>
                </button>
              )
            })}
          </div>

          {activeBoard && (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border bg-card p-3">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h2 className="font-heading text-base font-semibold">{activeBoard.name}</h2>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="size-7"
                    onClick={() =>
                      setBoardDialog({
                        open: true,
                        editing: activeBoard,
                        form: { name: activeBoard.name, description: activeBoard.description || "", status: activeBoard.status || "active" },
                        saving: false,
                      })
                    }
                    aria-label="Edit board"
                  >
                    <Edit3 className="size-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" className="size-7 text-destructive" onClick={() => removeBoard(activeBoard)} aria-label="Hapus board">
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
                {activeBoard.description && <p className="text-xs text-muted-foreground">{activeBoard.description}</p>}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative">
                  <Search className="pointer-events-none absolute top-2.5 left-2.5 size-4 text-muted-foreground" />
                  <Input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Cari tugas..."
                    className="h-9 w-44 pl-8"
                  />
                </div>
                <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                  <SelectTrigger className="h-9 w-36">
                    <SelectValue placeholder="Prioritas" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">Semua prioritas</SelectItem>
                    {Object.entries(PRIORITIES).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {/* Kanban Columns */}
          {boardLoading ? (
            <Skeleton className="h-80 rounded-xl" />
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
              {COLUMNS.map((col) => {
                const items = grouped[col.id] || []
                const isOver = dragOverCol === col.id
                return (
                  <Card
                    key={col.id}
                    onDragOver={(e) => {
                      e.preventDefault()
                      if (dragOverCol !== col.id) setDragOverCol(col.id)
                    }}
                    onDragLeave={() => setDragOverCol((c) => (c === col.id ? null : c))}
                    onDrop={(e) => {
                      e.preventDefault()
                      setDragOverCol(null)
                      const dragged = tasks.find((t) => t.id === dragTaskId)
                      setDragTaskId(null)
                      if (dragged) moveTask(dragged, col.id)
                    }}
                    className={cn("flex min-h-[26rem] flex-col border-t-4 bg-muted/30 transition-colors", col.accent, isOver && "ring-2 ring-brand")}
                  >
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 px-3 py-3">
                      <CardTitle className="flex items-center gap-2 text-sm font-semibold">
                        <span>{col.label}</span>
                        <Badge variant="secondary" className="px-1.5 py-0 text-xs">
                          {items.length}
                        </Badge>
                      </CardTitle>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-7"
                        onClick={() => setTaskDialog({ open: true, editing: null, form: { ...EMPTY_TASK, status: col.id }, saving: false })}
                        aria-label={`Tambah tugas ke ${col.label}`}
                      >
                        <Plus className="size-4" />
                      </Button>
                    </CardHeader>

                    <CardContent className="flex-1 space-y-2.5 px-2.5 pb-3">
                      {items.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">Kosong</p>}
                      {items.map((task) => {
                        const prio = PRIORITIES[task.priority] || PRIORITIES.medium
                        return (
                          <div
                            key={task.id}
                            draggable
                            onDragStart={() => setDragTaskId(task.id)}
                            onDragEnd={() => {
                              setDragTaskId(null)
                              setDragOverCol(null)
                            }}
                            className="group cursor-grab rounded-lg border bg-card p-3 shadow-xs transition-shadow hover:shadow-md active:cursor-grabbing"
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-medium", prio.cls)}>{prio.label}</span>
                                {task.category && (
                                  <Badge variant="outline" className="px-1.5 py-0 text-[11px]">
                                    {task.category}
                                  </Badge>
                                )}
                              </div>
                              <GripVertical className="size-4 shrink-0 text-muted-foreground/50" />
                            </div>

                            <p className="mt-2 text-sm leading-snug font-medium">{task.title}</p>
                            {task.description && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{task.description}</p>}

                            <div className="mt-3 flex items-center justify-between gap-2 border-t pt-2">
                              {task.due_date ? (
                                <span className="flex items-center gap-1 text-[11px] text-muted-foreground">
                                  <Calendar className="size-3" /> {task.due_date}
                                </span>
                              ) : (
                                <span />
                              )}

                              <div className="flex items-center gap-1">
                                <Select value={task.status} onValueChange={(v) => moveTask(task, v)}>
                                  <SelectTrigger className="h-6 w-auto gap-1 px-1.5 text-[11px]">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {COLUMNS.map((c) => (
                                      <SelectItem key={c.id} value={c.id} className="text-xs">
                                        {c.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                                <Button
                                  size="icon"
                                  variant="ghost"
                                  className="size-6"
                                  onClick={() =>
                                    setTaskDialog({
                                      open: true,
                                      editing: task,
                                      form: {
                                        title: task.title,
                                        description: task.description || "",
                                        status: task.status,
                                        priority: task.priority,
                                        category: task.category || "",
                                        due_date: task.due_date || "",
                                      },
                                      saving: false,
                                    })
                                  }
                                  aria-label="Edit tugas"
                                >
                                  <Edit3 className="size-3" />
                                </Button>
                                <Button size="icon" variant="ghost" className="size-6 text-destructive" onClick={() => removeTask(task)} aria-label="Hapus tugas">
                                  <Trash2 className="size-3" />
                                </Button>
                              </div>
                            </div>
                          </div>
                        )
                      })}
                    </CardContent>
                  </Card>
                )
              })}
            </div>
          )}
        </>
      )}

      {/* Dialog Board */}
      <Dialog open={boardDialog.open} onOpenChange={(open) => !open && setBoardDialog((s) => ({ ...s, open: false }))}>
        <DialogContent>
          <form onSubmit={saveBoard} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{boardDialog.editing ? "Edit Board Game" : "Board Game Baru"}</DialogTitle>
              <DialogDescription>Setiap game bisa punya board Kanban sendiri.</DialogDescription>
            </DialogHeader>
            <FormField id="board-name" label="Nama Game / Board" required>
              <Input
                id="board-name"
                placeholder="Mis. Shadow Dungeon"
                value={boardDialog.form.name}
                onChange={(e) => setBoardDialog((s) => ({ ...s, form: { ...s.form, name: e.target.value } }))}
              />
            </FormField>
            <FormField id="board-desc" label="Deskripsi singkat">
              <Textarea
                id="board-desc"
                rows={3}
                placeholder="Genre, target platform, atau catatan milestone..."
                value={boardDialog.form.description}
                onChange={(e) => setBoardDialog((s) => ({ ...s, form: { ...s.form, description: e.target.value } }))}
              />
            </FormField>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setBoardDialog((s) => ({ ...s, open: false }))}>
                Batal
              </Button>
              <Button type="submit" disabled={boardDialog.saving}>
                {boardDialog.saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Dialog Task */}
      <Dialog open={taskDialog.open} onOpenChange={(open) => !open && setTaskDialog((s) => ({ ...s, open: false }))}>
        <DialogContent>
          <form onSubmit={saveTask} className="space-y-4">
            <DialogHeader>
              <DialogTitle>{taskDialog.editing ? "Edit Tugas" : "Tambah Tugas"}</DialogTitle>
              <DialogDescription>Board: {activeBoard?.name}</DialogDescription>
            </DialogHeader>
            <FormField id="task-title" label="Judul tugas" required>
              <Input
                id="task-title"
                placeholder="Mis. Implementasi sistem inventory"
                value={taskDialog.form.title}
                onChange={(e) => setTaskDialog((s) => ({ ...s, form: { ...s.form, title: e.target.value } }))}
              />
            </FormField>
            <FormField id="task-desc" label="Catatan / detail">
              <Textarea
                id="task-desc"
                rows={3}
                placeholder="Detail teknis atau checklist..."
                value={taskDialog.form.description}
                onChange={(e) => setTaskDialog((s) => ({ ...s, form: { ...s.form, description: e.target.value } }))}
              />
            </FormField>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="task-status" label="Kolom">
                <Select value={taskDialog.form.status} onValueChange={(v) => setTaskDialog((s) => ({ ...s, form: { ...s.form, status: v } }))}>
                  <SelectTrigger id="task-status">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {COLUMNS.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
              <FormField id="task-priority" label="Prioritas">
                <Select value={taskDialog.form.priority} onValueChange={(v) => setTaskDialog((s) => ({ ...s, form: { ...s.form, priority: v } }))}>
                  <SelectTrigger id="task-priority">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(PRIORITIES).map(([k, v]) => (
                      <SelectItem key={k} value={k}>
                        {v.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <FormField id="task-cat" label="Kategori">
                <Input
                  id="task-cat"
                  list="planner-categories"
                  placeholder="Gameplay, Art, Bug..."
                  value={taskDialog.form.category}
                  onChange={(e) => setTaskDialog((s) => ({ ...s, form: { ...s.form, category: e.target.value } }))}
                />
                <datalist id="planner-categories">
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </FormField>
              <FormField id="task-due" label="Target tanggal">
                <Input
                  id="task-due"
                  type="date"
                  value={taskDialog.form.due_date}
                  onChange={(e) => setTaskDialog((s) => ({ ...s, form: { ...s.form, due_date: e.target.value } }))}
                />
              </FormField>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setTaskDialog((s) => ({ ...s, open: false }))}>
                Batal
              </Button>
              <Button type="submit" disabled={taskDialog.saving}>
                {taskDialog.saving ? "Menyimpan..." : "Simpan"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  )
}
