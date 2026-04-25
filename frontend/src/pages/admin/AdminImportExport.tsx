import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Upload, Download, FileSpreadsheet, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { importExportAPI } from '@/lib/api';
import { useToast } from '@/components/ui/use-toast';
import PageHeader from '@/components/PageHeader';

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
        title: 'Import Complete',
        description: `Successfully imported ${res.data.imported} leads.`,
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
      toast({ title: 'Export Successful', description: 'Your file is downloading.' });
    } catch (error) {
      toast({ title: 'Export Failed', description: 'Could not export data.', variant: 'destructive' });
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
      link.setAttribute('download', 'leads_import_template.csv');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      toast({ title: 'Error', description: 'Could not download template.', variant: 'destructive' });
    }
  };

  return (
    <div className="space-y-6 pb-10">
      <PageHeader 
        title="Data Import & Export" 
        subtitle="Mass-manage your leads via CSV" 
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Import Section */}
        <div className="card p-6 border-t-4 border-t-primary">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary/10 rounded-lg text-primary">
              <Upload className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold">Import Leads</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Upload a CSV file to bulk import leads into your pipeline. Ensure the file matches the expected format.
          </p>

          <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-muted/30">
            <input 
              type="file" 
              id="file-upload" 
              className="hidden" 
              accept=".csv"
              onChange={handleFileChange}
            />
            <label 
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center gap-3"
            >
              <FileSpreadsheet className={`h-10 w-10 ${file ? 'text-primary' : 'text-muted-foreground'}`} />
              {file ? (
                <span className="text-sm font-medium text-foreground">{file.name}</span>
              ) : (
                <span className="text-sm font-medium text-muted-foreground hover:text-primary transition-colors">
                  Click to select CSV file
                </span>
              )}
            </label>
          </div>

          <div className="flex items-center gap-3 mt-6">
            <button 
              onClick={handleImport}
              disabled={!file || isUploading}
              className="flex-1 crm-btn flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isUploading ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Run Import'}
            </button>
            <button 
              onClick={handleDownloadTemplate}
              className="crm-btn-secondary text-xs px-4"
            >
              Download Template
            </button>
          </div>

          {uploadResult && (
            <div className={`mt-6 p-4 rounded-xl text-sm ${uploadResult.issues?.length ? 'bg-amber-50 text-amber-900 border border-amber-200' : 'bg-emerald-50 text-emerald-900 border border-emerald-200'}`}>
              <div className="flex items-center gap-2 font-semibold mb-2">
                {uploadResult.issues?.length ? <AlertCircle className="h-4 w-4 text-amber-600" /> : <CheckCircle className="h-4 w-4 text-emerald-600" />}
                {uploadResult.imported} Leads Imported Successfully
              </div>
              {uploadResult.issues && uploadResult.issues.length > 0 && (
                <ul className="list-disc pl-5 mt-2 space-y-1 text-amber-700/80 text-xs">
                  {uploadResult.issues.slice(0, 5).map((issue, idx) => (
                    <li key={idx}>{issue}</li>
                  ))}
                  {uploadResult.issues.length > 5 && (
                    <li>...and {uploadResult.issues.length - 5} more issues</li>
                  )}
                </ul>
              )}
            </div>
          )}
        </div>

        {/* Export Section */}
        <div className="card p-6 border-t-4 border-t-emerald-500">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
              <Download className="h-5 w-5" />
            </div>
            <h2 className="text-xl font-semibold">Export Data</h2>
          </div>
          <p className="text-sm text-muted-foreground mb-6">
            Download your CRM data as a CSV for offline analysis, reporting, or backups.
          </p>

          <div className="bg-muted/30 p-5 rounded-xl border border-border space-y-3 mb-6">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Total Leads in system</span>
              <span className="font-semibold">{statsData?.total || 0}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Active Deals (Won)</span>
              <span className="font-semibold text-emerald-600">{statsData?.byStatus?.Converted || 0}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground">Hot Priority Leads</span>
              <span className="font-semibold text-red-500">{statsData?.byPriority?.Hot || 0}</span>
            </div>
          </div>

          <button 
            onClick={handleExport}
            disabled={isExporting || !statsData?.total}
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-3 text-sm font-medium text-white transition-colors hover:bg-emerald-700 disabled:opacity-50"
          >
            {isExporting ? <Loader2 className="h-4 w-4 animate-spin" /> : <><Download className="h-4 w-4" /> Export All Data</>}
          </button>
        </div>

      </div>
    </div>
  );
}