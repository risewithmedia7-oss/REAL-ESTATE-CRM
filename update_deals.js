const fs = require('fs');
const file = 'frontend/src/pages/admin/AdminDeals.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('SlideDrawer')) {
  content = content.replace("import ConfirmDialog from '@/components/ConfirmDialog';", "import ConfirmDialog from '@/components/ConfirmDialog';\nimport SlideDrawer from '@/components/SlideDrawer';");
}

if (!content.includes('drawerOpen')) {
  content = content.replace("const [deleteId, setDeleteId]     = useState<string | null>(null);", "const [deleteId, setDeleteId]     = useState<string | null>(null);\n  const [drawerOpen, setDrawerOpen] = useState(false);\n  const [form, setForm]             = useState({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' });");
}

if (!content.includes('createMutation')) {
  content = content.replace("const updateStageMutation = useMutation({", "const createMutation = useMutation({\n    mutationFn: () => dealAPI.create({ ...form, dealValue: Number(form.dealValue), companyId }),\n    onSuccess: () => {\n      queryClient.invalidateQueries({ queryKey: queryKeys.deals.all });\n      toast({ title: 'Deal created' });\n      setDrawerOpen(false);\n      setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' });\n    },\n    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to create deal', variant: 'destructive' }),\n  });\n\n  const updateStageMutation = useMutation({");
}

if (!content.includes('setDrawerOpen(true)')) {
  content = content.replace("<button\n            className=\"inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors\"\n            style={{ background: 'hsl(var(--primary))' }}\n          >", "<button\n            onClick={() => setDrawerOpen(true)}\n            className=\"inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors\"\n            style={{ background: 'hsl(var(--primary))' }}\n          >");
}

if (!content.includes('<SlideDrawer')) {
  const drawerCode = `
      {/* Create drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' }); }}
        title="New Deal"
        subtitle="Add a new deal to your pipeline"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Deal Name</label>
            <input
              className="input-field"
              placeholder="e.g. Luxury Villa Sale"
              value={form.dealName}
              onChange={e => setForm(f => ({ ...f, dealName: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Deal Value (₹)</label>
            <input
              className="input-field"
              type="number"
              placeholder="e.g. 5000000"
              value={form.dealValue}
              onChange={e => setForm(f => ({ ...f, dealValue: e.target.value }))}
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Stage</label>
              <select
                className="input-field"
                value={form.dealStage}
                onChange={e => setForm(f => ({ ...f, dealStage: e.target.value }))}
              >
                {STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-foreground mb-1.5">Outcome</label>
              <select
                className="input-field"
                value={form.outcome}
                onChange={e => setForm(f => ({ ...f, outcome: e.target.value }))}
              >
                <option value="Pending">Pending</option>
                <option value="Won">Won</option>
                <option value="Lost">Lost</option>
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm({ dealName: '', dealValue: '', dealStage: 'New', outcome: 'Pending' }); }}
              className="flex-1 btn-outline rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {createMutation.isPending ? 'Creating...' : 'Create Deal'}
            </button>
          </div>
        </form>
      </SlideDrawer>
    </div>
  );
}`;
  content = content.replace("    </div>\n  );\n}", drawerCode);
}

fs.writeFileSync(file, content);
console.log('AdminDeals updated');
