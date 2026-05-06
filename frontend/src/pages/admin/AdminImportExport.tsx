import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle, Loader2, Database, ShieldCheck, FileText } from 'lucide-react';
import { importExportAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminImportExport() {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [uploadResult, setUploadResult] = useState<{ imported?: number; issues?: string[] } | null>(null);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: statsData } = useQuery({
    queryKey: ['exportStats'],
    queryFn: async () => {
      const res = await importExportAPI.getExportStats();
      return res.data;
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setFile(e.target.files[0]);
      setUploadResult(null);
    }
  };

  const handleImport = async () => {
    if (!file) return;
    setIsUploading(true);
    setUploadResult(null);

    try {
      const res = await importExportAPI.importLeads(file);
      setUploadResult({
        imported: res.data.imported,
        issues: res.data.issues,
      });
      toast({
        title: 'Success',
        description: `Successfully imported ${res.data.imported} records.`,
      });
      queryClient.invalidateQueries({ queryKey: ['leads'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard'] });
      setFile(null);
    } catch (error: any) {
      toast({
        title: 'Import Failed',
        description: error.response?.data?.message || 'An error occurred during import.',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleExport = async () => {
    setIsExporting(true);
    try {
      const res = await importExportAPI.exportLeads();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `leads_export_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      toast({ title: 'Export Ready', description: 'Your data has been successfully exported.' });
    } catch (error) {
      toast({ title: 'Export Failed', description: 'Could not export dataset.', variant: 'destructive' });
    } finally {
      setIsExporting(false);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      const res = await importExportAPI.getImportTemplate();
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'import_template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast({ title: 'Error', description: 'Could not download template.', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-primary-lux mb-2">
            Data Management
          </h1>
          <p className="text-secondary-lux">
            Import new records or export existing data for external analysis.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Import Section */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="bg-surface border border-border rounded-[24px] shadow-xs p-8"
        >
          <div className="flex items-center gap-4 mb-8">
            <div className="w-12 h-12 rounded-[24px] bg-gold-soft border border-gold-light text-gold flex items-center justify-center">
              <Upload size={20} strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-primary-lux">Import Data</h2>
              <p className="text-xs text-secondary-lux mt-1 font-semibold uppercase tracking-wider">Bulk upload records via CSV</p>
            </div>
          </div>

          <div className={`relative group border-2 border-dashed rounded-[24px] p-12 text-center transition-all duration-300 ${file ? 'border-gold bg-gold-soft' : 'border-border hover:border-gold hover:bg-surface-soft'}`}>
            <input 
              type="file" 
              id="file-upload" 
              className="hidden" 
              accept=".csv"
              onChange={handleFileChange}
            />
            <label 
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-4"
            >
              <div className={`w-16 h-16 rounded-[24px] flex items-center justify-center transition-all duration-300 ${file ? 'bg-gold text-white shadow-sm' : 'bg-surface-soft border border-border text-muted-lux group-hover:bg-gold group-hover:text-white group-hover:border-gold'}`}>
                <FileSpreadsheet size={24} strokeWidth={1.5} />
              </div>
              <div className="space-y-1">
                <p className="text-sm font-bold text-primary-lux transition-colors">
                  {file ? file.name : 'Select CSV file'}
                </p>
                <p className="text-[10px] text-secondary-lux font-semibold uppercase tracking-wider">
                  {file ? `${(file.size / 1024).toFixed(1)} KB` : 'Maximum file size: 5MB'}
                </p>
              </div>
            </label>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4 mt-8 pt-8 border-t border-border">
            <button 
              onClick={handleImport}
              disabled={!file || isUploading}
              className="w-full sm:flex-1 btn btn-primary flex justify-center gap-2"
            >
              {isUploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <><Database size={16} /> Start Import</>}
            </button>
            <button 
              onClick={handleDownloadTemplate}
              className="w-full sm:w-auto btn btn-secondary flex justify-center gap-2"
            >
              <FileText size={16} /> Template
            </button>
          </div>

          <AnimatePresence>
            {uploadResult && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className={`mt-6 p-6 rounded-[24px] border ${uploadResult.issues?.length ? 'bg-amber-50 border-amber-200 text-amber-700' : 'bg-green-50 border-green-200 text-green-700'}`}
              >
                <div className="flex items-center gap-3 text-sm font-bold uppercase tracking-wider mb-4">
                  {uploadResult.issues?.length ? <AlertCircle size={18} /> : <CheckCircle size={18} />}
                  {uploadResult.imported} Records Imported
                </div>
                {uploadResult.issues && uploadResult.issues.length > 0 && (
                  <div className="space-y-3">
                    <p className="text-[10px] uppercase font-bold tracking-wider opacity-70">Issues Detected:</p>
                    <ul className="space-y-2">
                      {uploadResult.issues.slice(0, 3).map((issue, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs font-semibold">
                          <div className="w-1 h-1 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                          {issue}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Export Section */}
        <motion.div 
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1, duration: 0.5 }}
          className="space-y-8"
        >
          <div className="bg-surface border border-border rounded-[24px] shadow-xs p-8">
            <div className="flex items-center gap-4 mb-8">
              <div className="w-12 h-12 rounded-[24px] bg-surface-soft border border-border text-primary-lux flex items-center justify-center">
                <Download size={20} strokeWidth={1.5} />
              </div>
              <div>
                <h2 className="font-display text-xl font-bold text-primary-lux">Export Data</h2>
                <p className="text-xs text-secondary-lux mt-1 font-semibold uppercase tracking-wider">Download records as CSV</p>
              </div>
            </div>

            <div className="bg-surface-soft border border-border rounded-[24px] p-6 mb-8 space-y-6">
              {[
                { label: 'Total Records', value: statsData?.total || 0, icon: Database },
                { label: 'Converted Leads', value: statsData?.byStatus?.Converted || 0, icon: ShieldCheck, color: 'text-green-600' },
                { label: 'Hot Priority', value: statsData?.byPriority?.Hot || 0, icon: AlertCircle, color: 'text-red-500' },
              ].map((stat) => (
                <div key={stat.label} className="flex justify-between items-center">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-surface border border-border flex items-center justify-center text-muted-lux">
                      <stat.icon size={14} strokeWidth={1.5} />
                    </div>
                    <span className="text-xs font-semibold text-secondary-lux uppercase tracking-wider">{stat.label}</span>
                  </div>
                  <span className={`text-sm font-bold ${stat.color || 'text-primary-lux'}`}>{stat.value}</span>
                </div>
              ))}
            </div>

            <button 
              onClick={handleExport}
              disabled={isExporting || !statsData?.total}
              className="w-full btn btn-primary flex justify-center gap-2 !py-4"
            >
              {isExporting ? <Loader2 className="w-5 h-5 animate-spin" /> : <><Download size={18} /> Export CSV</>}
            </button>
          </div>

          <div className="bg-surface border border-border rounded-[24px] p-6 flex items-start gap-4 shadow-xs">
            <div className="w-10 h-10 rounded-lg bg-gold-soft border border-gold-light text-gold flex items-center justify-center shrink-0">
              <ShieldCheck size={20} strokeWidth={1.5} />
            </div>
            <div>
              <h4 className="text-sm font-bold text-primary-lux">Data Integrity Maintained</h4>
              <p className="text-xs text-secondary-lux mt-1 leading-relaxed">All exports are encrypted and include complete interaction history and metadata.</p>
            </div>
          </div>
        </motion.div>

      </div>
    </div>
  );
}
