
import React, { useState, useEffect } from 'react';
import { Invoice, InvoiceType } from './types';
import InvoiceForm from './components/InvoiceForm';
import InvoicePreview from './components/InvoicePreview';
import { 
  PrinterIcon, 
  ArrowLeftIcon, 
  SparklesIcon, 
  FileTextIcon, 
  WrenchIcon, 
  MonitorIcon, 
  Trash2Icon, 
  SearchIcon,
  LayoutGridIcon,
  XIcon,
  Maximize2Icon,
  MinusIcon,
  ChevronRightIcon,
  HardDriveIcon,
  FolderIcon,
  ClockIcon,
  StarIcon,
  ChevronLeftIcon,
  ArrowUpIcon,
  RefreshCcwIcon,
  DownloadIcon,
  PowerIcon
} from 'lucide-react';
import { geminiService } from './services/geminiService';

const emptyInvoiceTemplate: Invoice = {
  id: '',
  type: InvoiceType.VEHICLE,
  invoiceNumber: '',
  date: new Date().toLocaleDateString('de-DE'),
  customerNumber: '',
  deliveryDate: new Date().toLocaleDateString('de-DE'),
  salesperson: '',
  customer: { salutation: '', name: '', street: '', zipCity: '' },
  vehicle: { make: '', model: '', vin: '', licensePlate: '', mileage: '', firstRegistration: '', engineCapacity: '', powerKW: '', powerPS: '' },
  items: [],
  paymentTerms: 'Zahlbar sofort ohne Abzug',
  vatRate: 19
};

type OSApp = 'NONE' | 'INVOICE' | 'EXPLORER';

const App: React.FC = () => {
  const [isLocked, setIsLocked] = useState(true);
  const [activeApp, setActiveApp] = useState<OSApp>('NONE');
  const [view, setView] = useState<'list' | 'edit' | 'preview'>('list');
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [currentInvoice, setCurrentInvoice] = useState<Invoice | null>(null);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isStartMenuOpen, setIsStartMenuOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const handleCreateNew = (type: InvoiceType = InvoiceType.VEHICLE) => {
    const newInvoice: Invoice = {
      ...emptyInvoiceTemplate,
      id: Date.now().toString(),
      type,
      invoiceNumber: (type === InvoiceType.VEHICLE ? 'FVRG' : 'RNG') + Math.floor(100000 + Math.random() * 900000),
      customerNumber: '1000' + Math.floor(100 + Math.random() * 899),
    };
    setCurrentInvoice(newInvoice);
    setView('edit');
  };

  const handleSave = (invoice: Invoice) => {
    setInvoices(prev => {
      const exists = prev.find(i => i.id === invoice.id);
      if (exists) return prev.map(i => i.id === invoice.id ? invoice : i);
      return [...prev, invoice];
    });
    setView('list');
  };

  const handleDownloadPdf = async () => {
    if (!currentInvoice) return;
    setIsPdfGenerating(true);
    
    const element = document.getElementById('printable-invoice');
    if (!element) {
      alert("Fehler: Rechnungs-Vorschau nicht gefunden.");
      setIsPdfGenerating(false);
      return;
    }

    const opt = {
      margin: 0,
      filename: `Rechnung_${currentInvoice.invoiceNumber}.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { 
        scale: 2, 
        useCORS: true,
        logging: false,
        letterRendering: true
      },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    try {
      // @ts-ignore
      await html2pdf().set(opt).from(element).save();
    } catch (err) {
      console.error("PDF-Fehler:", err);
      alert("Fehler beim Erzeugen der PDF-Datei.");
    } finally {
      setIsPdfGenerating(false);
    }
  };

  const handleAiFill = async (prompt: string) => {
    if (!currentInvoice) return;
    setIsAiLoading(true);
    try {
      const updated = await geminiService.generateInvoiceData(prompt, currentInvoice);
      setCurrentInvoice(updated);
    } catch (err) {
      alert("KI-Fehler.");
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleShutdown = () => {
    if (confirm("Möchten Sie das Programm wirklich beenden?")) {
      // In Electron würde hier window.close() stehen
      setIsLocked(true);
      setActiveApp('NONE');
    }
  };

  if (isLocked) {
    return (
      <div 
        className="h-screen w-screen bg-gray-100 flex flex-col items-center justify-center cursor-pointer select-none relative overflow-hidden"
        onClick={() => setIsLocked(false)}
      >
        <div className="absolute inset-0 opacity-10 flex items-center justify-center pointer-events-none">
          <img 
            src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Opel_logo_2020.svg/2048px-Opel_logo_2020.svg.png" 
            alt="Opel"
            className="w-2/3 max-w-[800px] grayscale"
          />
        </div>
        <div className="text-gray-900 text-center z-10">
          <h2 className="text-9xl font-black tracking-tighter mb-4">
            {currentTime.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
          </h2>
          <p className="text-3xl font-light text-gray-500">
            {currentTime.toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}
          </p>
        </div>
        <div className="absolute bottom-12 text-gray-400 animate-pulse font-medium tracking-widest uppercase text-xs">
          Klicken zum Anmelden
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen overflow-hidden flex flex-col select-none relative bg-[#f3f3f3]" onClick={() => isStartMenuOpen && setIsStartMenuOpen(false)}>
      
      {/* Desktop Wallpaper */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-5 desktop-wallpaper">
        <img 
          src="https://upload.wikimedia.org/wikipedia/commons/thumb/1/1f/Opel_logo_2020.svg/2048px-Opel_logo_2020.svg.png" 
          alt="Opel Logo"
          className="w-1/2 max-w-[600px]"
        />
      </div>

      {/* Desktop Icons */}
      <div className="flex-1 p-6 flex flex-col gap-8 no-print relative z-10">
        <DesktopIcon 
          label="Autohaus Berkemeier" 
          icon={<div className="bg-yellow-400 p-2 rounded-lg shadow-sm"><FileTextIcon className="w-8 h-8 text-black" /></div>} 
          onClick={() => setActiveApp('INVOICE')}
        />
        <DesktopIcon 
          label="Arbeitsplatz" 
          icon={<div className="bg-blue-500 p-2 rounded-lg shadow-sm"><MonitorIcon className="w-8 h-8 text-white" /></div>} 
          onClick={() => setActiveApp('EXPLORER')}
        />
        <DesktopIcon 
          label="Papierkorb" 
          icon={<div className="bg-gray-200 p-2 rounded-lg shadow-sm"><Trash2Icon className="w-8 h-8 text-gray-600" /></div>} 
        />
      </div>

      {/* 1. APP: AUTOHAUS BERKEMEIER */}
      {activeApp === 'INVOICE' && (
        <Window 
          title="Autohaus Berkemeier - Rechnungs-Manager" 
          onClose={() => setActiveApp('NONE')}
          icon={<FileTextIcon size={14} className="text-yellow-600" />}
        >
          <div className="flex flex-col h-full bg-white">
            <div className="bg-white border-b px-6 py-4 flex items-center justify-between no-print">
              <div className="flex items-center gap-6">
                {view !== 'list' && (
                  <button onClick={() => setView('list')} className="p-2 hover:bg-gray-100 rounded-full transition-all">
                    <ArrowLeftIcon size={18} className="text-gray-700" />
                  </button>
                )}
                <div>
                  <h1 className="text-lg font-black text-gray-900 tracking-tighter uppercase italic">Berkemeier</h1>
                </div>
              </div>
              <div className="flex gap-2">
                {view === 'list' && (
                  <>
                    <button onClick={() => handleCreateNew(InvoiceType.VEHICLE)} className="bg-black text-white px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all">
                      Fahrzeug-RNG
                    </button>
                    <button onClick={() => handleCreateNew(InvoiceType.SERVICE)} className="bg-yellow-400 text-black px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider transition-all">
                      Werkstatt-RNG
                    </button>
                  </>
                )}
                {view === 'preview' && (
                  <button 
                    disabled={isPdfGenerating}
                    onClick={handleDownloadPdf} 
                    className={`bg-black text-white px-4 py-1.5 rounded-md text-xs font-bold uppercase tracking-wider flex items-center gap-2 ${isPdfGenerating ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-800'}`}
                  >
                    {isPdfGenerating ? (
                      <div className="animate-spin h-3 w-3 border-2 border-white border-t-transparent rounded-full" />
                    ) : (
                      <DownloadIcon size={14} />
                    )}
                    PDF Herunterladen
                  </button>
                )}
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-gray-50/50 print:bg-white print:overflow-visible">
               {view === 'list' && (
                  <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {invoices.length === 0 ? (
                      <div className="col-span-full py-16 text-center border-2 border-dashed border-gray-200 rounded-2xl bg-white">
                        <FileTextIcon size={32} className="mx-auto text-gray-300 mb-2" />
                        <h3 className="text-sm font-bold text-gray-900">Keine Rechnungen vorhanden</h3>
                      </div>
                    ) : (
                      invoices.map(inv => (
                        <div key={inv.id} className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm hover:shadow-md transition-all">
                          <div className="flex justify-between items-start mb-3">
                            <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded ${inv.type === InvoiceType.VEHICLE ? 'bg-gray-100 text-gray-700' : 'bg-yellow-100 text-yellow-700'}`}>
                              {inv.type === InvoiceType.VEHICLE ? 'Verkauf' : 'Service'}
                            </span>
                            <p className="font-bold text-gray-900 text-sm">
                              {(inv.items.reduce((sum, item) => sum + (item.price * item.quantity), 0) * (1 + inv.vatRate/100)).toLocaleString('de-DE', { style: 'currency', currency: 'EUR' })}
                            </p>
                          </div>
                          <h4 className="text-sm font-bold text-gray-900">{inv.invoiceNumber}</h4>
                          <p className="text-xs text-gray-500 mb-4">{inv.customer.name || 'Ohne Name'}</p>
                          <div className="flex gap-2">
                            <button onClick={() => {setCurrentInvoice(inv); setView('preview');}} className="flex-1 py-1.5 text-xs font-bold border rounded-md hover:bg-gray-50 transition-colors">Ansehen</button>
                            <button onClick={() => {setCurrentInvoice(inv); setView('edit');}} className="flex-1 py-1.5 text-xs font-bold border rounded-md hover:bg-gray-50 transition-colors">Edit</button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
               )}

               {view === 'edit' && currentInvoice && (
                 <div className="max-w-3xl mx-auto space-y-6 p-6">
                    <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex gap-4 items-center">
                      <SparklesIcon size={18} className="text-yellow-500" />
                      <input 
                        className="flex-1 bg-transparent border-b border-gray-100 focus:outline-none text-sm py-1"
                        placeholder="KI-Assistent: Was wurde gemacht?..."
                        onKeyDown={e => e.key === 'Enter' && handleAiFill(e.currentTarget.value)}
                      />
                    </div>
                    <InvoiceForm initialData={currentInvoice} onSave={handleSave} onCancel={() => setView('list')} />
                 </div>
               )}

               {view === 'preview' && currentInvoice && (
                 <div className="print:m-0 print:p-0">
                    <div className="max-w-[21cm] mx-auto bg-white shadow-xl mb-10 transform scale-95 origin-top print:scale-100 print:shadow-none print:m-0">
                       <InvoicePreview invoice={currentInvoice} />
                    </div>
                 </div>
               )}
            </div>
          </div>
        </Window>
      )}

      {/* 2. APP: ARBEITSPLATZ */}
      {activeApp === 'EXPLORER' && (
        <Window 
          title="Arbeitsplatz" 
          onClose={() => setActiveApp('NONE')}
          icon={<MonitorIcon size={14} className="text-blue-600" />}
        >
          <div className="flex h-full bg-white">
            <div className="w-48 border-r bg-gray-50/50 p-3 space-y-1 no-print">
              <SidebarItem icon={<StarIcon size={16} className="text-yellow-500"/>} label="Schnellzugriff" active />
              <SidebarItem icon={<HardDriveIcon size={16} className="text-blue-500"/>} label="Dieser PC" />
              <div className="pt-4 pb-1 px-3 text-[10px] font-bold text-gray-400 uppercase tracking-widest">Ordner</div>
              <SidebarItem icon={<FolderIcon size={16} className="text-yellow-400"/>} label="Dokumente" />
              <SidebarItem icon={<FolderIcon size={16} className="text-yellow-400"/>} label="Downloads" />
            </div>
            
            <div className="flex-1 flex flex-col">
              <div className="h-12 border-b flex items-center px-4 gap-4 bg-white no-print">
                <div className="flex gap-2">
                   <button className="p-1 hover:bg-gray-100 rounded text-gray-400"><ChevronLeftIcon size={18}/></button>
                   <button className="p-1 hover:bg-gray-100 rounded text-gray-400"><ChevronRightIcon size={18}/></button>
                </div>
                <div className="flex-1 bg-gray-100 border rounded h-8 flex items-center px-3 text-xs text-gray-500 gap-2">
                  <MonitorIcon size={14} /> Dieser PC <ChevronRightIcon size={10}/> Lokaler Datenträger (C:)
                </div>
              </div>

              <div className="p-6 grid grid-cols-4 md:grid-cols-6 gap-4 overflow-auto content-start h-full bg-white">
                <ExplorerItem icon={<HardDriveIcon size={40} className="text-blue-500" />} label="Lokaler Datenträger (C:)" />
                <ExplorerItem icon={<HardDriveIcon size={40} className="text-gray-400" />} label="Berkemeier-Share (Z:)" />
                <ExplorerItem icon={<FolderIcon size={40} className="text-yellow-400" />} label="Rechnungen 2024" />
                <ExplorerItem icon={<FolderIcon size={40} className="text-yellow-400" />} label="Kundenverträge" />
              </div>
            </div>
          </div>
        </Window>
      )}

      {/* Start Menu Popup */}
      {isStartMenuOpen && (
        <div className="absolute bottom-14 left-4 w-72 bg-white/90 backdrop-blur-2xl border border-gray-200 rounded-xl shadow-2xl z-[100] p-4 animate-in slide-in-from-bottom-4 no-print">
          <div className="flex items-center gap-3 mb-6 p-2">
             <div className="w-10 h-10 bg-yellow-400 rounded-full flex items-center justify-center font-black italic">B</div>
             <div>
                <p className="text-xs font-bold">Autohaus Berkemeier</p>
                <p className="text-[10px] text-gray-500">Angemeldet</p>
             </div>
          </div>
          <div className="space-y-1 mb-6">
            <button 
              onClick={() => {setActiveApp('INVOICE'); setIsStartMenuOpen(false);}}
              className="w-full flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg text-xs font-medium"
            >
              <FileTextIcon size={16} className="text-yellow-600" /> Rechnungs-Manager
            </button>
            <button 
              onClick={() => {setActiveApp('EXPLORER'); setIsStartMenuOpen(false);}}
              className="w-full flex items-center gap-3 p-2 hover:bg-gray-100 rounded-lg text-xs font-medium"
            >
              <MonitorIcon size={16} className="text-blue-600" /> Arbeitsplatz
            </button>
          </div>
          <div className="border-t pt-3 flex justify-between items-center">
             <button 
               onClick={handleShutdown}
               className="flex items-center gap-2 p-2 hover:bg-red-50 text-red-600 rounded-lg text-xs font-bold transition-colors"
             >
               <PowerIcon size={16} /> Beenden
             </button>
          </div>
        </div>
      )}

      {/* Taskbar */}
      <div className="h-12 bg-white/70 backdrop-blur-xl border-t border-gray-200/50 px-4 flex items-center justify-between z-50 no-print taskbar">
        <div className="flex items-center gap-1">
          <button 
            className={`w-10 h-10 rounded flex items-center justify-center transition-all active:scale-90 ${isStartMenuOpen ? 'bg-black/10' : 'hover:bg-black/5'}`}
            onClick={(e) => { e.stopPropagation(); setIsStartMenuOpen(!isStartMenuOpen); }}
          >
            <div className="w-6 h-6 bg-yellow-400 rounded-full flex items-center justify-center shadow-sm">
              <span className="text-black text-[9px] font-black italic">O</span>
            </div>
          </button>
          <div className="w-[1px] h-6 bg-gray-200 mx-1"></div>
          
          <TaskbarAppIcon active={activeApp === 'INVOICE'} onClick={() => setActiveApp('INVOICE')}>
             <FileTextIcon size={18} className="text-yellow-600" />
          </TaskbarAppIcon>
          
          <TaskbarAppIcon active={activeApp === 'EXPLORER'} onClick={() => setActiveApp('EXPLORER')}>
             <MonitorIcon size={18} className="text-blue-600" />
          </TaskbarAppIcon>
        </div>
        
        <div className="flex items-center gap-1 text-gray-800">
          <button className="p-2 hover:bg-black/5 rounded transition-colors"><SearchIcon size={18} /></button>
          <div className="flex flex-col items-end px-3 select-none hover:bg-black/5 rounded h-10 justify-center transition-colors">
            <span className="text-xs font-bold leading-none">
              {currentTime.toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}
            </span>
            <span className="text-[10px] text-gray-500 font-medium mt-1">
              {currentTime.toLocaleDateString('de-DE')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

const Window: React.FC<{ title: string; children: React.ReactNode; onClose: () => void; icon?: React.ReactNode }> = ({ title, children, onClose, icon }) => (
  <div className="absolute inset-0 z-40 bg-black/10 backdrop-blur-[2px] flex items-center justify-center p-4 md:p-10 no-print animate-in zoom-in-95 duration-200 window-layer">
    <div className="bg-white w-full h-full rounded-xl shadow-[0_20px_50px_rgba(0,0,0,0.15)] flex flex-col overflow-hidden border border-white/20 print:border-none print:shadow-none print:rounded-none">
      <div className="bg-[#f3f3f3] border-b px-4 h-10 flex items-center justify-between select-none no-print">
        <div className="flex items-center gap-2">
          {icon}
          <span className="text-[11px] font-bold text-gray-600 uppercase tracking-widest">{title}</span>
        </div>
        <div className="flex items-center">
          <button className="p-2 hover:bg-gray-200 text-gray-500"><MinusIcon size={14}/></button>
          <button className="p-2 hover:bg-gray-200 text-gray-500"><Maximize2Icon size={14}/></button>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-red-500 hover:text-white text-gray-500 transition-colors"
          >
            <XIcon size={14}/>
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden print:overflow-visible">{children}</div>
    </div>
  </div>
);

const DesktopIcon: React.FC<{ label: string; icon: React.ReactNode; onClick?: () => void }> = ({ label, icon, onClick }) => (
  <button 
    onDoubleClick={onClick}
    onClick={onClick}
    className="w-24 p-2 flex flex-col items-center gap-1 hover:bg-white/40 rounded-lg group transition-all active:scale-95 no-print desktop-icon"
  >
    <div className="group-hover:scale-110 transition-transform drop-shadow-sm">
      {icon}
    </div>
    <span className="text-gray-800 text-[11px] font-bold text-center tracking-tight leading-tight">
      {label}
    </span>
  </button>
);

const SidebarItem: React.FC<{ icon: React.ReactNode; label: string; active?: boolean }> = ({ icon, label, active }) => (
  <button className={`w-full flex items-center gap-3 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${active ? 'bg-blue-50 text-blue-700' : 'hover:bg-gray-100 text-gray-600'}`}>
    {icon}
    {label}
  </button>
);

const ExplorerItem: React.FC<{ icon: React.ReactNode; label: string }> = ({ icon, label }) => (
  <button className="flex flex-col items-center gap-1 p-2 hover:bg-blue-50/50 rounded-lg border border-transparent hover:border-blue-100 group transition-all">
    <div className="group-hover:scale-105 transition-transform">{icon}</div>
    <span className="text-[10px] text-gray-600 text-center leading-tight font-medium max-w-[80px] truncate">{label}</span>
  </button>
);

const TaskbarAppIcon: React.FC<{ children: React.ReactNode; active?: boolean; onClick: () => void }> = ({ children, active, onClick }) => (
  <button 
    onClick={onClick}
    className={`h-10 w-10 flex items-center justify-center rounded transition-all hover:bg-black/5 relative group ${active ? 'bg-black/5' : ''}`}
  >
    {children}
    {active && <div className="absolute bottom-0.5 w-1.5 h-1.5 bg-yellow-400 rounded-full"></div>}
    {!active && <div className="absolute bottom-0.5 w-0.5 h-0.5 bg-gray-400 rounded-full opacity-0 group-hover:opacity-100"></div>}
  </button>
);

export default App;
