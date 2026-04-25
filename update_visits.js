const fs = require('fs');
const file = 'frontend/src/pages/admin/AdminVisits.tsx';
let content = fs.readFileSync(file, 'utf8');

if (!content.includes('SlideDrawer')) {
  content = content.replace("import PageHeader from '@/components/PageHeader';", "import PageHeader from '@/components/PageHeader';\nimport SlideDrawer from '@/components/SlideDrawer';\nimport { useMutation, useQueryClient } from '@tanstack/react-query';\nimport { useToast } from '@/components/ui/use-toast';");
}

if (!content.includes('drawerOpen')) {
  content = content.replace("const [selectedDate, setSelectedDate] = useState<string>(", "const queryClient = useQueryClient();\n  const { toast } = useToast();\n  const [drawerOpen, setDrawerOpen] = useState(false);\n  const [form, setForm] = useState({ visitDate: '', status: 'Scheduled', notes: '' });\n  const [selectedDate, setSelectedDate] = useState<string>(");
}

if (!content.includes('createMutation')) {
  content = content.replace("const { data: visitsData", "const createMutation = useMutation({\n    mutationFn: () => visitAPI.create({ ...form, companyId }),\n    onSuccess: () => {\n      queryClient.invalidateQueries({ queryKey: queryKeys.visits.all(companyId) });\n      toast({ title: 'Visit scheduled' });\n      setDrawerOpen(false);\n      setForm({ visitDate: '', status: 'Scheduled', notes: '' });\n    },\n    onError: (e: any) => toast({ title: 'Error', description: e.response?.data?.message ?? 'Failed to schedule visit', variant: 'destructive' }),\n  });\n\n  const { data: visitsData");
}

if (!content.includes('setDrawerOpen(true)')) {
  content = content.replace("<button\n            className=\"inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors\"\n            style={{ background: 'hsl(var(--primary))' }}\n          >", "<button\n            onClick={() => setDrawerOpen(true)}\n            className=\"inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors\"\n            style={{ background: 'hsl(var(--primary))' }}\n          >");
}

if (!content.includes('<SlideDrawer')) {
  const drawerCode = `
      {/* Create drawer */}
      <SlideDrawer
        open={drawerOpen}
        onClose={() => { setDrawerOpen(false); setForm({ visitDate: '', status: 'Scheduled', notes: '' }); }}
        title="Schedule Visit"
        subtitle="Add a new site visit"
      >
        <form
          onSubmit={e => { e.preventDefault(); createMutation.mutate(); }}
          className="space-y-4"
        >
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Date & Time</label>
            <input
              type="datetime-local"
              className="input-field"
              value={form.visitDate}
              onChange={e => setForm(f => ({ ...f, visitDate: e.target.value }))}
              required
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Status</label>
            <select
              className="input-field"
              value={form.status}
              onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
            >
              <option value="Scheduled">Scheduled</option>
              <option value="Completed">Completed</option>
              <option value="Cancelled">Cancelled</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-1.5">Notes</label>
            <textarea
              className="input-field min-h-[80px]"
              placeholder="Additional information..."
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
            />
          </div>
          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={() => { setDrawerOpen(false); setForm({ visitDate: '', status: 'Scheduled', notes: '' }); }}
              className="flex-1 btn-outline rounded-lg border border-border px-4 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
            >Cancel</button>
            <button
              type="submit"
              disabled={createMutation.isPending}
              className="flex-1 rounded-lg px-4 py-2.5 text-sm font-medium text-white transition-colors disabled:opacity-60"
              style={{ background: 'hsl(var(--primary))' }}
            >
              {createMutation.isPending ? 'Scheduling...' : 'Schedule Visit'}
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
console.log('AdminVisits updated');
