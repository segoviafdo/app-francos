import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { 
  Calendar, 
  CheckCircle, 
  Clock, 
  User, 
  LogOut, 
  ShieldCheck, 
  Database,
  Search,
  Lock,
  Plus, 
  Trash2,
  CalendarDays,
  History,
  TrendingUp,
  Briefcase,
  AlertCircle,
  ChevronRight,
  Info,
  CheckCircle2,
  XCircle,
  Clock4,
  ArrowRight,
  Tag,
  Users,
  UserCheck,
  ShieldAlert,
  ArrowUpRight,
  ArrowDownLeft,
  RotateCcw,
  Undo2,
  FileText,
  Download
} from 'lucide-react';

// --- Tipos ---

type FrancoStatus = 'available' | 'pending' | 'spent' | 'pending_registration' | 'rejected_registration';

interface Franco {
  id: string;
  dateEarned: string;
  status: FrancoStatus;
  reverted?: boolean;
}

interface Request {
  id: string;
  employeeId: string;
  employeeName: string;
  dateRequested: string;
  daysCount: number;
  linkedFrancoIds: string[];
  status: 'pending_supervisor' | 'approved' | 'rejected' | 'cancelled';
  requestDate: string;
  reverted?: boolean;
}

interface Employee {
  id: string; 
  name: string;
  dni: string; 
  role: 'employee' | 'supervisor';
  supervisorDnis: string[];
  francos: Franco[];
}

// --- Base de Datos Cargada desde OCR ---

const RAW_DATA = [
  { name: "ORTIZ RAUL ALFREDO", dni: "25030764", s1: "25901036", s2: "25901036" },
  { name: "ANDRADE JORGE ARIEL", dni: "24880880", s1: "25030764", s2: "28075654" },
  { name: "MASO GUILLERMO JAVIER", dni: "22632488", s1: "25030764", s2: "28075654" },
  { name: "MORALES LUIS ALBERTO", dni: "25697316", s1: "25030764", s2: "28075654" },
  { name: "CARTER JORGE MARTIN", dni: "29090333", s1: "25030764", s2: "28075654" },
  { name: "PACHECO ROBERTO DOMINGO", dni: "29774854", s1: "25030764", s2: "28075654" },
  { name: "PUJATO FABIO JAVIER CEFERIN", dni: "21554973", s1: "25030764", s2: "28075654" },
  { name: "PEREZ CARLOS FABIAN", dni: "22333951", s1: "25030764", s2: "28075654" },
  { name: "AVENDAÑO MARIO FABIAN", dni: "28686864", s1: "25030764", s2: "28075654" },
  { name: "MENDOZA EDUARDO DAVID", dni: "27177235", s1: "25030764", s2: "28075654" },
  { name: "TRIPAY ENRIQUE", dni: "21908504", s1: "25030764", s2: "28075654" },
  { name: "NAVARRO JUAN ALEJANDRO", dni: "23322685", s1: "25030764", s2: "28075654" },
  { name: "VILLAGRAN ADRIAN FERNANDO", dni: "24414123", s1: "25030764", s2: "28075654" },
  { name: "SOSA CARLOS ALBERTO", dni: "26377658", s1: "25030764", s2: "28075654" },
  { name: "CORTEZ GASTON", dni: "25011651", s1: "25030764", s2: "28075654" },
  { name: "RIVERO CLAUDIO DANIEL", dni: "35658976", s1: "25030764", s2: "28075654" },
  { name: "ANGULO PABLO DAVID", dni: "30008319", s1: "25030764", s2: "28075654" },
  { name: "AVENDAÑO SERGIO SEBASTIAN", dni: "35383929", s1: "25030764", s2: "28075654" },
  { name: "MENDOZA GERARDO DANIEL", dni: "29774857", s1: "25030764", s2: "28075654" },
  { name: "MORENO YANINA", dni: "32697562", s1: "25030764", s2: "28075654" },
  { name: "SALAZAR DIEGO MARTIN", dni: "28075654", s1: "25030764", s2: "28075654" },
  { name: "SID LUCAS ALEJANDRO", dni: "36393293", s1: "25030764", s2: "28075654" },
  { name: "SALAZAR EDUARDO INOCENCIO", dni: "33574776", s1: "25030764", s2: "28075654" },
  { name: "SOSA IVO MARIANO HERNAN", dni: "43004173", s1: "25030764", s2: "28075654" },
  { name: "MENDEZ ANDRES DANIEL", dni: "26344581", s1: "25030764", s2: "28075654" },
  { name: "ROSALES FABIO GUSTAVO", dni: "29239211", s1: "25030764", s2: "28075654" },
  { name: "QUINTEROS VICTOR HUGO", dni: "29239231", s1: "25030764", s2: "28075654" },
  { name: "RIVERO ALEJANDRO GABRIEL", dni: "36719003", s1: "25030764", s2: "28075654" },
  { name: "VEGA FLAVIA NATALIA", dni: "35241177", s1: "25030764", s2: "28075654" },
  { name: "AVALO GONZALO JAVIER", dni: "36988270", s1: "25030764", s2: "28075654" },
  { name: "MASO GONZALO ARIEL", dni: "44411144", s1: "25030764", s2: "28075654" },
  { name: "FUENTEALBA LEANDRO RICARDO", dni: "31350731", s1: "25030764", s2: "28075654" },
  { name: "GONZALEZ CLAUDIO ROBERTO", dni: "29774992", s1: "25030764", s2: "28075654" },
  { name: "DE URIBARRI RAFAEL", dni: "29585789", s1: "25030764", s2: "28075654" },
  { name: "VILLAFAÑE MIGUEL FERNANDO", dni: "25011796", s1: "25030764", s2: "28075654" },
  { name: "CALBUCOY ADOLFO SEBASTIAN", dni: "29945014", s1: "25030764", s2: "28075654" },
  { name: "CASTRO GABRIEL ALEJANDRO", dni: "28075691", s1: "25030764", s2: "28075654" },
  { name: "DORADO MATIAS EMANUEL", dni: "44753526", s1: "25030764", s2: "28075654" },
  { name: "GALLARDO TIZIANA MELISA", dni: "44084192", s1: "25030764", s2: "28075654" },
  { name: "ARGEL MAURICIO ARIEL", dni: "36307380", s1: "25030764", s2: "28075654" },
  { name: "GONZALEZ JESUS FERNANDO", dni: "38470431", s1: "25030764", s2: "28075654" },
  { name: "CARTER MAGALI SABRINA", dni: "44083785", s1: "25030764", s2: "28075654" },
  { name: "CASTRO MARCO AURELIO", dni: "30325108", s1: "25030764", s2: "28075654" },
  { name: "MANSILLA JUAN FERNANDO", dni: "27699133", s1: "25030764", s2: "28075654" },
  { name: "VARGAS LUIS ALEJANDRO", dni: "36181263", s1: "25030764", s2: "28075654" },
  { name: "CARTER MARCOS EDUARDO", dni: "31985847", s1: "25030764", s2: "28075654" },
  { name: "BARRERA BRUNO EZEQUIEL", dni: "36106196", s1: "25030764", s2: "28075654" },
  { name: "TAPIA VICTOR HUGO", dni: "22632934", s1: "25030764", s2: "28075654" },
  { name: "QUINTEROS RAUL ADRIAN", dni: "30661306", s1: "25030764", s2: "28075654" },
  { name: "CALO FERNANDA BEATRIZ", dni: "30853715", s1: "25030764", s2: "28075654" },
  { name: "BARROS DAVID EDUARDO", dni: "32233657", s1: "25030764", s2: "28075654" },
  { name: "HOMOLA ROQUE DAVID", dni: "33930089", s1: "25030764", s2: "28075654" },
  { name: "ALMONACID ROBERTO JOSE LUIS", dni: "32245102", s1: "25030764", s2: "28075654" },
  { name: "ANDRADE ADRIAN GUILLERMO", dni: "25901081", s1: "25030764", s2: "28075654" },
  { name: "ANTELO AUGUSTO EZEQUIEL", dni: "25801665", s1: "25030764", s2: "28075654" },
  { name: "CARO LUIS ADRIAN", dni: "35659371", s1: "25030764", s2: "28075654" },
  { name: "CHANAMPA JUAN CARLOS", dni: "33619533", s1: "25030764", s2: "28075654" },
  { name: "GONZALEZ LUIS ALBERTO", dni: "27277671", s1: "25030764", s2: "28075654" },
  { name: "LIRIO MAXIMILIANO ANDRES", dni: "41722099", s1: "25030764", s2: "28075654" },
  { name: "MAMANI VICTOR ALEJANDRO", dni: "26996137", s1: "25030764", s2: "28075654" },
  { name: "RUARTE EMMANUEL ARNALDO", dni: "30773284", s1: "25030764", s2: "28075654" },
  { name: "SANTANA JUSTINO ERNESTO", dni: "19039669", s1: "25030764", s2: "28075654" },
  { name: "VILLEGAS NESTOR MARIANO", dni: "27198090", s1: "25030764", s2: "28075654" },
  { name: "BARRIA MANUEL EDUARDO", dni: "34664916", s1: "25030764", s2: "28075654" }
];

const ALL_SUPERVISOR_DNIS = new Set(RAW_DATA.flatMap(d => [d.s1, d.s2]));

const EMPLOYEE_DATABASE: Employee[] = RAW_DATA.map(item => ({
  id: item.dni,
  name: item.name,
  dni: item.dni,
  role: ALL_SUPERVISOR_DNIS.has(item.dni) ? 'supervisor' : 'employee',
  supervisorDnis: [item.s1, item.s2].filter(s => s),
  francos: [
    { id: 'f_seed_1', dateEarned: '2023-12-01', status: 'available' }
  ]
}));

if (!EMPLOYEE_DATABASE.find(e => e.dni === '25901036')) {
  EMPLOYEE_DATABASE.push({
    id: '25901036',
    name: 'SEGOVIA FERNANDO MANUEL',
    dni: '25901036',
    role: 'supervisor',
    supervisorDnis: [],
    francos: []
  });
}

// --- Funciones de Ayuda ---

const formatDate = (dateStr: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('es-ES', { 
    year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' 
  });
};

const generateId = () => Math.random().toString(36).substr(2, 9);

const translateStatus = (status: string) => {
  const translations: Record<string, string> = {
    available: 'Disponible',
    pending: 'En Uso',
    pending_registration: 'Validando',
    rejected_registration: 'Rechazado',
    spent: 'Consumido',
    pending_supervisor: 'Pendiente',
    approved: 'Aprobado',
    rejected: 'Rechazado',
    cancelled: 'Cancelado',
  };
  return translations[status] || status;
};

// --- Componentes Reutilizables ---

const StatusBadge = ({ status, reverted }: { status: string, reverted?: boolean }) => {
  const configs: Record<string, { label: string, classes: string, icon: any }> = {
    available: { label: 'Disponible', classes: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: CheckCircle2 },
    pending: { label: 'En Uso', classes: 'bg-amber-50 text-amber-700 border-amber-100', icon: Clock4 },
    pending_registration: { label: 'En Validación', classes: 'bg-red-50 text-red-700 border-red-100', icon: Clock4 },
    rejected_registration: { label: 'Rechazado', classes: 'bg-rose-50 text-rose-700 border-rose-100', icon: XCircle },
    spent: { label: 'Consumido', classes: 'bg-slate-50 text-slate-500 border-slate-100', icon: History },
    pending_supervisor: { label: 'Pendiente', classes: 'bg-amber-50 text-amber-700 border-amber-100', icon: Clock4 },
    approved: { label: 'Aprobado', classes: 'bg-emerald-50 text-emerald-700 border-emerald-100', icon: CheckCircle2 },
    rejected: { label: 'Rechazado', classes: 'bg-rose-50 text-rose-700 border-rose-100', icon: XCircle },
    cancelled: { label: 'Cancelado', classes: 'bg-slate-50 text-slate-400 border-slate-100', icon: Trash2 },
  };

  const config = configs[status] || { label: status, classes: 'bg-slate-50', icon: Info };
  const Icon = config.icon;

  return (
    <div className="flex flex-col items-end gap-1">
      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider border ${config.classes}`}>
        <Icon size={12} strokeWidth={3} />
        {config.label}
      </span>
      {reverted && (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-blue-50 text-blue-600 border border-blue-100 text-[8px] font-black uppercase tracking-widest">
          <RotateCcw size={8} /> Revertido
        </span>
      )}
    </div>
  );
};

// --- Componente Principal ---

const App = () => {
  const [requests, setRequests] = useState<Request[]>([]);
  const [allEmployees, setAllEmployees] = useState<Employee[]>(EMPLOYEE_DATABASE);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [employeeData, setEmployeeData] = useState<Employee | null>(null);
  
  const actionFormRef = useRef<HTMLDivElement>(null);
  const registerListRef = useRef<HTMLElement>(null);
  const requestsListRef = useRef<HTMLElement>(null);

  const [selectedRole, setSelectedRole] = useState<'employee' | 'supervisor' | null>(null);
  const [authNameInput, setAuthNameInput] = useState('');
  const [authDniInput, setAuthDniInput] = useState('');
  const [potentialMatch, setPotentialMatch] = useState<Employee | null>(null);
  const [authError, setAuthError] = useState('');
  const [currentStep, setCurrentStep] = useState<'role' | 'name' | 'dni'>('role');

  const [activeAction, setActiveAction] = useState<'request' | 'register' | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedCount, setSelectedCount] = useState(1);
  const [regWorkDate, setRegWorkDate] = useState('');
  
  // Estado para el reporte mensual
  const [reportMonth, setReportMonth] = useState('');

  useEffect(() => {
    if (activeAction && actionFormRef.current) {
      actionFormRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [activeAction]);

  const updateEmployeeStates = (employeeId: string, updateFn: (emp: Employee) => Employee) => {
    setAllEmployees(prev => prev.map(emp => emp.id === employeeId ? updateFn(emp) : emp));
    setEmployeeData(prev => (prev && prev.id === employeeId) ? updateFn(prev) : prev);
  };

  const handleRoleSelect = (role: 'employee' | 'supervisor') => {
    setSelectedRole(role);
    setCurrentStep('name');
    setAuthError('');
    setAuthNameInput('');
    setAuthDniInput('');
  };

  const handleNameSearch = () => {
    setAuthError('');
    if (!authNameInput.trim()) return;
    const searchTerms = authNameInput.toLowerCase().trim().split(/\s+/);
    const foundEmployee = allEmployees.find(emp => {
      const dbName = emp.name.toLowerCase();
      const matchesName = searchTerms.every(term => dbName.includes(term));
      const matchesRole = selectedRole === 'supervisor' ? emp.role === 'supervisor' : true;
      return matchesName && matchesRole;
    });
    if (foundEmployee) {
      setPotentialMatch(foundEmployee);
      setCurrentStep('dni'); 
      setAuthNameInput(foundEmployee.name); 
    } else {
      setAuthError(`No se encontró ${selectedRole === 'supervisor' ? 'un supervisor' : 'personal'} con ese nombre.`);
      setPotentialMatch(null);
    }
  };

  const handleDniVerify = () => {
    if (potentialMatch && authDniInput.trim() === potentialMatch.dni) {
      setEmployeeData(potentialMatch);
      setIsAuthenticated(true);
      setAuthError('');
    } else {
      setAuthError('DNI incorrecto.');
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setEmployeeData(null);
    setCurrentStep('role');
    setSelectedRole(null);
    setAuthNameInput('');
    setAuthDniInput('');
    setPotentialMatch(null);
    setActiveAction(null);
  };

  const availableFrancos = employeeData?.francos
    .filter(f => f.status === 'available')
    .sort((a, b) => new Date(a.dateEarned).getTime() - new Date(b.dateEarned).getTime()) || [];

  const handleRegisterWork = () => {
    if (!regWorkDate || !employeeData) return;
    const newFranco: Franco = { id: generateId(), dateEarned: regWorkDate, status: 'pending_registration' };
    updateEmployeeStates(employeeData.id, (emp) => ({
      ...emp,
      francos: [...emp.francos, newFranco]
    }));
    setActiveAction(null);
    setRegWorkDate('');
  };

  const handleRequestSubmit = () => {
    if (!selectedDate || !employeeData || availableFrancos.length < selectedCount) return;
    const proposedFrancos = availableFrancos.slice(0, selectedCount);
    const francoIds = proposedFrancos.map(f => f.id);
    const newRequest: Request = {
      id: generateId(),
      employeeId: employeeData.id,
      employeeName: employeeData.name,
      dateRequested: selectedDate,
      daysCount: selectedCount,
      linkedFrancoIds: francoIds,
      status: 'pending_supervisor',
      requestDate: new Date().toISOString()
    };
    setRequests(prev => [newRequest, ...prev]);
    updateEmployeeStates(employeeData.id, (emp) => ({
      ...emp,
      francos: emp.francos.map(f => 
        francoIds.includes(f.id) ? { ...f, status: 'pending' as FrancoStatus } : f
      )
    }));
    setActiveAction(null);
    setSelectedDate('');
    setSelectedCount(1);
  };

  const handleDeleteRegistration = (francoId: string) => {
    if (!employeeData) return;
    const currentEmployeeId = employeeData.id;
    updateEmployeeStates(currentEmployeeId, (emp) => ({
      ...emp,
      francos: emp.francos.filter(f => f.id !== francoId)
    }));
  };

  const handleCancelRequest = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (!request || request.status !== 'pending_supervisor') return;
    setRequests(prev => prev.map(r => r.id === requestId ? { ...r, status: 'cancelled' } : r));
    updateEmployeeStates(request.employeeId, (emp) => ({
      ...emp,
      francos: emp.francos.map(f => 
        request.linkedFrancoIds.includes(f.id) ? { ...f, status: 'available' as FrancoStatus } : f
      )
    }));
  };

  const handleAuthorizationRequest = (requestId: string, approve: boolean, isReversion = false) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;
    
    setRequests(prev => prev.map(r => r.id === requestId ? { 
      ...r, 
      status: (approve ? 'approved' : 'rejected') as any,
      reverted: isReversion || r.reverted
    } : r));
    
    updateEmployeeStates(request.employeeId, (emp) => ({
      ...emp,
      francos: emp.francos.map(f => 
        request.linkedFrancoIds.includes(f.id) ? { 
          ...f, 
          status: (approve ? 'spent' : 'available') as FrancoStatus, 
          reverted: isReversion || f.reverted 
        } : f
      )
    }));
  };

  const handleRevertRequestToPending = (requestId: string) => {
    const request = requests.find(r => r.id === requestId);
    if (!request) return;
    
    setRequests(prev => prev.map(r => r.id === requestId ? { 
      ...r, 
      status: 'pending_supervisor',
      reverted: true
    } : r));

    updateEmployeeStates(request.employeeId, (emp) => ({
      ...emp,
      francos: emp.francos.map(f => 
        request.linkedFrancoIds.includes(f.id) ? { ...f, status: 'pending' as FrancoStatus, reverted: true } : f
      )
    }));
  };

  const handleValidateWork = (employeeId: string, francoId: string, approve: boolean, isReversion = false) => {
    updateEmployeeStates(employeeId, (emp) => ({
      ...emp,
      francos: emp.francos.map(f => f.id === francoId ? { 
        ...f, 
        status: (approve ? 'available' : 'rejected_registration') as FrancoStatus,
        reverted: isReversion || f.reverted
      } : f)
    }));
  };

  const handleRevertRegistrationToPending = (employeeId: string, francoId: string) => {
    updateEmployeeStates(employeeId, (emp) => ({
      ...emp,
      francos: emp.francos.map(f => (f.id === francoId && f.status !== 'spent') ? { 
        ...f, 
        status: 'pending_registration' as FrancoStatus,
        reverted: true
      } : f)
    }));
  };

  // --- Función Generación de Reporte (Formato Columnas para Excel) ---
  const generateMonthlyReport = () => {
    if (!reportMonth) return;
    
    const [year, month] = reportMonth.split('-');
    const monthName = new Date(Number(year), Number(month) - 1).toLocaleString('es-ES', { month: 'long', year: 'numeric' }).toUpperCase();
    
    // Encabezado tabulado para Excel
    let reportContent = `EMPLEADO\tDNI\tGENERADOS (${monthName})\tCONSUMIDOS (${monthName})\tSALDO PENDIENTE TOTAL\n`;

    allEmployees.forEach(emp => {
      // Francos generados en el mes (status != rejected_registration)
      const genCount = emp.francos.filter(f => f.dateEarned.startsWith(reportMonth) && f.status !== 'rejected_registration').length;
      
      // Francos consumidos en el mes (solicitudes aprobadas con fecha en el mes)
      const consCount = requests.filter(r => 
        r.employeeId === emp.id && 
        r.dateRequested.startsWith(reportMonth) && 
        r.status === 'approved'
      ).reduce((acc, r) => acc + r.daysCount, 0);

      // Total pendientes (status = available)
      const pendCount = emp.francos.filter(f => f.status === 'available').length;

      // Fila de datos con separador de tabulador
      reportContent += `${emp.name}\t${emp.dni}\t${genCount}\t${consCount}\t${pendCount}\n`;
    });

    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Reporte_Columnas_${reportMonth}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  // --- Vistas ---

  const renderLogin = () => {
    if (currentStep === 'role') {
      return (
        <div className="max-w-4xl mx-auto mt-10 md:mt-20 px-4 animate-in fade-in zoom-in-95 duration-500">
           <div className="text-center mb-12">
              <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-4 uppercase">FrancoLink</h2>
              <p className="text-slate-500 font-medium text-lg">Seleccione perfil para continuar</p>
           </div>
           <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <button onClick={() => handleRoleSelect('employee')} className="group bg-white p-10 rounded-[3rem] shadow-xl hover:shadow-2xl hover:shadow-red-200 transition-all flex flex-col items-center text-center space-y-6 border border-slate-50">
                <div className="w-24 h-24 bg-red-50 text-red-600 rounded-[2rem] flex items-center justify-center group-hover:scale-110 transition-transform duration-500"><Users size={48} /></div>
                <div>
                   <h3 className="text-2xl font-black text-slate-900 mb-2">Personal</h3>
                   <p className="text-sm text-slate-400 font-medium leading-relaxed">Gestione sus días generados y solicite descansos compensatorios.</p>
                </div>
                <div className="flex items-center gap-2 text-red-600 font-black text-xs uppercase tracking-widest">Continuar <ArrowRight size={16} /></div>
              </button>
              <button onClick={() => handleRoleSelect('supervisor')} className="group bg-white p-10 rounded-[3rem] shadow-xl hover:shadow-2xl transition-all flex flex-col items-center text-center space-y-6 border border-slate-50">
                <div className="w-24 h-24 bg-slate-900 text-white rounded-[2rem] flex items-center justify-center group-hover:scale-110 transition-transform duration-500 shadow-xl shadow-slate-200"><UserCheck size={48} /></div>
                <div>
                   <h3 className="text-2xl font-black text-slate-900 mb-2">Gestión</h3>
                   <p className="text-sm text-slate-400 font-medium leading-relaxed">Valide jornadas trabajadas y autorice solicitudes del personal.</p>
                </div>
                <div className="flex items-center gap-2 text-slate-900 font-black text-xs uppercase tracking-widest">Administrar <ArrowRight size={16} /></div>
              </button>
           </div>
        </div>
      );
    }
    return (
      <div className="max-w-md mx-auto mt-20 px-4 animate-in fade-in zoom-in-95 duration-500">
        <div className="bg-white/80 backdrop-blur-xl rounded-[2.5rem] shadow-2xl shadow-red-200/50 border border-white overflow-hidden">
          <div className={`bg-gradient-to-br p-10 text-center text-white relative ${selectedRole === 'supervisor' ? 'from-slate-700 to-slate-900' : 'from-red-600 to-rose-700'}`}>
            <div className="w-20 h-20 bg-white/20 rounded-3xl flex items-center justify-center mx-auto mb-6 backdrop-blur-md shadow-inner border border-white/20"><Lock size={36} className="text-white" /></div>
            <h2 className="text-3xl font-extrabold tracking-tight">Acceso {selectedRole === 'supervisor' ? 'Gestión' : 'Personal'}</h2>
            <p className="text-white/80 mt-2 font-medium">Portal de Seguridad</p>
          </div>
          <div className="p-10 space-y-8">
            <div className="space-y-6">
              <div className={`transition-all duration-300 ${currentStep === 'dni' ? 'opacity-50 scale-95 pointer-events-none' : ''}`}>
                <div className="flex justify-between items-center mb-2 px-1">
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Nombre Completo</label>
                  <button onClick={() => setCurrentStep('role')} className="text-[10px] font-bold text-red-600 hover:underline">Volver</button>
                </div>
                <div className="relative group flex items-center">
                  <User className="absolute left-4 text-slate-500 group-focus-within:text-red-600" size={20} />
                  <input type="text" placeholder="Ej: RAUL ALFREDO" value={authNameInput} onChange={(e) => setAuthNameInput(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-red-500/30 focus:ring-4 focus:ring-red-500/5 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300 shadow-sm" />
                </div>
                {currentStep === 'name' && (
                  <button onClick={handleNameSearch} className="w-full mt-4 bg-slate-800 text-white py-3 rounded-2xl font-bold hover:bg-slate-900 active:scale-95 transition-all flex justify-center items-center gap-2 shadow-lg shadow-slate-200"><Search size={18} /> Buscar Identidad</button>
                )}
              </div>
              {currentStep === 'dni' && (
                <div className="animate-in slide-in-from-top-4 duration-500">
                  <div className="flex justify-between items-center mb-2 px-1">
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest">Confirmar DNI</label>
                    <button onClick={() => setCurrentStep('name')} className="text-[10px] font-bold text-red-500 hover:underline">Cambiar usuario</button>
                  </div>
                  <div className="relative group flex items-center">
                    <ShieldCheck className="absolute left-4 text-slate-500 group-focus-within:text-red-600" size={20} />
                    <input type="password" placeholder="Número de documento" value={authDniInput} onChange={(e) => setAuthDniInput(e.target.value)} className="w-full pl-12 pr-4 py-4 bg-slate-50 border-2 border-transparent rounded-2xl focus:bg-white focus:border-red-500/30 focus:ring-4 focus:ring-red-500/5 outline-none transition-all font-semibold text-slate-700 placeholder:text-slate-300 shadow-sm" />
                  </div>
                </div>
              )}
            </div>
            {authError && <div className="text-rose-500 text-sm bg-rose-50 p-4 rounded-2xl border border-rose-100 flex items-center gap-2 animate-pulse"><AlertCircle size={16} /> {authError}</div>}
            <button onClick={handleDniVerify} disabled={currentStep === 'name'} className={`w-full text-white py-5 rounded-[1.5rem] font-black text-xl shadow-xl hover:-translate-y-0.5 transition-all ${selectedRole === 'supervisor' ? 'bg-slate-800' : 'bg-red-600'}`}>INGRESAR AL PANEL</button>
          </div>
        </div>
      </div>
    );
  };

  const renderDashboard = () => {
    const myRequests = requests.filter(r => r.employeeId === employeeData?.id).map(r => ({
      id: r.id,
      date: r.dateRequested,
      type: 'solicitud',
      label: 'Solicitud de Franco',
      status: r.status,
      details: `${r.daysCount} día(s) compensado(s)`,
      timestamp: r.requestDate,
      reverted: r.reverted
    }));

    const myRegistrations = (employeeData?.francos || [])
      .filter(f => f.status === 'pending_registration' || f.status === 'rejected_registration' || f.status === 'available')
      .map(f => ({
        id: f.id,
        date: f.dateEarned,
        type: 'registro',
        label: 'Registro de día trabajado',
        status: f.status,
        details: 'Día laborado para generar franco',
        timestamp: f.dateEarned,
        reverted: f.reverted
      }));

    const historyCombined = [...myRequests, ...myRegistrations].sort((a, b) => 
      new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime()
    );

    return (
      <div className="max-w-4xl mx-auto space-y-10 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* 1. Botones de Acción */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
           <button onClick={() => setActiveAction('register')} className={`group flex flex-col items-start text-left p-8 rounded-[2.5rem] border border-white shadow-xl transition-all relative overflow-hidden ${activeAction === 'register' ? 'bg-emerald-600 text-white' : 'bg-white text-slate-600 hover:border-emerald-200'}`}>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${activeAction === 'register' ? 'bg-white/20' : 'bg-emerald-50 text-emerald-600'}`}><Briefcase size={28} /></div>
              <h3 className="text-lg font-black tracking-tight mb-2 uppercase">Registrar día trabajado</h3>
              <p className={`text-xs font-medium leading-relaxed ${activeAction === 'register' ? 'text-emerald-50' : 'text-slate-400'}`}>Informa un día extra laborado para que el supervisor lo valide como franco.</p>
              <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0"><ArrowRight size={20} /></div>
           </button>

           <button onClick={() => setActiveAction('request')} disabled={availableFrancos.length === 0} className={`group flex flex-col items-start text-left p-8 rounded-[2.5rem] border border-white shadow-xl transition-all relative overflow-hidden disabled:opacity-50 ${activeAction === 'request' ? 'bg-red-600 text-white' : 'bg-white text-slate-600 hover:border-red-200'}`}>
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 ${activeAction === 'request' ? 'bg-white/20' : 'bg-red-50 text-red-600'}`}><Plus size={28} /></div>
              <h3 className="text-lg font-black tracking-tight mb-2 uppercase">Solicitar Franco</h3>
              <p className={`text-xs font-medium leading-relaxed ${activeAction === 'request' ? 'text-red-50' : 'text-slate-400'}`}>Utiliza tus días acumulados y validados para pedir un franco futuro.</p>
              <div className="absolute bottom-6 right-6 opacity-0 group-hover:opacity-100 transition-all translate-x-2 group-hover:translate-x-0"><ArrowRight size={20} /></div>
           </button>
        </div>

        {activeAction && (
          <div ref={actionFormRef} className={`p-8 rounded-[2.5rem] border border-white shadow-2xl animate-in slide-in-from-top-6 duration-500 relative ${activeAction === 'register' ? 'bg-emerald-50/50 border-emerald-100' : 'bg-red-50/50 border-red-100'}`}>
            <div className="flex justify-between items-center mb-8">
              <h3 className={`text-xl font-black uppercase flex items-center gap-2 ${activeAction === 'register' ? 'text-emerald-900' : 'text-red-900'}`}>
                {activeAction === 'register' ? 'Detallar Jornada' : 'Seleccionar Fecha'}
              </h3>
              <button onClick={() => setActiveAction(null)} className="text-slate-400 hover:text-slate-600 bg-white/50 w-8 h-8 rounded-full flex items-center justify-center"><XCircle size={18} /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-end">
              {activeAction === 'register' ? (
                <>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-emerald-700 uppercase tracking-widest px-1">Día laborado</label>
                    <input type="date" value={regWorkDate} onChange={(e) => setRegWorkDate(e.target.value)} className="w-full p-5 bg-white border border-emerald-100 rounded-3xl font-bold text-slate-700 outline-none" />
                  </div>
                  <button onClick={handleRegisterWork} disabled={!regWorkDate} className="bg-emerald-600 text-white p-5 rounded-3xl font-black text-lg shadow-xl hover:bg-emerald-700 disabled:bg-slate-200 transition-all active:scale-95 uppercase">Enviar para validar</button>
                </>
              ) : (
                <>
                  <div className="space-y-3">
                    <label className="text-xs font-black text-red-700 uppercase tracking-widest px-1">Fecha solicitada</label>
                    <input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full p-5 bg-white border border-red-100 rounded-3xl font-bold text-slate-700 outline-none" />
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-3">
                       <label className="text-xs font-black text-red-700 uppercase tracking-widest px-1">Cantidad</label>
                       <select value={selectedCount} onChange={(e) => setSelectedCount(Number(e.target.value))} className="w-full p-5 bg-white border border-red-100 rounded-3xl font-bold text-slate-700 outline-none appearance-none">
                          {[1, 2, 3].map(n => <option key={n} value={n} disabled={availableFrancos.length < n}>{n} {n===1?'Día':'Días'}</option>)}
                       </select>
                    </div>
                    <button onClick={handleRequestSubmit} disabled={!selectedDate} className="bg-red-600 text-white p-5 rounded-3xl font-black text-lg shadow-xl hover:bg-red-700 disabled:bg-slate-200 transition-all active:scale-95 uppercase">Pedir Franco</button>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* 2. Inventario */}
        <div className="bg-white/80 backdrop-blur-md rounded-[3rem] border border-white shadow-2xl p-8">
          <div className="flex items-center justify-between mb-8">
            <h3 className="text-xl font-black text-slate-900 flex items-center gap-3 uppercase tracking-tight"><Database className="text-red-500" size={24} /> Mi Inventario</h3>
            <div className="flex items-center gap-2">
               <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Saldo actual:</span>
               <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-xs font-black">{availableFrancos.length} DISP.</span>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {[
              { label: 'Disponibles p/ Uso', items: availableFrancos, color: 'emerald' },
              { label: 'Historial Consumido', items: (employeeData?.francos || []).filter(f => f.status === 'spent'), color: 'slate' }
            ].map((sec, idx) => (
              <div key={idx} className="space-y-4">
                <p className={`text-[10px] font-black uppercase tracking-[0.2em] px-1 text-${sec.color}-600/60`}>{sec.label}</p>
                <div className="space-y-2">
                  {sec.items?.length === 0 ? (
                    <p className="text-[11px] font-medium text-slate-300 italic px-2 uppercase py-4 border border-dashed border-slate-100 rounded-2xl text-center">Sin registros</p>
                  ) : sec.items?.map(f => (
                    <div key={f.id} className={`p-4 rounded-2xl flex items-center justify-between bg-${sec.color === 'emerald' ? 'emerald' : 'slate'}-50/50 border border-${sec.color === 'emerald' ? 'emerald' : 'slate'}-100/30`}>
                      <div>
                         <p className="text-xs font-bold text-slate-700">Ganado el {formatDate(f.dateEarned)}</p>
                         <span className={`text-[9px] font-black uppercase text-${sec.color}-600`}>{translateStatus(f.status)}</span>
                      </div>
                      <div className="w-8 h-8 rounded-lg bg-white shadow-sm flex items-center justify-center text-slate-400">
                         {sec.color === 'emerald' ? <TrendingUp size={14} /> : <History size={14} />}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 3. Histórico de Gestiones */}
        <div className="bg-white/80 backdrop-blur-md rounded-[3rem] border border-white shadow-2xl shadow-slate-200/50 p-10">
          <div className="flex items-center justify-between mb-10">
            <h4 className="text-2xl font-black text-slate-900 tracking-tight uppercase">Histórico de Gestiones</h4>
            <History className="text-slate-400" size={24} />
          </div>
          <div className="space-y-4">
            {historyCombined.length === 0 ? (
              <div className="text-center py-20 bg-slate-50/50 rounded-[2rem] border-2 border-dashed border-slate-100">
                <Calendar className="mx-auto text-slate-200 mb-4" size={48} />
                <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">No registra actividad reciente</p>
              </div>
            ) : (
              historyCombined.map(ev => (
                <div key={ev.id} className="p-6 bg-white rounded-[2.5rem] border border-slate-50 hover:border-slate-200 transition-all group flex flex-col md:flex-row justify-between items-center gap-4">
                  <div className="flex items-center gap-5 w-full">
                    <div className={`w-14 h-14 rounded-[1.25rem] flex items-center justify-center transition-colors ${ev.type === 'registro' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                      {ev.type === 'registro' ? <ArrowUpRight size={24} strokeWidth={3} /> : <ArrowDownLeft size={24} strokeWidth={3} />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                         <h5 className="font-black text-slate-900 text-lg uppercase tracking-tight">{ev.label}</h5>
                         <span className={`text-[8px] font-bold px-2 py-0.5 rounded-md uppercase tracking-widest ${ev.type === 'registro' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'}`}>{ev.type}</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1">
                         Fecha Gestión: {formatDate(ev.date)} • {ev.details}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 w-full md:w-auto justify-end">
                    <StatusBadge status={ev.status} reverted={ev.reverted} />
                    <div className="flex gap-2">
                      {ev.status === 'pending_supervisor' && ev.type === 'solicitud' && (
                        <button type="button" onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleCancelRequest(ev.id); }} className="w-12 h-12 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all cursor-pointer"><Trash2 size={20} className="pointer-events-none" /></button>
                      )}
                      {ev.type === 'registro' && (ev.status === 'pending_registration' || ev.status === 'rejected_registration') && (
                        <button 
                          type="button" 
                          onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleDeleteRegistration(ev.id); }} 
                          className="w-12 h-12 bg-rose-50 text-rose-500 rounded-xl flex items-center justify-center hover:bg-rose-500 hover:text-white transition-all shadow-sm active:scale-95 cursor-pointer z-30" 
                          title="Eliminar registro"
                        >
                          <Trash2 size={20} className="pointer-events-none" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* 4. Estructura de Autorización */}
        <div className="bg-gradient-to-br from-red-600 to-rose-700 p-8 rounded-[3rem] text-white shadow-2xl shadow-red-200 relative overflow-hidden group">
          <h4 className="text-lg font-black mb-4 flex items-center gap-2 uppercase tracking-tight">Estructura de Autorización <ShieldCheck size={18} /></h4>
          <p className="text-[11px] text-red-50/70 leading-relaxed font-medium mb-4 uppercase tracking-wider">Sus gestiones son revisadas por:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {employeeData?.supervisorDnis.map(sdni => {
              const s = allEmployees.find(e => e.dni === sdni);
              return s ? (
                <div key={sdni} className="bg-white/10 p-4 rounded-2xl flex items-center gap-3 border border-white/10 backdrop-blur-sm">
                   <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center font-black text-xs uppercase">{s.name.charAt(0)}</div>
                   <div>
                      <span className="block text-[10px] font-black truncate uppercase tracking-tight">{s.name}</span>
                      <span className="block text-[8px] text-white/50 uppercase font-bold tracking-widest">Supervisor Autorizante</span>
                   </div>
                </div>
              ) : null;
            })}
          </div>
        </div>
      </div>
    );
  };

  const renderSupervisor = () => {
    const currentSupervisorDni = employeeData?.dni;
    const employeesUnderCharge = allEmployees.filter(emp => emp.supervisorDnis.includes(currentSupervisorDni || ''));
    const employeeIdsUnderCharge = new Set(employeesUnderCharge.map(e => e.id));
    
    const francoValidations = employeesUnderCharge.flatMap(emp => emp.francos.filter(f => f.status === 'pending_registration').map(f => ({ employee: emp, franco: f })));
    const pendingRequests = requests.filter(r => r.status === 'pending_supervisor' && employeeIdsUnderCharge.has(r.employeeId));

    const supervisorHistory = [
      ...requests.filter(r => employeeIdsUnderCharge.has(r.employeeId)).map(r => ({
        id: r.id,
        employeeId: r.employeeId,
        employeeName: r.employeeName,
        date: r.dateRequested,
        type: 'solicitud',
        label: 'Franco Solicitado',
        status: r.status,
        timestamp: r.requestDate,
        reverted: r.reverted
      })),
      ...employeesUnderCharge.flatMap(emp => emp.francos.map(f => ({
        id: f.id,
        employeeId: emp.id,
        employeeName: emp.name,
        date: f.dateEarned,
        type: 'registro',
        label: 'Día Trabajado',
        status: f.status,
        timestamp: f.dateEarned,
        reverted: f.reverted
      })))
    ].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

    const scrollToSection = (sectionRef: React.RefObject<HTMLElement>) => {
      sectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
      <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-6 duration-700">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-slate-200 pb-10">
          <div>
            <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.4em] mb-2">Panel Jerárquico</p>
            <h2 className="text-4xl font-black text-slate-900 tracking-tight uppercase">Control Administrativo</h2>
          </div>
          <div className="px-5 py-3 bg-white rounded-2xl border border-slate-100 shadow-sm flex items-center gap-3">
            <div className="w-3 h-3 bg-emerald-500 rounded-full animate-pulse"></div>
            <span className="text-xs font-black text-slate-600 uppercase tracking-widest">{francoValidations.length + pendingRequests.length} Novedades</span>
          </div>
        </div>

        {/* Sección de Reporte Mensual */}
        <section className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl relative overflow-hidden group border border-slate-800">
           <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-8">
              <div className="flex items-center gap-5">
                 <div className="w-16 h-16 bg-white/10 rounded-[1.5rem] flex items-center justify-center backdrop-blur-md border border-white/10">
                    <FileText size={32} className="text-red-500" />
                 </div>
                 <div>
                    <h3 className="text-xl font-black uppercase tracking-tight">Exportación p/ Excel</h3>
                    <p className="text-xs font-medium text-slate-400 mt-1 uppercase tracking-widest">Generar tabla tabulada de francos mensuales</p>
                 </div>
              </div>
              <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                 <div className="w-full sm:w-auto">
                    <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5 px-1">Seleccionar Mes</p>
                    <input 
                      type="month" 
                      value={reportMonth} 
                      onChange={(e) => setReportMonth(e.target.value)}
                      className="w-full sm:w-48 bg-slate-800 border border-slate-700 rounded-2xl px-4 py-3 text-sm font-bold text-white outline-none focus:border-red-500 transition-all"
                    />
                 </div>
                 <button 
                   onClick={generateMonthlyReport}
                   disabled={!reportMonth}
                   className="w-full sm:w-auto mt-4 sm:mt-0 flex items-center justify-center gap-3 bg-red-600 hover:bg-red-700 disabled:bg-slate-700 text-white px-8 py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all active:scale-95 shadow-xl shadow-red-900/20"
                 >
                    <Download size={18} strokeWidth={3} /> Descargar TSV
                 </button>
              </div>
           </div>
           {/* Decoración de fondo */}
           <div className="absolute top-0 right-0 w-64 h-64 bg-red-600/10 blur-[100px] -mr-32 -mt-32"></div>
        </section>

        <section className="bg-white/80 backdrop-blur-md rounded-[3rem] border border-white shadow-2xl p-10">
           <div className="flex items-center justify-between mb-8">
              <h3 className="text-2xl font-black text-slate-900 uppercase tracking-tight flex items-center gap-3">
                <History className="text-red-500" /> Historial de Gestiones
              </h3>
           </div>
           <div className="overflow-x-auto">
              <table className="w-full text-left border-separate border-spacing-y-4">
                 <thead>
                    <tr className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] px-4">
                       <th className="pb-4 pl-6">Empleado</th>
                       <th className="pb-4">Tipo</th>
                       <th className="pb-4">Fecha Evento</th>
                       <th className="pb-4">Estado</th>
                       <th className="pb-4 pr-6 text-right">Acción</th>
                    </tr>
                 </thead>
                 <tbody>
                    {supervisorHistory.slice(0, 15).map(item => (
                       <tr key={`${item.employeeId}-${item.id}`} className="bg-white rounded-2xl group hover:shadow-lg transition-all border border-slate-50">
                          <td className="py-4 pl-6 rounded-l-2xl">
                             <p className="text-sm font-black text-slate-800 uppercase">{item.employeeName}</p>
                          </td>
                          <td className="py-4">
                             <span className={`text-[9px] font-black px-2 py-1 rounded uppercase ${item.type === 'registro' ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}`}>
                                {item.label}
                             </span>
                          </td>
                          <td className="py-4">
                             <p className="text-xs font-bold text-slate-500">{formatDate(item.date)}</p>
                          </td>
                          <td className="py-4">
                             <StatusBadge status={item.status} reverted={item.reverted} />
                          </td>
                          <td className="py-4 pr-6 text-right rounded-r-2xl">
                             {item.status === 'pending_supervisor' || item.status === 'pending_registration' ? (
                                <button type="button" onClick={(e) => { e.preventDefault(); scrollToSection(item.type === 'registro' ? registerListRef : requestsListRef); }} className="text-red-600 hover:text-red-700 p-2 hover:bg-red-50 rounded-xl transition-all cursor-pointer" title="Ir a gestionar">
                                   <ArrowRight size={20} strokeWidth={3} className="pointer-events-none" />
                                </button>
                             ) : (item.status === 'rejected' || item.status === 'rejected_registration' || item.status === 'approved' || item.status === 'available' || item.status === 'spent') ? (
                                <button 
                                  type="button"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    e.stopPropagation();
                                    if(item.type === 'solicitud') handleRevertRequestToPending(item.id);
                                    else handleRevertRegistrationToPending(item.employeeId, item.id);
                                  }}
                                  className={`flex items-center gap-1 ml-auto px-3 py-1.5 rounded-xl text-[10px] font-black uppercase transition-all cursor-pointer ${item.status === 'spent' ? 'opacity-20 cursor-not-allowed text-slate-300' : 'text-blue-600 hover:text-blue-700 bg-blue-50'}`}
                                  disabled={item.status === 'spent'}
                                  title={item.status === 'spent' ? 'No se puede revertir un franco ya consumido' : 'Revertir a pendiente'}
                                >
                                   <Undo2 size={12} strokeWidth={3} className="pointer-events-none" /> Revertir a Pendiente
                                </button>
                             ) : null}
                          </td>
                       </tr>
                    ))}
                 </tbody>
              </table>
           </div>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
          <section ref={registerListRef} className="space-y-6">
            <h3 className="text-xl font-black text-slate-900 flex items-center gap-3 px-2 uppercase tracking-tight"><Briefcase className="text-emerald-600" /> Validar Jornadas</h3>
            <div className="space-y-4">
              {francoValidations.length === 0 ? (
                <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-12 text-center">
                  <CheckCircle className="mx-auto text-emerald-500/20 mb-4" size={48} />
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Sin jornadas por validar</p>
                </div>
              ) : (
                francoValidations.map(({ employee, franco }) => (
                  <div key={franco.id} className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white hover:border-emerald-100 transition-all relative overflow-hidden group">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 bg-emerald-600 text-white rounded-[1.25rem] flex items-center justify-center font-black text-xl shadow-lg shadow-emerald-200 uppercase">{employee.name.charAt(0)}</div>
                      <div className="flex-1">
                        <h4 className="font-black text-slate-900 truncate uppercase text-sm tracking-tight">{employee.name}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Trabajó: {formatDate(franco.dateEarned)}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => handleValidateWork(employee.id, franco.id, true)} className="bg-emerald-600 text-white py-4 rounded-2xl font-black text-[10px] hover:bg-emerald-700 transition-all uppercase tracking-widest cursor-pointer">Aprobar</button>
                      <button type="button" onClick={() => handleValidateWork(employee.id, franco.id, false)} className="bg-slate-50 text-slate-400 py-4 rounded-2xl font-black text-[10px] hover:bg-rose-50 hover:text-rose-600 transition-all uppercase tracking-widest cursor-pointer">Rechazar</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
          
          <section ref={requestsListRef} className="space-y-6">
             <h3 className="text-xl font-black text-slate-900 flex items-center gap-3 px-2 uppercase tracking-tight"><CalendarDays className="text-red-600" /> Pedidos de Franco</h3>
             <div className="space-y-4">
              {pendingRequests.length === 0 ? (
                <div className="bg-white/50 border-2 border-dashed border-slate-200 rounded-[2.5rem] p-12 text-center">
                  <CheckCircle className="mx-auto text-red-500/20 mb-4" size={48} />
                  <p className="text-slate-400 font-bold uppercase text-xs tracking-widest">Sin solicitudes pendientes</p>
                </div>
              ) : (
                pendingRequests.map(req => (
                  <div key={req.id} className="bg-white p-6 rounded-[2.5rem] shadow-xl shadow-slate-200/50 border border-white hover:border-red-100 transition-all relative overflow-hidden">
                    <div className="flex items-center gap-4 mb-6">
                      <div className="w-14 h-14 bg-red-600 text-white rounded-[1.25rem] flex items-center justify-center font-black text-xl shadow-lg shadow-red-200 uppercase">{req.employeeName.charAt(0)}</div>
                      <div className="flex-1">
                        <h4 className="font-black text-slate-900 truncate uppercase text-sm tracking-tight">{req.employeeName}</h4>
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Solicita: {formatDate(req.dateRequested)}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[9px] font-black text-red-600 uppercase tracking-widest">Días</p>
                        <p className="text-xl font-black text-slate-900">{req.daysCount}</p>
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <button type="button" onClick={() => handleAuthorizationRequest(req.id, true)} className="bg-red-600 text-white py-4 rounded-2xl font-black text-[10px] hover:bg-red-700 transition-all uppercase tracking-widest cursor-pointer">Autorizar</button>
                      <button type="button" onClick={() => handleAuthorizationRequest(req.id, false)} className="bg-slate-50 text-slate-400 py-4 rounded-2xl font-black text-[10px] hover:bg-rose-50 hover:text-rose-600 transition-all uppercase tracking-widest cursor-pointer">Denegar</button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800 font-sans selection:bg-red-100 selection:text-red-900">
      <header className="bg-white/70 backdrop-blur-xl border-b border-white sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-3 group cursor-pointer" onClick={() => window.location.reload()}>
            <div className={`text-white p-2.5 rounded-2xl shadow-xl transition-transform duration-500 flex items-center justify-center ${selectedRole === 'supervisor' && isAuthenticated ? 'bg-slate-800' : 'bg-red-600'}`}>
              <Calendar size={22} strokeWidth={2.5} />
            </div>
            <h1 className="font-black text-xl text-slate-900 tracking-tight uppercase">FRANCO<span className={`${selectedRole === 'supervisor' && isAuthenticated ? 'text-slate-700' : 'text-red-600'} ml-1`}>LINK</span></h1>
          </div>
          <div className="flex items-center gap-4">
            {isAuthenticated ? (
              <div className="flex items-center gap-4">
                <div className="hidden sm:block text-right">
                   <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Rol: {selectedRole === 'supervisor' ? 'Gestión' : 'Personal'}</p>
                   <p className={`text-xs font-black uppercase tracking-tight ${selectedRole === 'supervisor' ? 'text-slate-900' : 'text-red-600'}`}>{employeeData?.name}</p>
                </div>
                <button type="button" onClick={handleLogout} className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-rose-500 bg-white shadow-sm border border-slate-100 rounded-2xl transition-all active:scale-90 cursor-pointer"><LogOut size={20} /></button>
              </div>
            ) : (
              <div className="hidden md:flex items-center gap-2 bg-slate-100/50 p-1.5 rounded-2xl border border-slate-200/30">
                 <ShieldAlert size={14} className="text-slate-300 ml-2" />
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest pr-4">Identidad Certificada</span>
              </div>
            )}
          </div>
        </div>
      </header>
      <main className="flex-1 px-6 py-12 md:py-16">
        {!isAuthenticated ? renderLogin() : (selectedRole === 'supervisor' ? renderSupervisor() : renderDashboard())}
      </main>
      <footer className="py-10 text-center space-y-4">
        <div className="flex flex-col items-center justify-center gap-2">
           <div className="flex items-center gap-2 text-[10px] font-black text-slate-400 uppercase tracking-[0.4em]"><ShieldCheck size={12} className="text-slate-400" /> Sistema de Gestión Jerárquica</div>
           <div className="flex items-center gap-2 px-4 py-1.5 bg-slate-200/50 rounded-full border border-slate-200/30">
              <Tag size={10} className="text-red-600" />
              <span className="text-[10px] font-black text-red-700 tracking-wider uppercase">Hito: FrancoLink v6 - Diseño Profesional</span>
           </div>
        </div>
      </footer>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);