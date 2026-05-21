"use client";

import React, { useState, useEffect, useRef } from "react";
import { 
  LayoutDashboard, 
  ListTodo, 
  CheckSquare, 
  Clock, 
  Star, 
  Settings, 
  Terminal as TerminalIcon, 
  Plus, 
  Trash2, 
  Download, 
  Upload, 
  ShieldAlert, 
  Sun, 
  Moon, 
  Maximize2, 
  ChevronRight,
  TrendingUp,
  RotateCcw,
  Sparkles,
  Command,
  Sliders,
  FolderOpen
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import confetti from "canvas-confetti";

interface Task {
  id: number;
  title: string;
  completed: boolean;
  priority: "low" | "medium" | "high";
  tags: string[];
  createdAt: string;
  completedAt?: string;
  important: boolean;
}

interface ConsoleLog {
  timestamp: string;
  type: "system" | "user" | "success" | "error";
  text: string;
}

export default function CyberTodoApp() {
  // Navigation & Filter States
  const [activeTab, setActiveTab] = useState<"dashboard" | "all" | "completed" | "pending" | "important" | "settings">("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterPriority, setFilterPriority] = useState<"all" | "low" | "medium" | "high">("all");
  const [filterTag, setFilterTag] = useState<string>("all");

  // Core Data States
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [systemLogs, setSystemLogs] = useState<ConsoleLog[]>([
    { timestamp: getFormattedTime(), type: "system", text: "SYSTEM BOOTSTRAP INITIATED..." },
    { timestamp: getFormattedTime(), type: "system", text: "CONNECTING TO PERSISTENT DATABASE LAYER..." },
    { timestamp: getFormattedTime(), type: "success", text: "SECURE FILESYSTEM HANDSHAKE ACTIVE [200 OK]" }
  ]);

  // CLI / Terminal States
  const [commandInput, setCommandInput] = useState("");
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [autocompleteSuggestions, setAutocompleteSuggestions] = useState<string[]>([]);
  const [activeSuggestionIndex, setActiveSuggestionIndex] = useState(0);

  // UI Interactive States
  const [isNewTaskModalOpen, setIsNewTaskModalOpen] = useState(false);
  const [inlineEditingId, setInlineEditingId] = useState<number | null>(null);
  const [inlineEditingTitle, setInlineEditingTitle] = useState("");
  const [liveTime, setLiveTime] = useState("");
  const [activeParticles, setActiveParticles] = useState(true);

  // New task form state
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskPriority, setNewTaskPriority] = useState<"low" | "medium" | "high">("medium");
  const [newTaskTags, setNewTaskTags] = useState("");
  const [newTaskImportant, setNewTaskImportant] = useState(false);

  // References
  const terminalBottomRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const commandInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Time Utility
  function getFormattedTime() {
    const now = new Date();
    return now.toTimeString().split(' ')[0];
  }

  // Live Clock & Theme Initialization
  useEffect(() => {
    setLiveTime(new Date().toLocaleTimeString());
    const interval = setInterval(() => {
      setLiveTime(new Date().toLocaleTimeString());
    }, 1000);

    // Initial theme check
    const savedTheme = localStorage.getItem("cyber-theme");
    const initialTheme = (savedTheme as "dark" | "light") || "dark";
    setTheme(initialTheme);
    document.documentElement.setAttribute("data-theme", initialTheme);

    return () => clearInterval(interval);
  }, []);

  // Fetch Tasks from API
  useEffect(() => {
    async function loadTasks() {
      try {
        const res = await fetch("/api/tasks");
        const data = await res.json();
        if (data.success) {
          setTasks(data.tasks);
          addLog("system", `LOADED ${data.tasks.length} SECURE TASK ENVELOPES FROM PERSISTENCE.`);
        } else {
          addLog("error", "FAILED TO COMMUNICATE WITH SERVER PERSISTENCE ENGINES.");
        }
      } catch (err) {
        addLog("error", "CRITICAL NETWORK INTERCONNECT ERROR DETECTED.");
      } finally {
        setIsLoading(false);
      }
    }
    loadTasks();
  }, []);

  // Sync scroll on console logs
  useEffect(() => {
    terminalBottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [systemLogs]);

  // Particle System Canvas Background
  useEffect(() => {
    if (!activeParticles) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let animationFrameId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener("resize", handleResize);

    const particles: Array<{
      x: number;
      y: number;
      size: number;
      speedX: number;
      speedY: number;
      color: string;
    }> = [];

    const particleColor = theme === "dark" ? "rgba(6, 182, 212, 0.2)" : "rgba(2, 132, 199, 0.15)";
    for (let i = 0; i < 40; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size: Math.random() * 2 + 1,
        speedX: (Math.random() - 0.5) * 0.4,
        speedY: (Math.random() - 0.5) * 0.4,
        color: particleColor,
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, width, height);
      particles.forEach((p) => {
        p.x += p.speedX;
        p.y += p.speedY;

        if (p.x < 0 || p.x > width) p.speedX *= -1;
        if (p.y < 0 || p.y > height) p.speedY *= -1;

        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });
      animationFrameId = requestAnimationFrame(animate);
    };

    animate();

    return () => {
      window.removeEventListener("resize", handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, [theme, activeParticles]);

  // Command input autocompletions monitor
  useEffect(() => {
    if (!commandInput.trim()) {
      setAutocompleteSuggestions([]);
      return;
    }

    const value = commandInput.toLowerCase();
    const commandList = [
      "help",
      "add \"[title]\"",
      "add \"[title]\" priority:high",
      "add \"[title]\" priority:medium tags:work,ui",
      "done [id]",
      "undone [id]",
      "delete [id]",
      "important [id]",
      "priority [id] high",
      "priority [id] medium",
      "priority [id] low",
      "tag [id] [tags]",
      "theme dark",
      "theme light",
      "export",
      "import",
      "clear"
    ];

    const filtered = commandList.filter(cmd => cmd.startsWith(value));
    setAutocompleteSuggestions(filtered);
    setActiveSuggestionIndex(0);
  }, [commandInput]);

  // Global Hotkeys Listener
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ctrl + N: Open new task dialog or focus input
      if (e.ctrlKey && e.key === "n") {
        e.preventDefault();
        setIsNewTaskModalOpen(prev => !prev);
        addLog("system", "MODAL TRIGGERED VIA KEYBOARD OVERRIDE.");
      }
      // Ctrl + K: Clear terminal console logs
      if (e.ctrlKey && e.key === "k") {
        e.preventDefault();
        setSystemLogs([
          { timestamp: getFormattedTime(), type: "system", text: "SYSTEM BUFFER CLEARED BY COMMAND OPERATOR." }
        ]);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Core API functions
  async function addTaskToBackend(taskData: {
    title: string;
    priority: "low" | "medium" | "high";
    tags: string[];
    important: boolean;
  }) {
    try {
      const res = await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(taskData),
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => [...prev, data.task]);
        addLog("success", `TASK #${data.task.id} SUCCESSFULLY EMBEDDED IN ENCRYPTED DISK.`);
        triggerConfetti(0.15);
      } else {
        addLog("error", `DATABASE REJECTED ENVELOPE: ${data.error}`);
      }
    } catch {
      addLog("error", "API ROUTER FAILURE DURING CREATION SEQUENCE.");
    }
  }

  async function updateTaskInBackend(id: number, updates: Partial<Task>) {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => prev.map(t => (t.id === id ? data.task : t)));
        if (updates.completed !== undefined) {
          if (updates.completed) {
            addLog("success", `TASK #${id} CONCLUDED AND SECURED.`);
            triggerConfetti(0.3);
          } else {
            addLog("system", `TASK #${id} RE-ARMED AND SET TO ACTIVE.`);
          }
        } else {
          addLog("success", `TASK #${id} ATTRIBUTES UPDATED.`);
        }
      } else {
        addLog("error", `UPDATE ERROR FOR TASK #${id}: ${data.error}`);
      }
    } catch {
      addLog("error", `SERVER CONNECTION UNSTABLE DURING TASK #${id} SYNC.`);
    }
  }

  async function deleteTaskFromBackend(id: number) {
    try {
      const res = await fetch(`/api/tasks/${id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (data.success) {
        setTasks(prev => prev.filter(t => t.id !== id));
        addLog("success", `TASK #${id} PURGED FROM STORAGE CORE.`);
      } else {
        addLog("error", `DELETION BLOCKED ON TASK #${id}: ${data.error}`);
      }
    } catch {
      addLog("error", "ROUTER FAILED TO REMOVE ELEMENT FROM MEMORY BANK.");
    }
  }

  // System Logging
  function addLog(type: ConsoleLog["type"], text: string) {
    setSystemLogs(prev => [
      ...prev,
      { timestamp: getFormattedTime(), type, text }
    ]);
  }

  // Confetti Animations
  function triggerConfetti(intensity: number = 0.25) {
    confetti({
      particleCount: Math.floor(intensity * 100),
      spread: 70,
      origin: { y: 0.85 },
      colors: ["#06b6d4", "#2563eb", "#3b82f6", "#ffffff"]
    });
  }

  // CLI Engine Command Executer
  const handleExecuteCommand = async (commandStr: string) => {
    const rawCmd = commandStr.trim();
    if (!rawCmd) return;

    addLog("user", rawCmd);
    setCommandHistory(prev => [rawCmd, ...prev]);
    setHistoryIndex(-1);

    const parts = rawCmd.split(" ");
    const primaryCmd = parts[0].toLowerCase();

    // 1. HELP COMMAND
    if (primaryCmd === "help") {
      addLog("system", "NEON_TASK CLI CAPABILITY PROTOCOLS:");
      addLog("system", '  add "[title]" [priority:high|medium|low] [tags:tag1,tag2]  -> Append task');
      addLog("system", "  done <id>                                             -> Mark task completed");
      addLog("system", "  undone <id>                                           -> Revert task status");
      addLog("system", "  delete <id>                                           -> Purge task");
      addLog("system", "  important <id>                                        -> Toggle starred state");
      addLog("system", "  priority <id> <high|medium|low>                       -> Adjust threat level");
      addLog("system", "  tag <id> <tag1,tag2>                                  -> Inject tags matrix");
      addLog("system", "  theme <dark|light>                                    -> Recalibrate visual wavelength");
      addLog("system", "  export                                                -> Download database matrix");
      addLog("system", "  import                                                -> Inject new database array");
      addLog("system", "  clear                                                 -> Flush terminal cache");
    }
    
    // 2. CLEAR COMMAND
    else if (primaryCmd === "clear") {
      setSystemLogs([
        { timestamp: getFormattedTime(), type: "system", text: "CONSOLE CACHE FLUSHED." }
      ]);
    }

    // 3. THEME COMMAND
    else if (primaryCmd === "theme") {
      const selected = parts[1]?.toLowerCase();
      if (selected === "dark" || selected === "light") {
        setTheme(selected);
        document.documentElement.setAttribute("data-theme", selected);
        localStorage.setItem("cyber-theme", selected);
        addLog("success", `INTERFACE TRANSITION COMPLETE. SCANNING ON ${selected.toUpperCase()} SPECTRUM.`);
      } else {
        addLog("error", "SYNTAX CORRUPTED. CHOOSE: 'theme dark' OR 'theme light'");
      }
    }

    // 4. EXPORT COMMAND
    else if (primaryCmd === "export") {
      triggerExport();
    }

    // 5. IMPORT COMMAND
    else if (primaryCmd === "import") {
      addLog("system", "TRIGGERING EXTERNAL SECURE FILE INJECTION INTERFACE...");
      fileInputRef.current?.click();
    }

    // 6. ADD TASK COMMAND (PARSER)
    else if (primaryCmd === "add") {
      // Parse quotes or whole text
      const regex = /"([^"]+)"|'([^']+)'|(\S+)/g;
      const parsedArgs: string[] = [];
      let match;
      while ((match = regex.exec(rawCmd)) !== null) {
        parsedArgs.push(match[1] || match[2] || match[3]);
      }
      // Index 0: add, Index 1: title, the rest can be tags/priority
      if (parsedArgs.length < 2) {
        addLog("error", 'SYNTAX ERROR. RUN: add "Your task text" [priority:high] [tags:tag1,tag2]');
        setCommandInput("");
        return;
      }

      const title = parsedArgs[1];
      let priority: Task["priority"] = "medium";
      let tags: string[] = [];
      let important = false;

      // Loop remaining parameters
      for (let i = 2; i < parsedArgs.length; i++) {
        const param = parsedArgs[i].toLowerCase();
        if (param.startsWith("priority:")) {
          const val = param.replace("priority:", "");
          if (["low", "medium", "high"].includes(val)) {
            priority = val as Task["priority"];
          }
        } else if (param.startsWith("tags:")) {
          tags = param.replace("tags:", "").split(",");
        } else if (param === "important" || param === "starred") {
          important = true;
        }
      }

      await addTaskToBackend({ title, priority, tags, important });
    }

    // 7. DONE TASK COMMAND
    else if (primaryCmd === "done") {
      const id = parseInt(parts[1], 10);
      if (isNaN(id)) {
        addLog("error", "SYNTAX FAILURE. SPECIFY INTEGRAL CONSOLE IDENTIFIER: done <id>");
      } else {
        const task = tasks.find(t => t.id === id);
        if (task) {
          if (task.completed) {
            addLog("system", `TASK #${id} IS ALREADY TERMINATED.`);
          } else {
            await updateTaskInBackend(id, { completed: true });
          }
        } else {
          addLog("error", `TASK CORRESPONDING TO #${id} NOT FOUND IN MEMORY.`);
        }
      }
    }

    // 8. UNDONE TASK COMMAND
    else if (primaryCmd === "undone") {
      const id = parseInt(parts[1], 10);
      if (isNaN(id)) {
        addLog("error", "SYNTAX FAILURE. SPECIFY INTEGRAL CONSOLE IDENTIFIER: undone <id>");
      } else {
        const task = tasks.find(t => t.id === id);
        if (task) {
          if (!task.completed) {
            addLog("system", `TASK #${id} ALREADY REGISTERED ACTIVE.`);
          } else {
            await updateTaskInBackend(id, { completed: false });
          }
        } else {
          addLog("error", `TASK CORRESPONDING TO #${id} NOT FOUND IN MEMORY.`);
        }
      }
    }

    // 9. DELETE TASK COMMAND
    else if (primaryCmd === "delete") {
      const id = parseInt(parts[1], 10);
      if (isNaN(id)) {
        addLog("error", "SYNTAX FAILURE. SPECIFY INTEGRAL CONSOLE IDENTIFIER: delete <id>");
      } else {
        const task = tasks.find(t => t.id === id);
        if (task) {
          await deleteTaskFromBackend(id);
        } else {
          addLog("error", `TASK CORRESPONDING TO #${id} NOT FOUND IN STORAGE CORE.`);
        }
      }
    }

    // 10. STAR / IMPORTANT TASK COMMAND
    else if (primaryCmd === "important") {
      const id = parseInt(parts[1], 10);
      if (isNaN(id)) {
        addLog("error", "SYNTAX FAILURE. STAR PROTOCOL: important <id>");
      } else {
        const task = tasks.find(t => t.id === id);
        if (task) {
          await updateTaskInBackend(id, { important: !task.important });
        } else {
          addLog("error", `TASK CORRESPONDING TO #${id} NOT FOUND.`);
        }
      }
    }

    // 11. DYNAMIC PRIORITY UPDATE
    else if (primaryCmd === "priority") {
      const id = parseInt(parts[1], 10);
      const level = parts[2]?.toLowerCase();
      if (isNaN(id) || !["low", "medium", "high"].includes(level)) {
        addLog("error", "SYNTAX FAILURE. ADJUSTMENT PROTOCOL: priority <id> <low|medium|high>");
      } else {
        const task = tasks.find(t => t.id === id);
        if (task) {
          await updateTaskInBackend(id, { priority: level as Task["priority"] });
        } else {
          addLog("error", `TASK #${id} FAILS TO REGISTER.`);
        }
      }
    }

    // 12. DYNAMIC TAG INJECTION
    else if (primaryCmd === "tag") {
      const id = parseInt(parts[1], 10);
      const tagString = parts[2];
      if (isNaN(id) || !tagString) {
        addLog("error", "SYNTAX FAILURE. ADJUSTMENT PROTOCOL: tag <id> <tag1,tag2>");
      } else {
        const task = tasks.find(t => t.id === id);
        if (task) {
          const newTags = tagString.split(",");
          await updateTaskInBackend(id, { tags: newTags });
        } else {
          addLog("error", `TASK #${id} DISK SECTOR FAILED TO READ.`);
        }
      }
    }

    // 13. UNKNOWN COMMANDS FALLBACK
    else {
      addLog("error", `COMMAND '${primaryCmd}' FAILED TO RESPOND. TYPE 'help' FOR PROTOCOLS.`);
    }

    setCommandInput("");
  };

  // Keyboard actions on Terminal Console Box
  const handleTerminalKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    // Autocomplete navigation
    if (autocompleteSuggestions.length > 0) {
      if (e.key === "Tab") {
        e.preventDefault();
        // Replace input with top autocomplete suggestion
        setCommandInput(autocompleteSuggestions[activeSuggestionIndex]);
        setAutocompleteSuggestions([]);
        return;
      }
      if (e.key === "ArrowRight") {
        e.preventDefault();
        setActiveSuggestionIndex(prev => (prev + 1) % autocompleteSuggestions.length);
        return;
      }
      if (e.key === "ArrowLeft") {
        e.preventDefault();
        setActiveSuggestionIndex(prev => (prev - 1 + autocompleteSuggestions.length) % autocompleteSuggestions.length);
        return;
      }
    }

    // History navigation
    if (e.key === "ArrowUp") {
      e.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex < commandHistory.length) {
        setHistoryIndex(nextIndex);
        setCommandInput(commandHistory[nextIndex]);
      }
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIndex = historyIndex - 1;
      if (nextIndex >= 0) {
        setHistoryIndex(nextIndex);
        setCommandInput(commandHistory[nextIndex]);
      } else {
        setHistoryIndex(-1);
        setCommandInput("");
      }
    } else if (e.key === "Enter") {
      e.preventDefault();
      handleExecuteCommand(commandInput);
    }
  };

  // Export JSON Database File
  const triggerExport = () => {
    addLog("system", "PACKAGING TASK REGISTRY ARRAY...");
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(tasks, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `NEON_TASK_PERSISTENCE_${new Date().toISOString().split("T")[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
    addLog("success", "DATABASE EXPORT COMPLETED successfully. SECURE PAYLOAD FILED.");
  };

  // Import JSON Database File
  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const fileReader = new FileReader();
    fileReader.onload = async (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (!Array.isArray(parsed)) {
          addLog("error", "IMPORT REFUSED: PAYLOAD ARCHITECTURE MUST BE AN ARRAY MATRIX.");
          return;
        }

        addLog("system", `TRANSMITTING ${parsed.length} NODES TO CLOUD SYNC...`);
        const res = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "import", tasks: parsed }),
        });
        const data = await res.json();
        if (data.success) {
          setTasks(data.tasks);
          addLog("success", `OVERWRITE SUCCESSFUL. SYNCED ${data.count} ACTIVE CLUSTER STATIONS.`);
          triggerConfetti(0.4);
        } else {
          addLog("error", `SYNC DENIED: ${data.error}`);
        }
      } catch (err) {
        addLog("error", "IMPORT SHUTDOWN: JSON PARSING SEQUENCE FAILED CORRUPTION SCAN.");
      }
    };
    fileReader.readAsText(file);
    // Reset file element
    e.target.value = "";
  };

  // Quick form action
  const handleCreateTaskForm = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const tagsArray = newTaskTags
      .split(",")
      .map(t => t.trim())
      .filter(t => t.length > 0);

    await addTaskToBackend({
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      tags: tagsArray,
      important: newTaskImportant,
    });

    // Reset Form
    setNewTaskTitle("");
    setNewTaskPriority("medium");
    setNewTaskTags("");
    setNewTaskImportant(false);
    setIsNewTaskModalOpen(false);
  };

  // Inline Title Editing Conclusion
  const handleSaveInlineEdit = async (id: number) => {
    if (!inlineEditingTitle.trim()) return;
    await updateTaskInBackend(id, { title: inlineEditingTitle.trim() });
    setInlineEditingId(null);
  };

  // Analytics Computation
  const totalTasksCount = tasks.length;
  const completedTasks = tasks.filter(t => t.completed);
  const completedCount = completedTasks.length;
  const pendingCount = totalTasksCount - completedCount;
  const importantCount = tasks.filter(t => t.important).length;
  const completionRate = totalTasksCount > 0 ? Math.round((completedCount / totalTasksCount) * 100) : 0;

  // Filter Tasks list
  const filteredTasks = tasks.filter(t => {
    // Tab filters
    if (activeTab === "completed" && !t.completed) return false;
    if (activeTab === "pending" && t.completed) return false;
    if (activeTab === "important" && !t.important) return false;

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchTitle = t.title.toLowerCase().includes(q);
      const matchTag = t.tags.some(tag => tag.toLowerCase().includes(q));
      const matchId = t.id.toString() === q;
      if (!matchTitle && !matchTag && !matchId) return false;
    }

    // Advanced Priority filters
    if (filterPriority !== "all" && t.priority !== filterPriority) return false;

    // Advanced Tags filter
    if (filterTag !== "all" && !t.tags.includes(filterTag)) return false;

    return true;
  });

  // Extract all unique tags
  const allUniqueTags = Array.from(new Set(tasks.flatMap(t => t.tags)));

  // SVG Chart Plotting Helper (Creates path coordinates based on task counts)
  const drawChartPath = () => {
    // Generate a sleek cyberpunk sine wave representing dynamic activity
    // We map a 7-day projection or standard grid pathing
    const points = [
      { x: 0, y: 70 },
      { x: 15, y: 40 + (pendingCount * 3) },
      { x: 30, y: 65 - (importantCount * 4) },
      { x: 45, y: 25 },
      { x: 60, y: 55 - (completedCount * 2) },
      { x: 75, y: 20 },
      { x: 90, y: 35 },
      { x: 100, y: 10 + (completionRate * 0.5) }
    ];
    
    // Scale and generate path
    let path = `M 0 ${points[0].y}`;
    for (let i = 1; i < points.length; i++) {
      path += ` L ${points[i].x * 6} ${points[i].y}`;
    }
    return path;
  };

  return (
    <div className="flex-1 flex overflow-hidden min-h-screen relative font-sans crt-effect">
      
      {/* Floating particles background */}
      <canvas ref={canvasRef} className="absolute inset-0 pointer-events-none z-0" />

      {/* Hidden File Import Input */}
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleImportFile} 
        accept=".json" 
        className="hidden" 
      />

      {/* Sidebar Navigation */}
      <motion.aside 
        initial={{ width: sidebarCollapsed ? 70 : 256 }}
        animate={{ width: sidebarCollapsed ? 70 : 256 }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
        className="z-20 border-r border-[var(--card-border)] bg-[var(--sidebar-bg)] backdrop-blur-xl flex flex-col justify-between select-none relative"
      >
        <div>
          {/* Sidebar Header */}
          <div className={`p-5 flex items-center justify-between border-b border-[var(--card-border)] ${sidebarCollapsed ? "justify-center" : ""}`}>
            <AnimatePresence mode="wait">
              {!sidebarCollapsed ? (
                <motion.div 
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  className="flex items-center gap-2"
                >
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse" />
                  <span className="font-orbitron font-black text-lg tracking-widest bg-gradient-to-r from-[var(--neon-primary)] via-blue-500 to-[var(--neon-secondary)] bg-clip-text text-transparent">
                    NEON_TASK
                  </span>
                </motion.div>
              ) : (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="w-4 h-4 rounded-full bg-emerald-500 animate-pulse"
                />
              )}
            </AnimatePresence>
            
            <button 
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="p-1.5 rounded-lg hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors text-slate-400 hover:text-[var(--neon-primary)] hidden md:block"
            >
              <ChevronRight className={`w-4 h-4 transition-transform duration-300 ${sidebarCollapsed ? "" : "rotate-180"}`} />
            </button>
          </div>

          {/* Navigation Links */}
          <nav className="p-3 space-y-1">
            {[
              { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
              { id: "all", label: "All Tasks", icon: ListTodo, badge: totalTasksCount },
              { id: "pending", label: "Pending", icon: Clock, badge: pendingCount },
              { id: "completed", label: "Completed", icon: CheckSquare, badge: completedCount },
              { id: "important", label: "Important", icon: Star, badge: importantCount },
              { id: "settings", label: "Settings", icon: Settings }
            ].map((link) => {
              const IconComp = link.icon;
              const isActive = activeTab === link.id;
              return (
                <button
                  key={link.id}
                  onClick={() => setActiveTab(link.id as any)}
                  className={`w-full flex items-center p-3 rounded-xl transition-all relative ${
                    isActive 
                      ? "text-[var(--neon-primary)] font-semibold shadow-lg shadow-[var(--glow-color)] border border-[var(--neon-primary)]/20 bg-cyan-500/5 dark:bg-cyan-500/10" 
                      : "text-slate-400 hover:text-[var(--foreground)] hover:bg-slate-200/50 dark:hover:bg-slate-800/40"
                  } ${sidebarCollapsed ? "justify-center" : ""}`}
                >
                  <IconComp className={`w-5 h-5 shrink-0 ${isActive ? "animate-pulse" : ""}`} />
                  
                  {!sidebarCollapsed && (
                    <motion.span 
                      initial={{ opacity: 0, x: -5 }}
                      animate={{ opacity: 1, x: 0 }}
                      className="ml-3 text-sm tracking-wide font-orbitron"
                    >
                      {link.label}
                    </motion.span>
                  )}

                  {!sidebarCollapsed && link.badge !== undefined && link.badge > 0 && (
                    <span className="ml-auto text-xs px-2 py-0.5 rounded-full bg-slate-200 dark:bg-slate-800 text-slate-500 dark:text-slate-400 font-mono border border-[var(--card-border)]">
                      {link.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-[var(--card-border)] space-y-2">
          {/* Collapsible status indicator */}
          {!sidebarCollapsed && (
            <div className="rounded-xl p-3 bg-black/10 dark:bg-black/40 border border-[var(--card-border)] text-[10px] font-mono text-slate-500 space-y-1">
              <div className="flex items-center justify-between">
                <span>SYSTEM STATUS:</span>
                <span className="text-emerald-500 font-bold">ONLINE</span>
              </div>
              <div className="flex items-center justify-between">
                <span>SECURE SYNC:</span>
                <span className="text-[var(--neon-primary)]">STABLE</span>
              </div>
            </div>
          )}

          {/* Theme & Particle Controllers */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => {
                const nextTheme = theme === "dark" ? "light" : "dark";
                setTheme(nextTheme);
                document.documentElement.setAttribute("data-theme", nextTheme);
                localStorage.setItem("cyber-theme", nextTheme);
                addLog("success", `THEME SPECTRUM SHIFTED TO ${nextTheme.toUpperCase()}.`);
              }}
              className="flex-1 flex justify-center items-center p-2.5 rounded-xl border border-[var(--card-border)] hover:border-[var(--neon-primary)] text-slate-400 hover:text-[var(--foreground)] bg-slate-200/20 dark:bg-slate-800/20 transition-all"
              title="Toggle Wavelength Spectrum"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>
            
            {!sidebarCollapsed && (
              <button
                onClick={() => {
                  setActiveParticles(!activeParticles);
                  addLog("system", `PARTICLE SHIELD EMITTERS ${!activeParticles ? "ACTIVATED" : "SHUT DOWN"}.`);
                }}
                className={`flex-1 text-xs py-2 px-1 rounded-xl border font-mono transition-all ${
                  activeParticles 
                    ? "border-[var(--neon-primary)]/40 text-[var(--neon-primary)] bg-[var(--neon-primary)]/5"
                    : "border-[var(--card-border)] text-slate-500 hover:text-slate-300"
                }`}
              >
                SHIELD: {activeParticles ? "ON" : "OFF"}
              </button>
            )}
          </div>
        </div>
      </motion.aside>

      {/* Main Workspace Frame */}
      <main className="flex-1 flex flex-col min-w-0 z-10 relative overflow-hidden bg-gradient-to-br from-transparent to-slate-900/5 dark:to-black/30">
        
        {/* Futuristic Dashboard Header */}
        <header className="p-4 border-b border-[var(--card-border)] glass-panel flex items-center justify-between z-10 select-none">
          <div className="flex items-center gap-4">
            {/* Logo/Header for Mobile */}
            <div className="md:hidden flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="font-orbitron font-black text-md tracking-wider text-[var(--neon-primary)]">NEON_TASK</span>
            </div>
            
            {/* System Info Banner (Hidden on Small Screens) */}
            <div className="hidden md:flex items-center gap-3 font-mono text-[10px] text-slate-400">
              <div className="px-2 py-1 rounded bg-black/15 dark:bg-white/5 border border-[var(--card-border)]">
                <span className="text-slate-500">OPERATOR:</span> <span className="text-[var(--neon-primary)] font-bold">GUEST_DEV</span>
              </div>
              <div className="px-2 py-1 rounded bg-black/15 dark:bg-white/5 border border-[var(--card-border)]">
                <span className="text-slate-500">NET_NODE:</span> <span className="text-purple-400">SECURE_SSL</span>
              </div>
              <div className="px-2 py-1 rounded bg-black/15 dark:bg-white/5 border border-[var(--card-border)]">
                <span className="text-slate-500">SECTOR:</span> <span className="text-amber-500 font-bold">21-TOD</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Live Clock Display */}
            <div className="px-3 py-1.5 rounded-xl bg-black/20 dark:bg-black/50 border border-[var(--card-border)] font-mono text-sm tracking-widest text-[var(--neon-primary)] shadow-inner">
              {liveTime || "00:00:00"}
            </div>

            {/* Quick Action Button */}
            <button
              onClick={() => setIsNewTaskModalOpen(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-[var(--neon-primary)] to-[var(--neon-secondary)] hover:from-cyan-400 hover:to-fuchsia-400 text-black font-semibold font-orbitron text-xs shadow-lg shadow-[var(--glow-color)] transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
            >
              <Plus className="w-4 h-4 shrink-0" />
              NEW TASK
            </button>
          </div>
        </header>

        {/* Dynamic Pages Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* 1. DASHBOARD OVERVIEW PAGE */}
            {activeTab === "dashboard" && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Intro Hero banner */}
                <div className="rounded-2xl p-6 glass-panel border-l-4 border-l-[var(--neon-primary)] relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="relative z-10 space-y-1">
                    <h1 className="text-2xl font-orbitron font-extrabold tracking-wide flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-[var(--neon-primary)] animate-pulse" />
                      CYBERNETIC COGNITION ONLINE
                    </h1>
                    <p className="text-slate-400 text-sm max-w-xl">
                      Welcome to your high-frequency production terminal. Manage active nodes, parse local directives, and maximize cybernetic efficiency.
                    </p>
                  </div>
                  
                  {/* Shortcut tip */}
                  <div className="hidden lg:flex items-center gap-2 font-mono text-xs text-slate-500 bg-black/20 dark:bg-black/40 p-2.5 rounded-xl border border-[var(--card-border)]">
                    <Command className="w-3.5 h-3.5" />
                    <span>PRESS <kbd className="bg-slate-700/50 px-1 py-0.5 rounded text-slate-300">Ctrl+N</kbd> FOR FAST DIALOG</span>
                  </div>
                </div>

                {/* Statistics Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  
                  {/* Card 1: Total */}
                  <div className="glass-card p-5 rounded-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                      <ListTodo className="w-16 h-16 text-[var(--neon-primary)]" />
                    </div>
                    <span className="text-xs font-semibold text-slate-400 tracking-wider font-mono">ENLISTED CYCLES</span>
                    <h3 className="text-3xl font-black font-orbitron text-[var(--neon-primary)] mt-1">{totalTasksCount}</h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-2">Active registers in database</p>
                  </div>

                  {/* Card 2: Pending */}
                  <div className="glass-card p-5 rounded-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                      <Clock className="w-16 h-16 text-amber-500" />
                    </div>
                    <span className="text-xs font-semibold text-slate-400 tracking-wider font-mono">ACTIVE DEPLOYMENTS</span>
                    <h3 className="text-3xl font-black font-orbitron text-amber-500 mt-1">{pendingCount}</h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-2">Threats requiring prompt focus</p>
                  </div>

                  {/* Card 3: Completed */}
                  <div className="glass-card p-5 rounded-2xl relative overflow-hidden group">
                    <div className="absolute top-0 right-0 p-3 opacity-10 group-hover:opacity-20 transition-opacity">
                      <CheckSquare className="w-16 h-16 text-emerald-500" />
                    </div>
                    <span className="text-xs font-semibold text-slate-400 tracking-wider font-mono">RESOLVED CORES</span>
                    <h3 className="text-3xl font-black font-orbitron text-emerald-500 mt-1">{completedCount}</h3>
                    <p className="text-[10px] text-slate-500 font-mono mt-2">Calculated objectives archived</p>
                  </div>

                  {/* Card 4: Efficiency Gauge */}
                  <div className="glass-card p-4 rounded-2xl flex items-center justify-between gap-4">
                    <div className="space-y-1">
                      <span className="text-xs font-semibold text-slate-400 tracking-wider font-mono">CORE EFFICIENCY</span>
                      <h3 className="text-3xl font-black font-orbitron text-[var(--neon-primary)] mt-1">{completionRate}%</h3>
                      <p className="text-[10px] text-slate-500 font-mono">Goal metrics coefficient</p>
                    </div>
                    
                    {/* SVG Radial Gauge */}
                    <div className="relative w-16 h-16 flex items-center justify-center shrink-0">
                      <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          className="text-slate-200 dark:text-slate-800"
                          strokeWidth="3.5"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                        <path
                          className="text-[var(--neon-primary)] transition-all duration-500 ease-out"
                          strokeDasharray={`${completionRate}, 100`}
                          strokeWidth="3.5"
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="none"
                          d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                        />
                      </svg>
                      <div className="absolute font-mono text-[10px] text-slate-300 font-bold">{completionRate}%</div>
                    </div>
                  </div>

                </div>

                {/* Analytics Chart & Critical Alerts Grid */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  
                  {/* SVG Animated Chart card */}
                  <div className="glass-panel p-5 rounded-2xl lg:col-span-2 space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-orbitron text-sm font-semibold tracking-wider flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-[var(--neon-primary)]" />
                        WEEKLY PROGRESS SIMULATOR
                      </h3>
                      <span className="text-[10px] font-mono text-emerald-500 px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/20">
                        ACTIVE STREAMING
                      </span>
                    </div>

                    <div className="h-48 w-full border border-[var(--card-border)] rounded-xl relative bg-black/10 dark:bg-black/30 p-2 overflow-hidden flex items-end">
                      
                      {/* Grid overlay */}
                      <div className="absolute inset-0 cyber-grid opacity-30" />

                      <svg className="w-full h-full absolute inset-0 z-10" viewBox="0 0 600 100" preserveAspectRatio="none">
                        {/* Shaded Area */}
                        <path
                          d={`${drawChartPath()} L 600 100 L 0 100 Z`}
                          fill="url(#gradient-chart)"
                          opacity="0.1"
                        />
                        {/* Line Plot */}
                        <motion.path
                          initial={{ pathLength: 0 }}
                          animate={{ pathLength: 1 }}
                          transition={{ duration: 1.5, ease: "easeInOut" }}
                          d={drawChartPath()}
                          stroke="url(#gradient-line)"
                          strokeWidth="3"
                          fill="none"
                        />

                        {/* Defs for neon gradients */}
                        <defs>
                          <linearGradient id="gradient-line" x1="0" y1="0" x2="1" y2="0">
                            <stop offset="0%" stopColor="#06b6d4" />
                            <stop offset="50%" stopColor="#2563eb" />
                            <stop offset="100%" stopColor="#3b82f6" />
                          </linearGradient>
                          <linearGradient id="gradient-chart" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#06b6d4" />
                            <stop offset="100%" stopColor="transparent" />
                          </linearGradient>
                        </defs>
                      </svg>

                      {/* Fake Days indicator */}
                      <div className="absolute bottom-1 left-0 right-0 flex justify-between px-4 font-mono text-[9px] text-slate-500 z-10">
                        <span>MON</span><span>TUE</span><span>WED</span><span>THU</span><span>FRI</span><span>SAT</span><span>SUN</span>
                      </div>
                    </div>
                  </div>

                  {/* Systems Operations Module (Right Side Stats Widget) */}
                  <div className="glass-panel p-5 rounded-2xl space-y-4">
                    <h3 className="font-orbitron text-sm font-semibold tracking-wider flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-[var(--neon-primary)]" />
                      QUICK CONFIG LOGIC
                    </h3>
                    <div className="space-y-2 font-mono text-xs">
                      
                      <div className="p-3 rounded-xl bg-black/10 dark:bg-black/30 border border-[var(--card-border)] flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Maximize2 className="w-3.5 h-3.5 text-cyan-400" />
                          <span>Console Shell Mode</span>
                        </div>
                        <span className="text-[10px] text-emerald-400">CRT ACTIVE</span>
                      </div>

                      <div className="p-3 rounded-xl bg-black/10 dark:bg-black/30 border border-[var(--card-border)] flex items-center justify-between">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Star className="w-3.5 h-3.5 text-yellow-400 fill-yellow-400/20" />
                          <span>Important Nodes</span>
                        </div>
                        <span className="text-[10px] text-slate-300 font-bold">{importantCount} Starred</span>
                      </div>

                      <button
                        onClick={async () => {
                          setTasks([]);
                          addLog("system", "WIPING SERVER BUFFER CACHE...");
                          try {
                            const res = await fetch("/api/tasks", {
                              method: "POST",
                              headers: { "Content-Type": "application/json" },
                              body: JSON.stringify({ action: "import", tasks: [] }),
                            });
                            const data = await res.json();
                            if (data.success) {
                              addLog("success", "LOCAL AND SERVER DATABASE CORES PURGED.");
                            } else {
                              addLog("error", "SERVER PERSISTENCE REJECTED PURGE DIRECTIVE.");
                            }
                          } catch {
                            addLog("error", "ROUTER FAILURE DURING PURGE HANDSHAKE.");
                          }
                        }}
                        className="w-full flex items-center justify-between p-3 rounded-xl bg-red-500/5 hover:bg-red-500/10 border border-red-500/10 hover:border-red-500/30 text-red-400 transition-colors text-left"
                      >
                        <div className="flex items-center gap-2">
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Purge All Memory</span>
                        </div>
                        <span className="text-[9px] bg-red-500/10 px-1.5 py-0.5 rounded text-red-500 font-bold">CAUTION</span>
                      </button>

                    </div>
                  </div>

                </div>

                {/* Priority tasks subgrid */}
                <div className="space-y-3">
                  <h3 className="font-orbitron text-xs font-semibold text-slate-400 tracking-widest uppercase">
                    VITAL ATTENTION VECTORS (HIGH PRIORITY)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {tasks.filter(t => !t.completed && t.priority === "high").slice(0, 4).map(task => (
                      <div 
                        key={task.id} 
                        className="glass-card p-4 rounded-xl border-l-4 border-l-red-500 flex items-center justify-between group"
                      >
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-red-500">#{task.id}</span>
                            <h4 className="font-semibold text-sm line-clamp-1">{task.title}</h4>
                          </div>
                          <div className="flex items-center gap-1.5">
                            {task.tags.map(tag => (
                              <span key={tag} className="text-[9px] px-1.5 py-0.5 rounded-full bg-slate-800 text-slate-400 border border-slate-700">
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <button
                          onClick={() => updateTaskInBackend(task.id, { completed: true })}
                          className="p-2 rounded-lg bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-black transition-colors"
                        >
                          <CheckSquare className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                    {tasks.filter(t => !t.completed && t.priority === "high").length === 0 && (
                      <div className="p-5 rounded-xl border border-dashed border-[var(--card-border)] flex items-center justify-center col-span-2 text-slate-500 text-xs font-mono">
                        NO DANGER LEVEL OVERLAYS DETECTED.
                      </div>
                    )}
                  </div>
                </div>

              </motion.div>
            )}

            {/* 2. TASKS LIST / ALL / COMPLETED / PENDING / IMPORTANT PAGES */}
            {activeTab !== "dashboard" && activeTab !== "settings" && (
              <motion.div
                key="tasks-view"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="space-y-6"
              >
                {/* Advanced Search & Filtering bar */}
                <div className="glass-panel p-4 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Search Bar Input */}
                  <div className="flex-1 relative">
                    <input
                      type="text"
                      placeholder="Scan tags, titles, or ID indexes..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full bg-black/10 dark:bg-black/40 border border-[var(--card-border)] rounded-xl py-2 pl-4 pr-10 text-sm text-[var(--foreground)] placeholder-slate-500 focus:outline-none focus:border-[var(--neon-primary)] transition-all font-mono"
                    />
                    <div className="absolute right-3 top-2.5 text-slate-500 font-mono text-[9px] pointer-events-none border border-slate-700/50 px-1.5 py-0.5 rounded">
                      SCAN
                    </div>
                  </div>

                  {/* Filter Selectors */}
                  <div className="flex flex-wrap items-center gap-3">
                    
                    {/* Priority Selector */}
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs text-slate-500">PRIORITY:</span>
                      <select
                        value={filterPriority}
                        onChange={(e) => setFilterPriority(e.target.value as any)}
                        className="bg-black/15 dark:bg-black/40 border border-[var(--card-border)] text-xs text-slate-300 rounded-xl p-2 focus:outline-none focus:border-[var(--neon-primary)]"
                      >
                        <option value="all" className="bg-slate-900 text-slate-300">ALL THREATS</option>
                        <option value="high" className="bg-slate-900 text-red-400">HIGH ONLY</option>
                        <option value="medium" className="bg-slate-900 text-amber-400">MEDIUM ONLY</option>
                        <option value="low" className="bg-slate-900 text-emerald-400">LOW ONLY</option>
                      </select>
                    </div>

                    {/* Tag filter selector */}
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs text-slate-500">TAGS:</span>
                      <select
                        value={filterTag}
                        onChange={(e) => setFilterTag(e.target.value)}
                        className="bg-black/15 dark:bg-black/40 border border-[var(--card-border)] text-xs text-slate-300 rounded-xl p-2 focus:outline-none focus:border-[var(--neon-primary)]"
                      >
                        <option value="all" className="bg-slate-900">ALL SECTORS</option>
                        {allUniqueTags.map(tag => (
                          <option key={tag} value={tag} className="bg-slate-900">{tag.toUpperCase()}</option>
                        ))}
                      </select>
                    </div>

                    {/* Reset settings */}
                    {(searchQuery || filterPriority !== "all" || filterTag !== "all") && (
                      <button
                        onClick={() => {
                          setSearchQuery("");
                          setFilterPriority("all");
                          setFilterTag("all");
                        }}
                        className="p-2 rounded-xl border border-rose-500/20 text-rose-400 hover:bg-rose-500/10 text-xs font-mono flex items-center gap-1"
                      >
                        <RotateCcw className="w-3 h-3" />
                        CLEAR
                      </button>
                    )}

                  </div>
                </div>

                {/* Tasks Cards Container */}
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                  <AnimatePresence mode="popLayout">
                    {filteredTasks.map((task) => (
                      <motion.div
                        key={task.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.95 }}
                        transition={{ duration: 0.25 }}
                        className={`glass-card rounded-2xl p-5 relative flex flex-col justify-between gap-4 overflow-hidden border-t-4 ${
                          task.completed 
                            ? "border-t-emerald-500/60" 
                            : task.priority === "high" 
                            ? "border-t-rose-500" 
                            : task.priority === "medium" 
                            ? "border-t-amber-400" 
                            : "border-t-cyan-500"
                        }`}
                      >
                        {/* Complete indicator watermark */}
                        {task.completed && (
                          <div className="absolute -top-3 -right-3 p-4 opacity-5 bg-emerald-500 rounded-full scale-150 rotate-12">
                            <CheckSquare className="w-24 h-24" />
                          </div>
                        )}

                        <div className="space-y-3">
                          {/* Card Header attributes */}
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-xs text-slate-500">#{task.id}</span>
                              <span className={`text-[10px] px-2 py-0.5 rounded font-mono font-bold ${
                                task.priority === "high" 
                                  ? "bg-rose-500/10 text-rose-500 border border-rose-500/20" 
                                  : task.priority === "medium" 
                                  ? "bg-amber-500/10 text-amber-500 border border-amber-500/20" 
                                  : "bg-cyan-500/10 text-cyan-500 border border-cyan-500/20"
                              }`}>
                                {task.priority.toUpperCase()}
                              </span>
                            </div>
                            
                            {/* Toggle Star */}
                            <button
                              onClick={() => updateTaskInBackend(task.id, { important: !task.important })}
                              className="p-1 rounded text-slate-500 hover:text-yellow-400 transition-colors"
                            >
                              <Star className={`w-4 h-4 ${task.important ? "fill-yellow-400 text-yellow-400" : ""}`} />
                            </button>
                          </div>

                          {/* Task title / Inline Edit */}
                          {inlineEditingId === task.id ? (
                            <div className="flex gap-2">
                              <input
                                type="text"
                                value={inlineEditingTitle}
                                onChange={(e) => setInlineEditingTitle(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && handleSaveInlineEdit(task.id)}
                                className="flex-1 bg-black/30 border border-[var(--neon-primary)] text-sm rounded px-2 py-1 focus:outline-none font-mono"
                                autoFocus
                              />
                              <button
                                onClick={() => handleSaveInlineEdit(task.id)}
                                className="px-2 py-1 bg-emerald-500 text-black text-xs font-bold rounded"
                              >
                                SAVE
                              </button>
                            </div>
                          ) : (
                            <h3 
                              onClick={() => {
                                setInlineEditingId(task.id);
                                setInlineEditingTitle(task.title);
                              }}
                              className={`text-md font-semibold tracking-wide cursor-pointer hover:text-[var(--neon-primary)] transition-colors line-clamp-2 ${
                                task.completed ? "line-through text-slate-500" : ""
                              }`}
                            >
                              {task.title}
                            </h3>
                          )}
                        </div>

                        {/* Card bottom attributes */}
                        <div className="space-y-3 pt-3 border-t border-[var(--card-border)]">
                          {/* Tags lists */}
                          <div className="flex flex-wrap items-center gap-1.5 min-h-6">
                            {task.tags.map((tag) => (
                              <span
                                key={tag}
                                className="text-[9px] px-2 py-0.5 rounded bg-black/10 dark:bg-black/30 text-slate-400 border border-[var(--card-border)]"
                              >
                                {tag}
                              </span>
                            ))}
                            {task.tags.length === 0 && (
                              <span className="text-[9px] text-slate-500 italic">No Tags</span>
                            )}
                          </div>

                          {/* Task controls */}
                          <div className="flex items-center justify-between text-xs">
                            <span className="text-[10px] text-slate-500 font-mono">
                              {new Date(task.createdAt).toLocaleDateString()}
                            </span>

                            <div className="flex items-center gap-1">
                              {/* Toggle completion */}
                              <button
                                onClick={() => updateTaskInBackend(task.id, { completed: !task.completed })}
                                className={`px-2.5 py-1 rounded-lg border font-mono text-[10px] font-bold transition-colors cursor-pointer ${
                                  task.completed
                                    ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-500 hover:bg-emerald-500 hover:text-black"
                                    : "bg-slate-500/10 border-slate-500/20 text-slate-300 hover:bg-[var(--neon-primary)] hover:text-black hover:border-[var(--neon-primary)]/20"
                                }`}
                              >
                                {task.completed ? " conclusão" : " concluding"}
                              </button>

                              {/* Deletion button */}
                              <button
                                onClick={() => deleteTaskFromBackend(task.id)}
                                className="p-1.5 rounded-lg border border-red-500/10 hover:border-red-500/30 text-red-400/80 hover:text-red-500 hover:bg-red-500/5 transition-all cursor-pointer"
                                title="Purge Record"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>

                      </motion.div>
                    ))}
                  </AnimatePresence>

                  {filteredTasks.length === 0 && (
                    <div className="col-span-full py-16 flex flex-col items-center justify-center text-center space-y-4 border border-dashed border-[var(--card-border)] rounded-2xl p-6 bg-black/5 dark:bg-black/20">
                      <ShieldAlert className="w-12 h-12 text-slate-500 animate-bounce" />
                      <div className="space-y-1">
                        <h4 className="font-orbitron font-bold text-slate-400">NO OBJECTIVES FOUND</h4>
                        <p className="text-slate-500 text-xs font-mono">Zero tasks corresponding to this filter in system cores.</p>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 3. SETTINGS PAGE */}
            {activeTab === "settings" && (
              <motion.div
                key="settings"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -15 }}
                className="max-w-2xl mx-auto space-y-6"
              >
                <div className="glass-panel p-6 rounded-2xl space-y-6">
                  <div className="border-b border-[var(--card-border)] pb-4">
                    <h2 className="text-xl font-orbitron font-extrabold flex items-center gap-2">
                      <Settings className="w-6 h-6 text-purple-400" />
                      SYSTEM PREFERENCES
                    </h2>
                    <p className="text-xs text-slate-400 font-mono mt-1">Configure environment nodes and shell configs.</p>
                  </div>

                  <div className="space-y-4 font-mono text-xs">
                    {/* Theme Toggle option */}
                    <div className="p-4 rounded-xl bg-black/10 dark:bg-black/30 border border-[var(--card-border)] flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-semibold text-slate-200">CRT Monitor Theme</h4>
                        <p className="text-[10px] text-slate-500">Toggle light / dark spectral wavelengths.</p>
                      </div>
                      <button
                        onClick={() => {
                          const nextTheme = theme === "dark" ? "light" : "dark";
                          setTheme(nextTheme);
                          document.documentElement.setAttribute("data-theme", nextTheme);
                          localStorage.setItem("cyber-theme", nextTheme);
                        }}
                        className="px-4 py-2 bg-slate-800 text-slate-200 rounded-xl hover:bg-slate-700 border border-slate-700 text-xs font-bold"
                      >
                        CURRENT: {theme.toUpperCase()}
                      </button>
                    </div>

                    {/* Shield configuration */}
                    <div className="p-4 rounded-xl bg-black/10 dark:bg-black/30 border border-[var(--card-border)] flex items-center justify-between">
                      <div className="space-y-1">
                        <h4 className="font-semibold text-slate-200">Particle Shield Emission</h4>
                        <p className="text-[10px] text-slate-500">Emit live floating vector points on screen backdrop.</p>
                      </div>
                      <button
                        onClick={() => setActiveParticles(!activeParticles)}
                        className={`px-4 py-2 rounded-xl text-xs font-bold border transition-colors ${
                          activeParticles 
                            ? "bg-cyan-500/10 border-cyan-500/30 text-cyan-400 hover:bg-cyan-500/20" 
                            : "bg-slate-800 border-slate-700 text-slate-500"
                        }`}
                      >
                        STATUS: {activeParticles ? "ON" : "OFF"}
                      </button>
                    </div>

                    {/* Import / Export DB */}
                    <div className="p-4 rounded-xl bg-black/10 dark:bg-black/30 border border-[var(--card-border)] space-y-3">
                      <div>
                        <h4 className="font-semibold text-slate-200">Disk Persistence Matrix</h4>
                        <p className="text-[10px] text-slate-500">Inject or duplicate your task files as JSON envelopes.</p>
                      </div>
                      
                      <div className="flex items-center gap-3">
                        <button
                          onClick={triggerExport}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-black hover:opacity-90 font-bold transition-all"
                        >
                          <Download className="w-4 h-4" />
                          EXPORT BACKUP
                        </button>

                        <button
                          onClick={() => fileInputRef.current?.click()}
                          className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border border-[var(--neon-primary)] text-[var(--neon-primary)] hover:bg-[var(--neon-primary)]/10 font-bold transition-all"
                        >
                          <Upload className="w-4 h-4" />
                          IMPORT RESTORE
                        </button>
                      </div>
                    </div>

                    {/* Dev Info */}
                    <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-[10px] text-slate-500 space-y-1.5">
                      <div className="text-[var(--neon-primary)] font-bold mb-1">TERMINAL CONTROL OS SYSTEM DATA:</div>
                      <div>CORE_ENGINE: React 18 / Next.js 14 App Router</div>
                      <div>PERSISTENCE: Server Side JSON file persistence (Disk: data/tasks.json)</div>
                      <div>ENVELOPE CLUSTERS: {tasks.length} secure indexes</div>
                      <div>VISUALS: Framer Motion v10 / Tailwind CSS v4</div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

          </AnimatePresence>
        </div>

        {/* Futuristic Interactive CRT Terminal Console Panel */}
        <section className="p-4 glass-panel border-t border-[var(--card-border)] bg-black/85 select-none relative z-10 flex flex-col h-72 md:h-80 shrink-0 font-mono shadow-[0_-8px_30px_rgba(0,0,0,0.7)]">
          {/* Header toolbar */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-3">
            <div className="flex items-center gap-1.5">
              {/* Fake operating window icons */}
              <div className="w-3 h-3 rounded-full bg-red-500 opacity-80" />
              <div className="w-3 h-3 rounded-full bg-yellow-500 opacity-80" />
              <div className="w-3 h-3 rounded-full bg-green-500 opacity-80" />
              <span className="text-[10px] text-slate-500 ml-3 tracking-widest font-mono flex items-center gap-1">
                <TerminalIcon className="w-3.5 h-3.5 text-cyan-400" />
                SHELL_TERMINAL // v1.0.8
              </span>
            </div>
            
            <div className="flex items-center gap-3 text-[9px] text-slate-500">
              <span className="text-emerald-500/80 animate-pulse">● SECURE SYNCED</span>
              <span>HOST: local_disk</span>
            </div>
          </div>

          {/* Scrollable logs box */}
          <div className="flex-1 overflow-y-auto space-y-1.5 text-xs px-2 mb-2 custom-scrollbar">
            {systemLogs.map((log, idx) => (
              <div key={idx} className="flex items-start gap-2 leading-relaxed">
                <span className="text-[10px] text-slate-600 shrink-0 mt-0.5">[{log.timestamp}]</span>
                <span className={`font-mono ${
                  log.type === "system" 
                    ? "text-slate-400" 
                    : log.type === "success" 
                    ? "text-emerald-400 font-bold" 
                    : log.type === "error" 
                    ? "text-rose-500 font-bold" 
                    : "text-cyan-400"
                }`}>
                  {log.type === "user" ? `> ${log.text}` : `[SYSTEM] // ${log.text}`}
                </span>
              </div>
            ))}
            <div ref={terminalBottomRef} />
          </div>

          {/* Autocomplete popup suggestion box */}
          <AnimatePresence>
            {autocompleteSuggestions.length > 0 && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute bottom-16 left-4 right-4 bg-slate-950 border border-cyan-500/30 rounded-xl p-2.5 z-20 shadow-2xl flex flex-wrap gap-2 items-center text-[10px] text-slate-400"
              >
                <div className="font-bold text-[var(--neon-primary)] mr-2 flex items-center gap-1">
                  <Command className="w-3 h-3 text-[var(--neon-primary)]" />
                  SUGGESTIONS (Tab to select, Arrow keys to scroll):
                </div>
                {autocompleteSuggestions.map((cmd, idx) => (
                  <span
                    key={cmd}
                    onClick={() => {
                      setCommandInput(cmd);
                      setAutocompleteSuggestions([]);
                      commandInputRef.current?.focus();
                    }}
                    className={`px-2 py-1 rounded font-mono border cursor-pointer transition-all ${
                      idx === activeSuggestionIndex
                        ? "bg-[var(--neon-primary)]/10 border-[var(--neon-primary)] text-[var(--neon-primary)]"
                        : "bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-600"
                    }`}
                  >
                    {cmd}
                  </span>
                ))}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Command Prompt Line */}
          <div className="flex items-center gap-2 p-2 bg-slate-950/70 border border-slate-800 rounded-xl">
            <span className="text-[var(--neon-primary)] font-bold text-sm tracking-wider pl-1 font-mono shrink-0 select-none">
              operator@cyber_os:~$
            </span>
            <input
              ref={commandInputRef}
              type="text"
              value={commandInput}
              onChange={(e) => setCommandInput(e.target.value)}
              onKeyDown={handleTerminalKeyDown}
              placeholder='Type "help" to list instructions or add "Task Title" priority:high...'
              className="flex-1 bg-transparent text-[var(--foreground)] outline-none border-none font-mono text-xs focus:ring-0"
              autoComplete="off"
              spellCheck={false}
            />
            {/* Blinking cursor animation */}
            <div className="w-2 h-4 bg-[var(--neon-primary)] animate-cursor-blink shrink-0" />
          </div>

        </section>

      </main>

      {/* Futuristic New Task Dialog modal */}
      <AnimatePresence>
        {isNewTaskModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
            
            {/* Outer blur glow layer */}
            <div className="absolute w-96 h-96 bg-[var(--glow-color)] blur-[100px] pointer-events-none rounded-full" />

            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="w-full max-w-lg glass-panel p-6 rounded-2xl space-y-6 relative border border-cyan-500/20"
            >
              
              <div className="flex items-center justify-between border-b border-[var(--card-border)] pb-3">
                <h3 className="text-md font-orbitron font-extrabold tracking-widest text-[var(--neon-primary)] flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-[var(--neon-primary)]" />
                  INJECT NEW TASK NODE
                </h3>
                <button
                  onClick={() => setIsNewTaskModalOpen(false)}
                  className="text-slate-400 hover:text-white font-bold font-mono text-sm"
                >
                  [ESC] CLOSE
                </button>
              </div>

              {/* Task Form */}
              <form onSubmit={handleCreateTaskForm} className="space-y-4 font-mono text-xs text-slate-300">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 tracking-wider">TASK MATRIX TITLE</label>
                  <input
                    type="text"
                    required
                    value={newTaskTitle}
                    onChange={(e) => setNewTaskTitle(e.target.value)}
                    placeholder="Enter cyber directive description..."
                    className="w-full bg-black/30 border border-slate-800 hover:border-slate-600 focus:border-[var(--neon-primary)] rounded-xl py-2 px-3 focus:outline-none transition-colors"
                  />
                </div>

                {/* Priority Selection & Important toggle */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-slate-500 tracking-wider">THREAT LEVEL PRIORITY</label>
                    <select
                      value={newTaskPriority}
                      onChange={(e) => setNewTaskPriority(e.target.value as any)}
                      className="w-full bg-black/30 border border-slate-800 rounded-xl p-2 focus:outline-none focus:border-[var(--neon-primary)] text-slate-300"
                    >
                      <option value="low" className="bg-slate-900 text-emerald-400">LOW THREAT</option>
                      <option value="medium" className="bg-slate-900 text-amber-400">MEDIUM THREAT</option>
                      <option value="high" className="bg-slate-900 text-rose-500">CRITICAL THREAT</option>
                    </select>
                  </div>

                  <div className="space-y-1.5 flex flex-col justify-end">
                    <button
                      type="button"
                      onClick={() => setNewTaskImportant(!newTaskImportant)}
                      className={`w-full py-2 px-3 rounded-xl border font-bold text-center transition-colors flex items-center justify-center gap-1.5 ${
                        newTaskImportant
                          ? "bg-yellow-500/10 border-yellow-500/40 text-yellow-400"
                          : "bg-black/30 border-slate-800 text-slate-500"
                      }`}
                    >
                      <Star className={`w-3.5 h-3.5 ${newTaskImportant ? "fill-yellow-400 text-yellow-400" : ""}`} />
                      STAR (VITAL STATUS)
                    </button>
                  </div>
                </div>

                {/* Tags input */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-500 tracking-wider">TAGS MATRIX (COMMA SEPARATED)</label>
                  <input
                    type="text"
                    value={newTaskTags}
                    onChange={(e) => setNewTaskTags(e.target.value)}
                    placeholder="e.g. system, api, core"
                    className="w-full bg-black/30 border border-slate-800 focus:border-[var(--neon-primary)] rounded-xl py-2 px-3 focus:outline-none transition-colors"
                  />
                </div>

                {/* Submit actions */}
                <div className="flex items-center gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsNewTaskModalOpen(false)}
                    className="flex-1 py-2.5 rounded-xl border border-slate-800 text-slate-500 hover:text-slate-300 hover:bg-slate-900 font-bold transition-all text-center"
                  >
                    ABORT DIRECTIVE
                  </button>

                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[var(--neon-primary)] to-[var(--neon-secondary)] text-black font-bold hover:opacity-90 transition-all text-center"
                  >
                    INJECT NODE
                  </button>
                </div>

              </form>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
