import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useProjectsWithCache, OngoingProject, CompletedProject } from '../hooks/useProjectsWithCache';
import { supabase } from '../lib/supabase';
import {
  Clock, CheckCircle, AlertCircle, MessageCircle, TrendingUp,
  Calendar, DollarSign, User, Trophy, Zap, Film, Image, FileText, AlertTriangle,
  ChevronDown, Plus, X, Eye, Download, Share2, GripVertical, Timer, Bell,
  ListTodo, Users, MapPin, Send, Trash2, Edit2, CheckSquare, Square, FileText as NotesIcon,
  Search, Filter, Folder, ZoomIn, ArrowUpDown, FolderOpen
} from 'lucide-react';
import ProjectMilestoneVideoUpload from '../components/ProjectMilestoneVideoUpload';
import ProjectTeamChat from '../components/ProjectTeamChat';
import ProjectsPhotoLockUploadModal from '../components/ProjectsPhotoLockUploadModal';
import MilestoneTasksList from '../components/MilestoneTasksList';
import PageHeader from '../components/PageHeader';

interface ProjectSOPEvidence {
  id: string;
  milestone_id: string;
  type: 'photo' | 'video' | 'document';
  url: string;
  thumbnail_url?: string;
  title: string;
  description?: string;
  uploaded_by: string;
  uploaded_at: string;
  evidence_type: string; // 'safety', 'process', 'measurement', 'specification'
}


interface CalendarEvent {
  id: string;
  title: string;
  date: string;
  time: string;
  description?: string;
  location?: string;
  type: 'meeting' | 'deadline' | 'milestone' | 'review';
  contract_id?: string;
  completed?: boolean;
}

interface MilestoneReminder {
  milestone_id: string;
  milestone_name: string;
  due_date: string;
  days_until_due: number;
  status: string;
}

export default function ProjectsEnhanced() {
  const navigate = useNavigate();
  const { user } = useAuth();
  // Use caching hook - returns instant cached data with background updates
  const { completedProjects, ongoingProjects, loading, error, refetch } = useProjectsWithCache(user?.id || '');
  const [activeTab, setActiveTab] = useState<'ongoing' | 'completed'>('ongoing');
  const [selectedProject, setSelectedProject] = useState<OngoingProject | CompletedProject | null>(null);
  const [showMilestoneDetails, setShowMilestoneDetails] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [showProofOfWorkModal, setShowProofOfWorkModal] = useState(false);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showMilestoneTasks, setShowMilestoneTasks] = useState(false);
  const [showReminders, setShowReminders] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const [chatContractId, setChatContractId] = useState<string>('');
  const [chatContractNumber, setChatContractNumber] = useState<string>('');
  const [selectedMilestoneForTasks, setSelectedMilestoneForTasks] = useState<{
    milestoneId: string;
    contractId: string;
    milestoneName: string;
    milestoneNumber: number;
  } | null>(null);
  const [selectedMilestoneForProof, setSelectedMilestoneForProof] = useState<{
    contractId: string;
    milestoneId: string;
    milestoneNumber: number;
    milestoneName: string;
  } | null>(null);
  const [calendarEvents, setCalendarEvents] = useState<CalendarEvent[]>([]);
  const [milestoneReminders, setMilestoneReminders] = useState<MilestoneReminder[]>([]);
  const [contractorId, setContractorId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  // Fetch contractor ID when user is available
  useEffect(() => {
    if (user) {
      fetchContractorId();
    }
  }, [user]);

  const fetchContractorId = async () => {
    try {
      const { data, error } = await supabase
        .from('contractor_profiles')
        .select('id')
        .eq('user_id', user?.id)
        .single();

      if (error) throw error;
      setContractorId(data?.id || null);
    } catch (err) {
      console.error('Failed to fetch contractor ID:', err);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] flex items-center justify-center p-6">
        <div className="bg-white p-10 rounded-[2.5rem] border border-slate-200/60 shadow-xl shadow-slate-200/50 max-w-sm w-full text-center space-y-6">
          <div className="w-20 h-20 bg-indigo-50 rounded-3xl flex items-center justify-center mx-auto shadow-inner">
            <User className="w-10 h-10 text-indigo-600" />
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-black text-slate-950 tracking-tight">Access Restricted</h2>
            <p className="text-slate-500 font-medium leading-relaxed">Please sign in to view and manage your professional projects.</p>
          </div>
          <button 
            onClick={() => navigate('/login')}
            className="w-full py-4 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-300 font-bold text-sm shadow-lg shadow-slate-200"
          >
            Sign In Now
          </button>
        </div>
      </div>
    );
  }

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency || 'UGX',
      minimumFractionDigits: 0,
    }).format(amount);
  };

  // Calculate total project budget from milestones
  const calculateProjectBudget = (project: OngoingProject | CompletedProject) => {
    if (!project.milestones) return 0;
    return project.milestones.reduce((total, milestone) => {
      return total + (milestone.milestone_budget || 0);
    }, 0);
  };

  // Filter and sort projects
  const getFilteredAndSortedProjects = (projects: (OngoingProject | CompletedProject)[]) => {
    let filtered = projects.filter(project => {
      const matchesSearch =
        project.client_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.contract_number.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ||
        project.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    // Sort projects
    filtered.sort((a, b) => {
      let compareValue = 0;

      switch (sortBy) {
        case 'date':
          compareValue = new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime();
          break;
        case 'amount':
          compareValue = (a.contract_amount || 0) - (b.contract_amount || 0);
          break;
        case 'client':
          compareValue = a.client_name.localeCompare(b.client_name);
          break;
        default:
          compareValue = 0;
      }

      return sortOrder === 'asc' ? compareValue : -compareValue;
    });

    return filtered;
  };

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatDateTime = (date: string, time?: string) => {
    const d = new Date(date);
    return d.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: time ? undefined : '2-digit',
      minute: time ? undefined : '2-digit'
    });
  };


  const loadMilestoneReminders = (project: OngoingProject) => {
    const now = new Date();
    const reminders: MilestoneReminder[] = (project.milestones || []).map(milestone => {
      const dueDate = new Date(milestone.due_date);
      const daysUntilDue = Math.floor((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
      
      return {
        milestone_id: milestone.id,
        milestone_name: milestone.milestone_name,
        due_date: milestone.due_date,
        days_until_due: daysUntilDue,
        status: milestone.status
      };
    });
    
    setMilestoneReminders(reminders.sort((a, b) => a.days_until_due - b.days_until_due));
  };

  const generateCalendarEvents = (project: OngoingProject): CalendarEvent[] => {
    const events: CalendarEvent[] = [];
    
    (project.milestones || []).forEach((milestone, idx) => {
      events.push({
        id: `milestone-${milestone.id}`,
        title: `Milestone: ${milestone.milestone_name}`,
        date: milestone.due_date,
        time: '09:00',
        type: 'milestone',
        contract_id: project.id,
        description: milestone.description,
        completed: milestone.status === 'paid' || milestone.status === 'completed'
      });
    });
    
    return events;
  };

  // Project Notes Modal
  const NotesModal = ({ project }: { project: OngoingProject | CompletedProject }) => {
    const [notes, setNotes] = useState('');
    const [saving, setSaving] = useState(false);
    const [loaded, setLoaded] = useState(false);

    // Load notes from database without blocking UI
    useEffect(() => {
      const loadNotes = async () => {
        try {
          const { data, error } = await supabase
            .from('project_notes')
            .select('content')
            .eq('contract_id', project.id)
            .single();

          if (error && error.code !== 'PGRST116') {
            throw error;
          }

          setNotes(data?.content || '');
        } catch (err) {
          console.error('Failed to load notes:', err);
        } finally {
          setLoaded(true);
        }
      };

      loadNotes();
    }, [project.id]);

    // Auto-save notes with debounce
    useEffect(() => {
      const timer = setTimeout(async () => {
        if (!loaded) return;

        try {
          setSaving(true);
          const { data: existing } = await supabase
            .from('project_notes')
            .select('id')
            .eq('contract_id', project.id)
            .single();

          if (existing) {
            // Update existing note
            await supabase
              .from('project_notes')
              .update({ content: notes })
              .eq('contract_id', project.id);
          } else {
            // Create new note
            if (contractorId) {
              await supabase
                .from('project_notes')
                .insert({
                  contract_id: project.id,
                  contractor_id: contractorId,
                  content: notes
                });
            }
          }
        } catch (err) {
          console.error('Failed to save notes:', err);
        } finally {
          setSaving(false);
        }
      }, 1000); // Debounce 1 second

      return () => clearTimeout(timer);
    }, [notes, project.id, contractorId, loaded]);

    return (
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6">
        <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden border border-slate-200/60 duration-300">
          {/* Header */}
          <div className="flex justify-between items-center p-8 border-b border-slate-100">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-950 tracking-tight">Project Notes</h2>
              <p className="text-slate-500 text-sm font-medium">{project.client_name} • #{project.contract_number}</p>
            </div>
            <button
              onClick={() => setShowNotes(false)}
              className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all duration-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Notes Editor */}
          <div className="p-8">
            <div className="relative group">
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Capture important project details, requirements, or meeting minutes here..."
                className="w-full h-80 p-6 bg-slate-50/50 border-2 border-transparent focus:border-indigo-500/20 focus:bg-white rounded-[2rem] text-slate-900 placeholder:text-slate-400 font-medium leading-relaxed resize-none transition-all outline-none"
              />
              <div className="absolute bottom-4 right-6 flex items-center gap-2">
                {saving ? (
                  <div className="flex items-center gap-2 px-3 py-1 bg-indigo-50 text-indigo-600 rounded-full text-[10px] font-black uppercase tracking-widest animate-pulse">
                    <Zap className="w-3 h-3 fill-indigo-600" /> Saving
                  </div>
                ) : (
                  <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                    All changes saved
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-8 border-t border-slate-50 bg-slate-50/50 flex justify-end">
            <button
              onClick={() => setShowNotes(false)}
              className="px-8 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-300 font-bold text-sm shadow-xl shadow-slate-200"
            >
              Close Workspace
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Milestone-Specific Task Management Modal
  const MilestoneTaskManagementModal = ({
    milestone,
    contractId
  }: {
    milestone: { id: string; milestone_name: string; milestone_number: number };
    contractId: string;
  }) => {
    return (
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6">
        <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden border border-slate-200/60 duration-300">
          {/* Header */}
          <div className="flex justify-between items-center p-8 border-b border-slate-100 bg-white relative">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-tighter">Phase {milestone.milestone_number}</span>
                <h2 className="text-2xl font-black text-slate-950 tracking-tight">Milestone Tasks</h2>
              </div>
              <p className="text-slate-500 text-sm font-medium">{milestone.milestone_name}</p>
            </div>
            <button
              onClick={() => setShowMilestoneTasks(false)}
              className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all duration-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Task List Component */}
          <div className="p-8 max-h-[60vh] overflow-y-auto bg-slate-50/30">
            <div className="bg-white rounded-3xl border border-slate-200/60 p-6 shadow-sm">
              <MilestoneTasksList
                milestoneId={milestone.id}
                contractId={contractId}
                showActions={true}
                onTasksUpdated={() => {
                  refetch();
                }}
              />
            </div>
          </div>
          
          <div className="p-8 border-t border-slate-50 bg-white flex justify-end">
            <button
              onClick={() => setShowMilestoneTasks(false)}
              className="px-8 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-300 font-bold text-sm shadow-xl shadow-slate-200"
            >
              OK
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Calendar Modal
  const CalendarModal = ({ project }: { project: OngoingProject | CompletedProject }) => {
    const events = generateCalendarEvents(project as OngoingProject);

    return (
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6">
        <div className="bg-white w-full max-w-4xl rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden border border-slate-200/60 duration-300">
          {/* Header */}
          <div className="flex justify-between items-center p-8 border-b border-slate-100">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-950 tracking-tight">Project Calendar</h2>
              <p className="text-slate-500 text-sm font-medium">Important dates, appointments and delivery schedules</p>
            </div>
            <button
              onClick={() => setShowCalendar(false)}
              className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all duration-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Calendar Events */}
          <div className="p-8 max-h-[60vh] overflow-y-auto bg-slate-50/30">
            <div className="grid grid-cols-1 gap-4">
              {events.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                  <Calendar className="w-12 h-12 text-slate-200 mb-4" />
                  <p className="text-slate-500 font-bold">No events scheduled</p>
                </div>
              ) : (
                events.map(event => (
                  <div key={event.id} className={`group relative p-6 bg-white rounded-3xl border transition-all duration-300 ${
                    event.completed 
                      ? 'border-emerald-100 bg-emerald-50/10' 
                      : 'border-slate-100 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50/50'
                  }`}>
                    <div className="flex items-start justify-between gap-6">
                      <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest ${
                            event.type === 'milestone' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-600'
                          }`}>
                            {event.type}
                          </span>
                          <div className="flex items-center gap-2 text-slate-400">
                            <Calendar className="w-3.5 h-3.5" />
                            <span className="text-xs font-bold">{formatDate(event.date)}</span>
                          </div>
                        </div>
                        <h4 className={`text-lg font-bold ${event.completed ? 'text-slate-400 line-through' : 'text-slate-900'}`}>
                          {event.title}
                        </h4>
                        {event.description && (
                          <p className="text-sm text-slate-500 font-medium leading-relaxed">{event.description}</p>
                        )}
                      </div>
                      
                      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
                        event.completed ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-50 text-slate-400'
                      }`}>
                        {event.completed ? <CheckCircle className="w-6 h-6" /> : <Clock className="w-6 h-6" />}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
          
          <div className="p-8 border-t border-slate-50 bg-white flex justify-end">
            <button
              onClick={() => setShowCalendar(false)}
              className="px-8 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-300 font-bold text-sm shadow-xl shadow-slate-200"
            >
              Done
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Reminders Modal
  const RemindersModal = ({ project }: { project: OngoingProject | CompletedProject }) => {
    const getUrgency = (daysUntilDue: number) => {
      if (daysUntilDue < 0) return { 
        bg: 'bg-rose-50', 
        border: 'border-rose-100', 
        text: 'text-rose-700', 
        icon: 'text-rose-500',
        label: 'Overdue' 
      };
      if (daysUntilDue <= 7) return { 
        bg: 'bg-orange-50', 
        border: 'border-orange-100', 
        text: 'text-orange-700', 
        icon: 'text-orange-500',
        label: 'Urgent' 
      };
      return { 
        bg: 'bg-indigo-50', 
        border: 'border-indigo-100', 
        text: 'text-indigo-700', 
        icon: 'text-indigo-500',
        label: 'Upcoming' 
      };
    };

    return (
      <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 md:p-6">
        <div className="bg-white w-full max-w-2xl rounded-[2.5rem] shadow-2xl shadow-slate-900/20 overflow-hidden border border-slate-200/60 duration-300">
          {/* Header */}
          <div className="flex justify-between items-center p-8 border-b border-slate-100">
            <div className="space-y-1">
              <h2 className="text-2xl font-black text-slate-950 tracking-tight">Phase Reminders</h2>
              <p className="text-slate-500 text-sm font-medium">Never miss a critical project milestone</p>
            </div>
            <button
              onClick={() => setShowReminders(false)}
              className="w-12 h-12 flex items-center justify-center bg-slate-50 hover:bg-slate-100 text-slate-400 hover:text-slate-900 rounded-2xl transition-all duration-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Reminders List */}
          <div className="p-8 max-h-[60vh] overflow-y-auto bg-slate-50/30">
            <div className="grid grid-cols-1 gap-4">
              {milestoneReminders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
                  <Bell className="w-12 h-12 text-slate-200 mb-4" />
                  <p className="text-slate-500 font-bold">No reminders active</p>
                </div>
              ) : (
                milestoneReminders.map(reminder => {
                  const urgency = getUrgency(reminder.days_until_due);
                  return (
                    <div key={reminder.milestone_id} className={`p-6 rounded-3xl border transition-all duration-300 ${urgency.bg} ${urgency.border}`}>
                      <div className="flex items-start justify-between gap-6">
                        <div className="flex-1 space-y-4">
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-widest bg-white ${urgency.text} border ${urgency.border}`}>
                              {urgency.label}
                            </span>
                            <div className="flex items-center gap-2 text-slate-400">
                              <Calendar className="w-3.5 h-3.5" />
                              <span className="text-xs font-bold text-slate-600">{formatDate(reminder.due_date)}</span>
                            </div>
                          </div>
                          
                          <h4 className={`text-lg font-bold text-slate-900`}>
                            {reminder.milestone_name}
                          </h4>
                          
                          <div className="flex items-center gap-2">
                            <div className={`w-8 h-8 rounded-full bg-white flex items-center justify-center ${urgency.icon} shadow-sm border ${urgency.border}`}>
                              <Timer className="w-4 h-4" />
                            </div>
                            <span className={`text-sm font-bold ${urgency.text}`}>
                              {reminder.days_until_due < 0
                                ? `${Math.abs(reminder.days_until_due)} days overdue`
                                : reminder.days_until_due === 0
                                ? 'Due today'
                                : `${reminder.days_until_due} days remaining`}
                            </span>
                          </div>
                        </div>
                        
                        <div className={`w-12 h-12 rounded-2xl bg-white flex items-center justify-center ${urgency.icon} shadow-sm border ${urgency.border}`}>
                          <Bell className="w-6 h-6" />
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
          
          <div className="p-8 border-t border-slate-50 bg-white flex justify-end">
            <button
              onClick={() => setShowReminders(false)}
              className="px-8 py-3.5 bg-slate-900 hover:bg-indigo-600 text-white rounded-2xl transition-all duration-300 font-bold text-sm shadow-xl shadow-slate-200"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Ongoing Projects Tab
  const renderOngoingProjects = () => {
    const filteredProjects = getFilteredAndSortedProjects(ongoingProjects);
    return (
      <div className="grid grid-cols-1 gap-10">
        {!loading && filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2rem] border border-slate-200/60 shadow-sm">
            <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mb-6">
              <FolderOpen className="w-10 h-10 text-slate-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No projects found</h3>
            <p className="text-slate-500 max-w-xs text-center">
              {searchQuery || statusFilter !== 'all' 
                ? "We couldn't find any projects matching your current filters." 
                : "You don't have any ongoing projects at the moment."}
            </p>
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group bg-white rounded-[2.5rem] border border-slate-200/60 overflow-hidden hover:shadow-2xl hover:shadow-indigo-100/50 transition-all duration-500"
            >
              {/* Project Header - Handcrafted Look */}
              <div className="relative p-8 md:p-10 border-b border-slate-100 bg-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-50/30 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-indigo-100/40 transition-colors duration-500"></div>
                
                <div className="relative flex flex-col md:flex-row items-start justify-between gap-8 mb-10">
                  <div className="flex-1 space-y-3">
                    <div className="flex items-center gap-3">
                      <span className="px-3 py-1 bg-indigo-50 text-indigo-600 text-xs font-bold rounded-full uppercase tracking-wider">
                        {project.status || 'Active'}
                      </span>
                      <span className="text-slate-400 font-medium text-sm">Contract #{project.contract_number}</span>
                    </div>
                    <h3 className="text-3xl font-extrabold text-slate-950 tracking-tight group-hover:text-indigo-600 transition-colors">
                      {project.client_name}
                    </h3>
                  </div>

                  <div className="flex flex-col items-end">
                    <div className="text-3xl font-black text-slate-950">
                      {formatCurrency(calculateProjectBudget(project), project.currency_code)}
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Project Budget</p>
                  </div>
                </div>

                {/* Progress Visual - Minimalist & Modern */}
                <div className="relative mb-10">
                  <div className="flex items-end justify-between mb-4">
                    <div className="space-y-1">
                      <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Overall Progress</span>
                      <div className="flex items-center gap-2">
                        <span className="text-4xl font-black text-slate-950 leading-none">{project.progress_percentage}</span>
                        <span className="text-xl font-bold text-indigo-600">%</span>
                      </div>
                    </div>
                    <div className="flex -space-x-3">
                      {[1, 2, 3].map((i) => (
                        <div key={i} className="w-10 h-10 rounded-full border-2 border-white bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500">
                          {String.fromCharCode(64 + i)}
                        </div>
                      ))}
                      <div className="w-10 h-10 rounded-full border-2 border-white bg-indigo-600 flex items-center justify-center text-[10px] font-bold text-white">
                        +4
                      </div>
                    </div>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-4 overflow-hidden p-1">
                    <div
                      className="bg-indigo-600 h-full rounded-full transition-all duration-1000 ease-out shadow-lg shadow-indigo-200"
                      style={{ width: `${project.progress_percentage}%` }}
                    ></div>
                  </div>
                </div>

                {/* Key Metrics */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 relative">
                  <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Start Date</span>
                    </div>
                    <div className="text-sm font-bold text-slate-800">{formatDate(project.contract_start_date)}</div>
                  </div>
                  <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Deadline</span>
                    </div>
                    <div className="text-sm font-bold text-slate-800">{formatDate(project.contract_end_date)}</div>
                  </div>
                  <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <TrendingUp className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Milestones</span>
                    </div>
                    <div className="text-sm font-bold text-slate-800">{project.milestones.length} </div>
                  </div>
                  <div className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100">
                    <div className="flex items-center gap-2 text-slate-400 mb-1">
                      <Zap className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Status</span>
                    </div>
                    <div className="text-sm font-bold text-emerald-600">On Track</div>
                  </div>
                </div>
              </div>

              {/* Milestones - Detailed Curation */}
              <div className="p-8 md:p-10 bg-slate-50/30">
                <div className="flex items-center justify-between mb-8">
                  <h4 className="text-xl font-bold text-slate-900 flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
                      <TrendingUp className="w-4 h-4 text-indigo-600" />
                    </div>
                    Milestones
                  </h4>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
                  {project.milestones.map((milestone) => (
                    <div
                      key={milestone.id}
                      className="group/milestone relative bg-white p-6 rounded-3xl border border-slate-200/60 hover:border-indigo-200 hover:shadow-xl hover:shadow-indigo-50/50 transition-all duration-300"
                    >
                      <div className="flex items-start justify-between mb-6">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-black text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded uppercase tracking-tighter">
                              Phase {milestone.milestone_number}
                            </span>
                            {milestone.status === 'completed' && (
                              <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-tighter">
                                Verified
                              </span>
                            )}
                          </div>
                          <h5 className="text-lg font-bold text-slate-900 group-hover/milestone:text-indigo-600 transition-colors">
                            {milestone.milestone_name}
                          </h5>
                        </div>
                        <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-colors ${
                          milestone.status === 'completed' 
                            ? 'bg-emerald-50 text-emerald-600' 
                            : 'bg-slate-50 text-slate-400 group-hover/milestone:bg-indigo-50 group-hover/milestone:text-indigo-600'
                        }`}>
                          {milestone.status === 'completed' ? (
                            <CheckCircle className="w-6 h-6" />
                          ) : (
                            <Clock className="w-6 h-6" />
                          )}
                        </div>
                      </div>

                      <p className="text-sm text-slate-500 mb-6 line-clamp-2 font-medium">
                        {milestone.description || 'Detailed phase objectives and delivery requirements for this milestone.'}
                      </p>

                      <div className="space-y-4 mb-8">
                        <div className="flex items-end justify-between">
                          <div className="flex flex-col">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Budget</span>
                            <span className="text-sm font-extrabold text-slate-800">
                              {formatCurrency(milestone.amount_ugx, milestone.currency_code)}
                            </span>
                          </div>
                          <span className="text-xs font-bold text-slate-400">{milestone.percentage_of_contract}%</span>
                        </div>
                        <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full transition-all duration-700 ${
                              milestone.status === 'completed' ? 'bg-emerald-500' : 'bg-indigo-500'
                            }`}
                            style={{ width: `${milestone.status === 'completed' ? 100 : 40}%` }}
                          ></div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                        <div className="flex items-center gap-2 text-slate-400">
                          <Calendar className="w-3.5 h-3.5" />
                          <span className="text-xs font-semibold">{formatDate(milestone.due_date)}</span>
                        </div>
                        
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setSelectedMilestoneForTasks({
                                milestoneId: milestone.id,
                                contractId: project.id,
                                milestoneName: milestone.milestone_name,
                                milestoneNumber: milestone.milestone_number,
                              });
                              setShowMilestoneTasks(true);
                            }}
                            className="w-10 h-10 flex items-center justify-center bg-slate-50 hover:bg-emerald-50 text-slate-400 hover:text-emerald-600 rounded-xl transition-all duration-300"
                            title="Task List"
                          >
                            <ListTodo className="w-5 h-5" />
                          </button>
                          <button
                            onClick={() => {
                              setSelectedMilestoneForProof({
                                contractId: project.id,
                                milestoneId: milestone.id,
                                milestoneNumber: milestone.milestone_number,
                                milestoneName: milestone.milestone_name,
                              });
                              setShowProofOfWorkModal(true);
                            }}
                            className="px-5 py-2.5 bg-slate-900 hover:bg-indigo-600 text-white text-xs font-bold rounded-xl transition-all duration-300 flex items-center gap-2 shadow-lg shadow-slate-200"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Evidence
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Navigation - Glassmorphism Dock */}
              <div className="px-8 py-6 bg-white border-t border-slate-100">
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => navigate(`/projects/${project.id}/media`)}
                      className="flex items-center gap-2.5 px-5 py-2.5 bg-slate-50 hover:bg-purple-50 text-slate-600 hover:text-purple-700 rounded-2xl transition-all duration-300 font-bold text-xs border border-transparent hover:border-purple-100"
                    >
                      <Image className="w-4 h-4" />
                      <span>Media Assets</span>
                    </button>
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        loadMilestoneReminders(project);
                        setShowReminders(true);
                      }}
                      className="flex items-center gap-2.5 px-5 py-2.5 bg-slate-50 hover:bg-rose-50 text-slate-600 hover:text-rose-700 rounded-2xl transition-all duration-300 font-bold text-xs border border-transparent hover:border-rose-100"
                    >
                      <Bell className="w-4 h-4" />
                      <span>Reminders</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowNotes(true);
                      }}
                      className="w-11 h-11 flex items-center justify-center bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 rounded-2xl transition-all duration-300 border border-transparent hover:border-emerald-100"
                      title="Project Notes"
                    >
                      <NotesIcon className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setSelectedProject(project);
                        setShowCalendar(true);
                      }}
                      className="w-11 h-11 flex items-center justify-center bg-slate-50 hover:bg-indigo-50 text-slate-600 hover:text-indigo-700 rounded-2xl transition-all duration-300 border border-transparent hover:border-indigo-100"
                      title="Calendar"
                    >
                      <Calendar className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => {
                        setChatContractId(project.id);
                        setChatContractNumber(project.contract_number);
                        setShowChat(true);
                      }}
                      className="flex items-center gap-2.5 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl transition-all duration-300 font-bold text-xs shadow-lg shadow-indigo-100"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Team Workspace</span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    );
  };


  // Team Chat
  if (showChat) {
    return (
      <ProjectTeamChat
        contractId={chatContractId}
        contractNumber={chatContractNumber}
        onClose={() => setShowChat(false)}
      />
    );
  }

  // Proof of Work Modal
  if (showProofOfWorkModal && selectedMilestoneForProof && contractorId) {
    return (
      <ProjectsPhotoLockUploadModal
        milestoneId={selectedMilestoneForProof.milestoneId}
        milestoneNumber={selectedMilestoneForProof.milestoneNumber}
        milestoneName={selectedMilestoneForProof.milestoneName}
        contractorId={contractorId}
        onSuccess={async () => {
          setShowProofOfWorkModal(false);
          setSelectedMilestoneForProof(null);
          await refetch();
        }}
        onClose={() => {
          setShowProofOfWorkModal(false);
          setSelectedMilestoneForProof(null);
        }}
      />
    );
  }

  // Milestone-Specific Task Management Modal
  if (showMilestoneTasks && selectedMilestoneForTasks) {
    return (
      <MilestoneTaskManagementModal
        milestone={{
          id: selectedMilestoneForTasks.milestoneId,
          milestone_name: selectedMilestoneForTasks.milestoneName,
          milestone_number: selectedMilestoneForTasks.milestoneNumber,
        }}
        contractId={selectedMilestoneForTasks.contractId}
      />
    );
  }

  // Notes Modal
  if (showNotes && selectedProject) {
    return <NotesModal project={selectedProject} />;
  }

  // Calendar Modal
  if (showCalendar && selectedProject) {
    return <CalendarModal project={selectedProject} />;
  }

  // Reminders Modal
  if (showReminders && selectedProject) {
    return <RemindersModal project={selectedProject} />;
  }

  // Completed Projects Tab
  const renderCompletedProjects = () => {
    const filteredProjects = getFilteredAndSortedProjects(completedProjects);
    return (
      <div className="grid grid-cols-1 gap-10">
        {!loading && filteredProjects.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 bg-white rounded-[2rem] border border-slate-200/60 shadow-sm">
            <div className="w-20 h-20 bg-emerald-50 rounded-full flex items-center justify-center mb-6">
              <CheckCircle className="w-10 h-10 text-emerald-300" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No completed projects</h3>
            <p className="text-slate-500 max-w-xs text-center">
              {searchQuery || statusFilter !== 'all' 
                ? "We couldn't find any completed projects matching your filters." 
                : "You haven't completed any projects yet. Keep up the great work!"}
            </p>
          </div>
        ) : (
          filteredProjects.map((project) => (
            <div
              key={project.id}
              className="group bg-white rounded-[2.5rem] border border-emerald-100 overflow-hidden hover:shadow-2xl hover:shadow-emerald-100/50 transition-all duration-500"
            >
              {/* Completed Header - Prestige Look */}
              <div className="relative p-8 md:p-10 border-b border-emerald-50 bg-white">
                <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-50/40 rounded-full -mr-32 -mt-32 blur-3xl group-hover:bg-emerald-100/50 transition-colors duration-500"></div>
                
                <div className="relative flex flex-col md:flex-row items-start justify-between gap-8 mb-8">
                  <div className="flex-1 space-y-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 bg-emerald-100 rounded-2xl flex items-center justify-center shadow-inner">
                        <Trophy className="w-6 h-6 text-emerald-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded uppercase tracking-tighter">Completed</span>
                          <span className="text-slate-400 font-medium text-sm">Contract #{project.contract_number}</span>
                        </div>
                        <h3 className="text-3xl font-extrabold text-slate-950 tracking-tight group-hover:text-emerald-700 transition-colors">
                          {project.client_name}
                        </h3>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col items-end">
                    <div className="text-3xl font-black text-slate-950">
                      {formatCurrency(calculateProjectBudget(project), project.currency_code)}
                    </div>
                    <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">Final Investment</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
                  <div className="p-5 bg-emerald-50/30 rounded-3xl border border-emerald-100/50">
                    <div className="flex items-center gap-2 text-emerald-600/70 mb-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Timeline</span>
                    </div>
                    <div className="text-sm font-bold text-slate-800">
                      {formatDate(project.contract_start_date)} — {formatDate(project.completion_date || project.contract_end_date)}
                    </div>
                  </div>
                  <div className="p-5 bg-emerald-50/30 rounded-3xl border border-emerald-100/50">
                    <div className="flex items-center gap-2 text-emerald-600/70 mb-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Final Status</span>
                    </div>
                    <div className="text-sm font-bold text-emerald-700 flex items-center gap-2">
                      100% Delivered <Zap className="w-3 h-3 fill-emerald-500" />
                    </div>
                  </div>
                  <div className="p-5 bg-emerald-50/30 rounded-3xl border border-emerald-100/50">
                    <div className="flex items-center gap-2 text-emerald-600/70 mb-1">
                      <Trophy className="w-3.5 h-3.5" />
                      <span className="text-[10px] font-bold uppercase tracking-wider">Outcome</span>
                    </div>
                    <div className="text-sm font-bold text-slate-800">Successful Delivery</div>
                  </div>
                </div>
              </div>

              {/* Achievements & Summary */}
              <div className="p-8 md:p-10 bg-slate-50/30 grid grid-cols-1 lg:grid-cols-2 gap-10">
                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
                      <FileText className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-900">Project Summary</h4>
                  </div>
                  <p className="text-slate-600 text-lg leading-relaxed font-medium italic">
                    "{project.summary || 'No project summary available. This project was successfully completed according to all specified milestones and quality standards.'}"
                  </p>
                </div>

                <div className="space-y-6">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white rounded-xl shadow-sm border border-slate-100 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-emerald-600" />
                    </div>
                    <h4 className="text-xl font-bold text-slate-900">Key Achievements</h4>
                  </div>
                  {project.key_achievements && project.key_achievements.length > 0 ? (
                    <div className="grid grid-cols-1 gap-4">
                      {project.key_achievements.map((achievement, idx) => (
                        <div key={idx} className="flex items-center gap-4 p-4 bg-white rounded-2xl border border-slate-100 shadow-sm group/item hover:border-emerald-200 transition-all">
                          <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center flex-shrink-0 group-hover/item:bg-emerald-500 group-hover/item:text-white transition-colors">
                            <CheckCircle className="w-4 h-4" />
                          </div>
                          <span className="text-slate-700 font-semibold">{achievement}</span>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="p-8 bg-white rounded-3xl border border-dashed border-slate-200 text-center text-slate-400 font-medium">
                      No specific achievements recorded for this project.
                    </div>
                  )}
                </div>
              </div>

              {/* Client Feedback - Testimonial Style */}
              {(project.rating || project.testimonial) && (
                <div className="px-8 py-8 bg-emerald-950 text-white relative overflow-hidden">
                  <div className="absolute top-0 left-0 w-full h-full opacity-10">
                    <div className="absolute top-10 right-10 w-40 h-40 border-8 border-white rounded-full"></div>
                    <div className="absolute bottom-10 left-10 w-20 h-20 bg-white rounded-full"></div>
                  </div>
                  
                  <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
                    <div className="flex-1 text-center md:text-left">
                      <p className="text-emerald-300 text-xs font-bold uppercase tracking-widest mb-4">Client Testimonial</p>
                      <p className="text-xl md:text-2xl font-medium leading-relaxed italic">
                        "{project.testimonial || 'The service provided was exceptional. Every milestone was met with professional precision and quality.'}"
                      </p>
                    </div>
                    
                    <div className="flex flex-col items-center gap-2 p-6 bg-white/10 backdrop-blur-md rounded-[2rem] border border-white/20 min-w-[180px]">
                      <div className="flex gap-1 mb-2">
                        {Array(5).fill(0).map((_, i) => (
                          <Star
                            key={i}
                            className={`w-5 h-5 ${i < Math.floor(project.rating || 5) ? 'fill-yellow-400 text-yellow-400' : 'text-white/20'}`}
                          />
                        ))}
                      </div>
                      <span className="text-xs font-bold text-emerald-200 uppercase tracking-widest">Verified Rating</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] p-4 sm:p-8 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <PageHeader
          icon={FileText}
          subtitle="Instant Reports"
          title={<>Project <span className="text-indigo-600">Management</span></>}
          description="Track milestones, collaborate with your team, improve policy compliance, and share progress reports."
        >
          <div className="scrollbar-hide flex w-full min-w-0 gap-2 overflow-x-auto rounded-2xl border border-slate-200/60 bg-white p-1.5 shadow-sm sm:inline-flex sm:w-auto sm:max-w-none">
            <button
              type="button"
              onClick={() => setActiveTab('ongoing')}
              className={`flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 touch-manipulation sm:px-6 ${
                activeTab === 'ongoing'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Clock className={`h-5 w-5 shrink-0 ${activeTab === 'ongoing' ? 'animate-pulse' : ''}`} />
              <span>Ongoing</span>
              <span className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'ongoing' ? 'bg-indigo-500/30 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {ongoingProjects.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('completed')}
              className={`flex min-h-[48px] shrink-0 items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition-all duration-300 touch-manipulation sm:px-6 ${
                activeTab === 'completed'
                  ? 'bg-emerald-600 text-white shadow-lg shadow-emerald-200'
                  : 'text-slate-500 hover:bg-slate-50 hover:text-slate-800'
              }`}
            >
              <Trophy className="h-5 w-5 shrink-0" />
              <span>Completed</span>
              <span className={`rounded-full px-2 py-0.5 text-xs ${
                activeTab === 'completed' ? 'bg-emerald-500/30 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {completedProjects.length}
              </span>
            </button>
          </div>
        </PageHeader>

        {/* Search & Filters Glassmorphism Bar */}
        {(activeTab === 'ongoing' || activeTab === 'completed') && (
          <div className="mb-10 bg-white/70 backdrop-blur-md rounded-3xl p-6 border border-white shadow-xl shadow-slate-200/50 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
              {/* Search */}
              <div className="md:col-span-5 relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400 group-focus-within:text-indigo-500 transition-colors" />
                <input
                  type="text"
                  placeholder="Search by client or contract..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500/20 text-slate-900 placeholder:text-slate-400 font-medium transition-all"
                />
              </div>

              {/* Status Filter */}
              <div className="md:col-span-3 relative">
                <Filter className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500/20 text-slate-900 font-medium appearance-none cursor-pointer transition-all"
                >
                  <option value="all">All Statuses</option>
                  <option value="active">Active</option>
                  <option value="completed">Completed</option>
                  <option value="on_hold">On Hold</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>

              {/* Sort By */}
              <div className="md:col-span-2 relative">
                <ArrowUpDown className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500/20 text-slate-900 font-medium appearance-none cursor-pointer transition-all"
                >
                  <option value="date">Sort by Date</option>
                  <option value="amount">Sort by Budget</option>
                  <option value="client">Sort by Client</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />
              </div>

              {/* Sort Order */}
              <div className="md:col-span-2">
                <button
                  onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                  className="w-full h-full flex items-center justify-center gap-2 py-3.5 bg-slate-50 hover:bg-slate-100 text-slate-700 font-bold rounded-2xl transition-all"
                >
                  {sortOrder === 'asc' ? 'Ascending' : 'Descending'}
                </button>
              </div>
            </div>
          </div>
        )}

        {error && (
          <div className="mb-10 p-6 bg-rose-50 border border-rose-100 rounded-[2rem] flex items-center gap-4 shadow-sm duration-500">
            <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm border border-rose-100">
              <AlertCircle className="w-6 h-6 text-rose-600" />
            </div>
            <div>
              <p className="text-rose-950 font-black text-sm uppercase tracking-widest">Error Loading Data</p>
              <p className="text-rose-700 font-medium">{error}</p>
            </div>
          </div>
        )}

        <div>
          {activeTab === 'ongoing' ? renderOngoingProjects() : renderCompletedProjects()}
        </div>
      </div>
    </div>
  );
}
